"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Play,
  Pause,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  CheckCircle2,
  XCircle,
  Brain,
  ShieldAlert,
  TrendingUp,
  TrendingDown,
  Target,
  Calculator,
  Sparkles,
  Clock,
  Layers,
} from "lucide-react";
import { STRATEGY_SIMULATIONS, StrategySimulation } from "@/data/strategySimulations";
import { StrategySimulatorChart } from "./StrategySimulatorChart";
import { useTradeVault } from "@/context/TradeVaultContext";

export function TradeStrategySimulator() {
  const { state } = useTradeVault();
  const [marketFilter, setMarketFilter] = useState<"all" | "forex" | "crypto">("all");
  const [selectedId, setSelectedId] = useState<string>(STRATEGY_SIMULATIONS[0].id);
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Interactive position sizing inside simulator
  const [simRiskPct, setSimRiskPct] = useState<number>(state.settings.defaultRiskPct || 1);
  const [customBalance, setCustomBalance] = useState<number | null>(null);

  const filteredStrategies = useMemo(
    () =>
      STRATEGY_SIMULATIONS.filter((s) =>
        marketFilter === "all" ? true : s.market === marketFilter
      ),
    [marketFilter]
  );

  const strategy: StrategySimulation = useMemo(
    () =>
      STRATEGY_SIMULATIONS.find((s) => s.id === selectedId) ??
      filteredStrategies[0] ??
      STRATEGY_SIMULATIONS[0],
    [selectedId, filteredStrategies]
  );

  const currentStep = strategy.steps[Math.min(stepIdx, strategy.steps.length - 1)];

  // Reset step when switching strategy
  const selectStrategy = (id: string) => {
    setSelectedId(id);
    setStepIdx(0);
    setIsPlaying(false);
    setCustomBalance(null);
  };

  // Auto-play interval
  useEffect(() => {
    if (!isPlaying) return;
    if (stepIdx >= strategy.steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setStepIdx((prev) => Math.min(prev + 1, strategy.steps.length - 1));
    }, 2800);
    return () => clearTimeout(timer);
  }, [isPlaying, stepIdx, strategy.steps.length]);

  // ESC exits fullscreen
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isFullscreen) {
        setIsFullscreen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFullscreen]);

  // Position size & PnL preview synced to user's Forex or Crypto balance
  const effectiveBalance =
    customBalance !== null
      ? customBalance
      : strategy.market === "forex"
      ? state.settings.forexBalance
      : state.settings.cryptoBalance;

  const ticket = useMemo(() => {
    const riskUsd = (effectiveBalance * simRiskPct) / 100;
    const slDist = Math.abs(strategy.entryPrice - strategy.stopLoss);
    const tp1Dist = Math.abs(strategy.tp1Price - strategy.entryPrice);
    const tp2Dist = Math.abs(strategy.tp2Price - strategy.entryPrice);
    const rr1 = slDist > 0 ? tp1Dist / slDist : 0;
    const rr2 = slDist > 0 ? tp2Dist / slDist : 0;
    const profitTp1 = riskUsd * rr1;
    const profitTp2 = riskUsd * rr2;

    if (strategy.market === "forex") {
      const slPips = slDist * strategy.pipFactor;
      const lots = slPips > 0 ? riskUsd / (slPips * strategy.pipValuePerLot) : 0;
      return {
        riskUsd,
        slDisplay: `${slPips.toFixed(0)} pips`,
        sizeDisplay: `${lots.toFixed(2)} Lot`,
        sizeSub: `${(lots * 10).toFixed(1)} mini · ${(lots * 100).toFixed(0)} micro`,
        rr1,
        rr2,
        profitTp1,
        profitTp2,
      };
    } else {
      const slPct = (slDist / strategy.entryPrice) * 100;
      const qty = slDist > 0 ? riskUsd / slDist : 0;
      const notional = qty * strategy.entryPrice;
      const margin5x = notional / 5;
      return {
        riskUsd,
        slDisplay: `${slPct.toFixed(2)}%`,
        sizeDisplay: `$${notional.toLocaleString("en-US", { maximumFractionDigits: 0 })}`,
        sizeSub: `${qty.toFixed(4)} ${strategy.pair.replace("USDT", "")} · Margin 5x: $${margin5x.toFixed(0)}`,
        rr1,
        rr2,
        profitTp1,
        profitTp2,
      };
    }
  }, [effectiveBalance, simRiskPct, strategy]);

  const statusColor = (badge: typeof currentStep.statusBadge) => {
    switch (badge) {
      case "ANALISIS":
        return "border-sky-500/40 bg-sky-500/15 text-sky-300";
      case "MANIPULASI":
        return "border-amber-500/40 bg-amber-500/15 text-amber-300";
      case "ENTRY":
        return "border-emerald-500/40 bg-emerald-500/15 text-emerald-300";
      case "MANAGE BE":
        return "border-teal-500/40 bg-teal-500/15 text-teal-300";
      case "HIT TP":
        return "border-emerald-400/60 bg-emerald-500/25 text-emerald-200";
    }
  };

  return (
    <div className="space-y-5">
      {/* Strategy Selector Bar */}
      <div className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-emerald-400" />
            <h2 className="text-sm font-bold text-slate-100">
              Pilih Skenario Strategi & Simulasi Eksekusi
            </h2>
          </div>

          <div className="flex rounded-xl border border-slate-800 bg-[#090d14] p-0.5 text-xs">
            {(["all", "forex", "crypto"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMarketFilter(m)}
                className={`rounded-lg px-3 py-1 font-medium capitalize transition ${
                  marketFilter === m
                    ? "bg-emerald-500/20 text-emerald-300"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {m === "all" ? "Semua (5)" : m}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {filteredStrategies.map((item) => {
            const active = strategy.id === item.id;
            return (
              <button
                key={item.id}
                onClick={() => selectStrategy(item.id)}
                className={`flex flex-col justify-between rounded-xl border p-3 text-left transition ${
                  active
                    ? "border-emerald-500/60 bg-emerald-500/10 shadow-sm"
                    : "border-slate-800/80 bg-[#090d14] hover:border-slate-700"
                }`}
              >
                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-1">
                    <span className="font-mono text-xs font-bold text-slate-100">{item.pair}</span>
                    <span
                      className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 font-mono text-[9px] font-bold ${
                        item.direction === "LONG"
                          ? "bg-emerald-500/15 text-emerald-400"
                          : "bg-rose-500/15 text-rose-400"
                      }`}
                    >
                      {item.direction === "LONG" ? (
                        <TrendingUp className="h-2.5 w-2.5" />
                      ) : (
                        <TrendingDown className="h-2.5 w-2.5" />
                      )}
                      {item.direction}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-200">{item.shortTitle}</p>
                </div>

                <div className="mt-2.5 flex items-center justify-between border-t border-slate-800/70 pt-2 font-mono text-[10px]">
                  <span className="text-slate-400">{item.style}</span>
                  <span className="font-bold text-emerald-400">1:{item.rrRatio.toFixed(1)}R</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Interactive Simulator Workspace */}
      <div
        className={
          isFullscreen
            ? "fixed inset-0 z-50 flex flex-col gap-3 overflow-y-auto bg-[#080b10] p-4"
            : "rounded-2xl border border-slate-800/90 bg-[#0e131c] p-4 sm:p-5"
        }
      >
        {/* Strategy Header + Playback Controls */}
        <div className="flex flex-col justify-between gap-3 border-b border-slate-800 pb-4 lg:flex-row lg:items-center">
          <div>
            <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
              <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-slate-300">
                {strategy.market}
              </span>
              <span
                className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold ${
                  strategy.direction === "LONG"
                    ? "bg-emerald-500/15 text-emerald-400"
                    : "bg-rose-500/15 text-rose-400"
                }`}
              >
                {strategy.pair} · {strategy.direction}
              </span>
              <span className="inline-flex items-center gap-1 rounded border border-slate-800 bg-[#090d14] px-2 py-0.5 font-mono text-[10px] text-slate-300">
                <Layers className="h-3 w-3 text-sky-400" />
                {strategy.timeframes}
              </span>
              <span className="inline-flex items-center gap-1 rounded border border-slate-800 bg-[#090d14] px-2 py-0.5 font-mono text-[10px] text-slate-300">
                <Clock className="h-3 w-3 text-amber-400" />
                {strategy.bestSession}
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-100 sm:text-lg">{strategy.title}</h3>
            <p className="mt-0.5 max-w-3xl text-xs text-slate-400">{strategy.summary}</p>
          </div>

          {/* Playback Controls */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => {
                setIsPlaying(false);
                setStepIdx((p) => Math.max(0, p - 1));
              }}
              disabled={stepIdx === 0}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-800 bg-[#090d14] px-2.5 py-2 text-xs font-medium text-slate-300 transition hover:border-slate-700 disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>

            <button
              onClick={() => {
                if (stepIdx >= strategy.steps.length - 1) {
                  setStepIdx(0);
                  setIsPlaying(true);
                } else {
                  setIsPlaying((p) => !p);
                }
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                isPlaying
                  ? "bg-amber-400 text-slate-950 hover:bg-amber-300"
                  : "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
              }`}
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {isPlaying
                ? "Pause"
                : stepIdx >= strategy.steps.length - 1
                ? "Putar Ulang"
                : "Auto-Simulasi"}
            </button>

            <button
              onClick={() => {
                setIsPlaying(false);
                setStepIdx((p) => Math.min(strategy.steps.length - 1, p + 1));
              }}
              disabled={stepIdx >= strategy.steps.length - 1}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-800 bg-[#090d14] px-2.5 py-2 text-xs font-medium text-slate-300 transition hover:border-slate-700 disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>

            <button
              onClick={() => {
                setIsPlaying(false);
                setStepIdx(0);
              }}
              title="Reset ke Tahap 1"
              className="rounded-xl border border-slate-800 bg-[#090d14] p-2 text-slate-400 hover:text-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            <button
              onClick={() => setIsFullscreen((p) => !p)}
              title={isFullscreen ? "Tutup Full Layar (ESC)" : "Perbesar Simulator Full Layar"}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800/80 px-2.5 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-700"
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="h-3.5 w-3.5" /> Tutup
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5" /> Full Layar
                </>
              )}
            </button>
          </div>
        </div>

        {/* Clickable Stepper Timeline */}
        <div className="my-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-5">
          {strategy.steps.map((s, idx) => {
            const isCurrent = idx === stepIdx;
            const isDone = idx < stepIdx;
            return (
              <button
                key={s.stepNumber}
                onClick={() => {
                  setIsPlaying(false);
                  setStepIdx(idx);
                }}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left transition ${
                  isCurrent
                    ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-200"
                    : isDone
                    ? "border-slate-800 bg-[#0b121c] text-slate-300"
                    : "border-slate-800/70 bg-[#090d14] text-slate-500 hover:border-slate-700 hover:text-slate-300"
                }`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold ${
                    isCurrent
                      ? "bg-emerald-500 text-slate-950"
                      : isDone
                      ? "bg-emerald-500/20 text-emerald-400"
                      : "bg-slate-800 text-slate-400"
                  }`}
                >
                  {s.stepNumber}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-semibold">{s.phase}</p>
                  <p className="truncate font-mono text-[9px] opacity-75">{s.floatingR}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Chart + Step Deep-Dive Split */}
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          {/* Interactive Chart Side */}
          <div className="flex flex-col gap-3 xl:col-span-7">
            <div className="relative">
              {/* Top-left HUD Status Badge */}
              <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-wrap items-center gap-1.5">
                <span
                  className={`rounded-lg border px-2 py-0.5 font-mono text-[10px] font-bold backdrop-blur-md ${statusColor(
                    currentStep.statusBadge
                  )}`}
                >
                  TAHAP {currentStep.stepNumber}/{strategy.steps.length} · {currentStep.statusBadge}
                </span>
                <span className="rounded-lg border border-slate-700/80 bg-[#080b10]/85 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-200 backdrop-blur-md">
                  Status: {currentStep.floatingR}
                </span>
              </div>

              <StrategySimulatorChart
                candles={strategy.candles}
                visibleCount={currentStep.visibleCandles}
                priceLines={currentStep.priceLines}
                markers={currentStep.markers}
                priceDecimals={strategy.priceDecimals}
                height={isFullscreen ? 470 : 390}
              />
            </div>

            {/* Interactive Trade Ticket & Live Risk-Reward Preview */}
            <div className="rounded-xl border border-slate-800/90 bg-[#090d14] p-3.5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5">
                <div className="flex items-center gap-2">
                  <Calculator className="h-4 w-4 text-amber-400" />
                  <span className="text-xs font-bold text-slate-100">
                    Simulasi Eksekusi & Ukuran Posisi Otomatis
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <label className="flex items-center gap-1 text-[11px] text-slate-400">
                    Modal ($):
                    <input
                      type="number"
                      value={effectiveBalance}
                      onChange={(e) => setCustomBalance(Math.max(100, Number(e.target.value)))}
                      className="w-20 rounded-lg border border-slate-800 bg-[#0e131c] px-2 py-0.5 font-mono text-xs text-slate-100 outline-none focus:border-emerald-500"
                    />
                  </label>
                  <label className="flex items-center gap-1 text-[11px] text-slate-400">
                    Risk (%):
                    <input
                      type="number"
                      step="0.25"
                      value={simRiskPct}
                      onChange={(e) => setSimRiskPct(Math.max(0.25, Number(e.target.value)))}
                      className="w-14 rounded-lg border border-slate-800 bg-[#0e131c] px-2 py-0.5 font-mono text-xs text-amber-300 outline-none focus:border-emerald-500"
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 font-mono sm:grid-cols-5">
                <div className="rounded-lg border border-slate-800/80 bg-[#0e131c] p-2.5">
                  <p className="font-sans text-[10px] text-slate-400">Entry / SL</p>
                  <p className="mt-0.5 text-xs font-bold text-sky-400">
                    {strategy.entryPrice.toFixed(strategy.priceDecimals)}
                  </p>
                  <p className="text-[10px] text-rose-400">
                    SL {strategy.stopLoss.toFixed(strategy.priceDecimals)} ({ticket.slDisplay})
                  </p>
                </div>

                <div className="rounded-lg border border-slate-800/80 bg-[#0e131c] p-2.5">
                  <p className="font-sans text-[10px] text-slate-400">Ukuran Posisi</p>
                  <p className="mt-0.5 text-xs font-bold text-slate-100">{ticket.sizeDisplay}</p>
                  <p className="truncate text-[10px] text-slate-500">{ticket.sizeSub}</p>
                </div>

                <div className="rounded-lg border border-rose-500/20 bg-rose-500/5 p-2.5">
                  <p className="font-sans text-[10px] text-rose-300">Max Risiko ({simRiskPct}%)</p>
                  <p className="mt-0.5 text-sm font-bold text-rose-400">
                    -${ticket.riskUsd.toFixed(0)}
                  </p>
                  <p className="text-[10px] text-slate-400">-1.0R jika kena SL</p>
                </div>

                <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-2.5">
                  <p className="font-sans text-[10px] text-emerald-300">
                    TP1 ({strategy.tp1Price.toFixed(strategy.priceDecimals)})
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-emerald-300">
                    +${ticket.profitTp1.toFixed(0)}
                  </p>
                  <p className="text-[10px] text-slate-400">+{ticket.rr1.toFixed(1)}R (BE)</p>
                </div>

                <div className="col-span-2 rounded-lg border border-emerald-500/35 bg-emerald-500/10 p-2.5 sm:col-span-1">
                  <p className="font-sans text-[10px] text-emerald-300">
                    TP2 ({strategy.tp2Price.toFixed(strategy.priceDecimals)})
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-emerald-400">
                    +${ticket.profitTp2.toFixed(0)}
                  </p>
                  <p className="text-[10px] text-emerald-200">+{ticket.rr2.toFixed(1)}R Target</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side: Detailed Step Explanation & Action Plan */}
          <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-800/90 bg-[#090d14] p-4 xl:col-span-5">
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                    Tahap {currentStep.stepNumber} — {currentStep.phase}
                  </span>
                  <span className="font-mono text-[11px] text-slate-500">
                    Est. WR: {strategy.winrateEstimate}
                  </span>
                </div>
                <h4 className="mt-1 text-base font-bold text-slate-100">{currentStep.title}</h4>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  {currentStep.explanation}
                </p>
              </div>

              {/* Action Checklist for this exact step */}
              <div className="rounded-xl border border-slate-800 bg-[#0e131c] p-3.5">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-100">
                  <Target className="h-3.5 w-3.5 text-emerald-400" />
                  Yang Harus Kamu Lakukan di Tahap Ini:
                </p>
                <ul className="space-y-2">
                  {currentStep.actionChecklist.map((act, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-slate-300">
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 font-mono text-[10px] font-bold text-emerald-400">
                        {i + 1}
                      </span>
                      <span className="leading-relaxed">{act}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Psychology Box */}
              <div className="rounded-xl border border-sky-500/20 bg-sky-500/5 p-3.5">
                <p className="mb-1 flex items-center gap-1.5 text-xs font-bold text-sky-300">
                  <Brain className="h-3.5 w-3.5" />
                  Psikologi & Logika Market
                </p>
                <p className="text-xs leading-relaxed text-slate-300">
                  {currentStep.psychologyNote}
                </p>
              </div>
            </div>

            {/* Bottom Step Nav Helper */}
            <div className="flex items-center justify-between border-t border-slate-800 pt-3">
              <Link
                href="/charts"
                className="text-xs font-semibold text-emerald-400 hover:text-emerald-300"
              >
                Praktekkan di Live Chart →
              </Link>
              {stepIdx < strategy.steps.length - 1 ? (
                <button
                  onClick={() => setStepIdx((p) => p + 1)}
                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                >
                  Lanjut Tahap {stepIdx + 2} <ChevronRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  onClick={() => setStepIdx(0)}
                  className="inline-flex items-center gap-1 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Ulangi Simulasi
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Deep-Dive Rules: Valid Setup (A+) vs Jebakan Fakeout + Trade Management SOP */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-emerald-500/25 bg-[#0e131c] p-5">
          <div className="mb-3 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-emerald-300">
              Syarat Wajib Setup Valid (Grade A+)
            </h3>
          </div>
          <ul className="space-y-2.5">
            {strategy.validConditions.map((cond, i) => (
              <li key={i} className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-200">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                <span>{cond}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-rose-500/25 bg-[#0e131c] p-5">
          <div className="mb-3 flex items-center gap-2">
            <XCircle className="h-4 w-4 text-rose-400" />
            <h3 className="text-sm font-bold text-rose-300">
              Jebakan & Kesalahan Fatal (Jangan Entry!)
            </h3>
          </div>
          <ul className="space-y-2.5">
            {strategy.commonTraps.map((trap, i) => (
              <li key={i} className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-200">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" />
                <span>{trap}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Trade Management SOP Strip */}
      <div className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-5">
        <div className="mb-3 flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-amber-400" />
          <h3 className="text-sm font-bold text-slate-100">
            SOP Manajemen Posisi ({strategy.pair} — {strategy.shortTitle})
          </h3>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3.5">
            <p className="text-[11px] font-bold uppercase text-emerald-400">Saat Menyentuh TP1</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-200">
              {strategy.managementPlan.whenTp1}
            </p>
          </div>
          <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3.5">
            <p className="text-[11px] font-bold uppercase text-amber-400">Saat Harga Drawdown</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-200">
              {strategy.managementPlan.whenDrawdown}
            </p>
          </div>
          <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-3.5">
            <p className="text-[11px] font-bold uppercase text-rose-400">Batal / Invalidasi</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-200">
              {strategy.managementPlan.invalidation}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
