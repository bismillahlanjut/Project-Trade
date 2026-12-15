"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Calculator,
  CheckSquare,
  RotateCcw,
  AlertTriangle,
  ShieldCheck,
  Plus,
  Trash2,
  Coins,
  DollarSign,
  ShieldAlert,
} from "lucide-react";
import { useTradeVault } from "@/context/TradeVaultContext";
import { ChecklistItem, MarketType, SingleMarket } from "@/types/trading";
import { RiskGuardSimulator } from "@/components/RiskGuardSimulator";

const FOREX_PRESETS = [
  { label: "Major (EURUSD / GBPUSD / AUDUSD)", pipValuePerLot: 10 },
  { label: "XAUUSD (Gold — 1 pip = $0.10, 1 lot = $10/pip)", pipValuePerLot: 10 },
  { label: "JPY Pairs (USDJPY / GBPJPY ~ $6.5/pip)", pipValuePerLot: 6.5 },
  { label: "Custom Pip Value / Lot", pipValuePerLot: 10 },
];

function ToolsContent() {
  const searchParams = useSearchParams();
  const { state, addChecklistItem, deleteChecklistItem } = useTradeVault();
  const [activeTab, setActiveTab] = useState<"forex" | "crypto" | "checklist" | "guard">("forex");

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t === "checklist" || t === "crypto" || t === "forex" || t === "guard") {
      setActiveTab(t);
    }
  }, [searchParams]);

  // Forex Calc State
  const [fxBalance, setFxBalance] = useState(state.settings.forexBalance);
  const [fxRiskPct, setFxRiskPct] = useState(state.settings.defaultRiskPct);
  const [fxPresetIdx, setFxPresetIdx] = useState(0);
  const [fxPipVal, setFxPipVal] = useState(10);
  const [fxSlPips, setFxSlPips] = useState(20);
  const [fxTpPips, setFxTpPips] = useState(50);

  // Crypto Calc State
  const [crBalance, setCrBalance] = useState(state.settings.cryptoBalance);
  const [crRiskPct, setCrRiskPct] = useState(state.settings.defaultRiskPct);
  const [crMode, setCrMode] = useState<"futures" | "spot">("futures");
  const [crEntry, setCrEntry] = useState(95000);
  const [crSl, setCrSl] = useState(93500);
  const [crTp, setCrTp] = useState(99500);
  const [crLeverage, setCrLeverage] = useState(5);

  // Checklist State
  const [checkMarket, setCheckMarket] = useState<SingleMarket>("forex");
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const [newRuleLabel, setNewRuleLabel] = useState("");
  const [newRuleGroup, setNewRuleGroup] =
    useState<ChecklistItem["group"]>("Konfirmasi Candle");

  // Forex Calculation
  const fxResult = useMemo(() => {
    const riskUsd = (fxBalance * fxRiskPct) / 100;
    const denom = Math.max(0.0001, fxSlPips * fxPipVal);
    const lots = riskUsd / denom;
    const rr = fxSlPips > 0 ? fxTpPips / fxSlPips : 0;
    const rewardUsd = riskUsd * rr;
    return { riskUsd, lots, rr, rewardUsd };
  }, [fxBalance, fxRiskPct, fxSlPips, fxPipVal, fxTpPips]);

  // Crypto Calculation
  const crResult = useMemo(() => {
    const riskUsd = (crBalance * crRiskPct) / 100;
    const slDist = Math.abs(crEntry - crSl);
    const tpDist = Math.abs(crTp - crEntry);
    const slPct = crEntry > 0 ? (slDist / crEntry) * 100 : 0;
    const coinQty = slDist > 0 ? riskUsd / slDist : 0;
    const positionUsdt = coinQty * crEntry;
    const effLev = crMode === "spot" ? 1 : Math.max(1, crLeverage);
    const marginRequired = positionUsdt / effLev;
    const rr = slDist > 0 ? tpDist / slDist : 0;
    const rewardUsd = riskUsd * rr;
    const direction = crEntry >= crSl ? "LONG" : "SHORT";
    const approxLiqPct = crMode === "futures" ? 95 / effLev : 100;
    const liqDanger = crMode === "futures" && slPct >= approxLiqPct * 0.85;
    const exceedsBalance = marginRequired > crBalance;

    return {
      riskUsd,
      slPct,
      coinQty,
      positionUsdt,
      marginRequired,
      rr,
      rewardUsd,
      direction,
      approxLiqPct,
      liqDanger,
      exceedsBalance,
    };
  }, [crBalance, crRiskPct, crEntry, crSl, crTp, crLeverage, crMode]);

  // Checklist Score
  const relevantChecklist = useMemo(
    () =>
      state.checklist.filter(
        (c) => c.market === "both" || c.market === checkMarket
      ),
    [state.checklist, checkMarket]
  );

  const checkStats = useMemo(() => {
    const totalWeight = relevantChecklist.reduce((acc, c) => acc + c.weight, 0);
    const earnedWeight = relevantChecklist.reduce(
      (acc, c) => acc + (checkedIds[c.id] ? c.weight : 0),
      0
    );
    const pct = totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0;
    let verdict: { label: string; sub: string; color: string } = {
      label: "SKIP / NO TRADE",
      sub: "Konfluensi terlalu lemah. Jangan memaksa entry!",
      color: "border-rose-500/40 bg-rose-500/10 text-rose-300",
    };
    if (pct >= 85) {
      verdict = {
        label: "A+ SETUP — GAS ENTRY",
        sub: "Semua syarat kunci terpenuhi. Gunakan risiko normal (1%).",
        color: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
      };
    } else if (pct >= 65) {
      verdict = {
        label: "B SETUP — SETENGAH RISIKO",
        sub: "Cukup baik tapi belum sempurna. Risiko maksimal 0.5% atau tunggu konfirmasi tambahan.",
        color: "border-amber-500/40 bg-amber-500/10 text-amber-300",
      };
    }
    return { pct, earnedWeight, totalWeight, verdict };
  }, [relevantChecklist, checkedIds]);

  const handleAddChecklistRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRuleLabel.trim()) return;
    addChecklistItem({
      id: `chk-${Date.now()}`,
      group: newRuleGroup,
      label: newRuleLabel.trim(),
      weight: 2,
      market: checkMarket as MarketType,
    });
    setNewRuleLabel("");
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-100">
          Kalkulator Risiko & Pre-Trade Checklist
        </h1>
        <p className="text-xs text-slate-400">
          Hitung lot Forex & position size Crypto dengan presisi, lalu validasi setup sebelum klik
          order.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-800/90 bg-[#0e131c] p-1.5">
        <button
          onClick={() => setActiveTab("forex")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition sm:flex-none ${
            activeTab === "forex"
              ? "bg-emerald-500 text-slate-950"
              : "text-slate-400 hover:bg-slate-800/70 hover:text-slate-100"
          }`}
        >
          <DollarSign className="h-3.5 w-3.5" />
          Kalkulator Forex
        </button>
        <button
          onClick={() => setActiveTab("crypto")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition sm:flex-none ${
            activeTab === "crypto"
              ? "bg-emerald-500 text-slate-950"
              : "text-slate-400 hover:bg-slate-800/70 hover:text-slate-100"
          }`}
        >
          <Coins className="h-3.5 w-3.5" />
          Kalkulator Crypto
        </button>
        <button
          onClick={() => setActiveTab("checklist")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition sm:flex-none ${
            activeTab === "checklist"
              ? "bg-amber-400 text-slate-950"
              : "text-slate-400 hover:bg-slate-800/70 hover:text-slate-100"
          }`}
        >
          <CheckSquare className="h-3.5 w-3.5" />
          Pre-Trade Checklist
        </button>
        <button
          onClick={() => setActiveTab("guard")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition sm:flex-none ${
            activeTab === "guard"
              ? "bg-rose-500 text-white"
              : "text-slate-400 hover:bg-slate-800/70 hover:text-slate-100"
          }`}
        >
          <ShieldAlert className="h-3.5 w-3.5" />
          Drawdown Guard &amp; Expectancy
        </button>
      </div>

      {/* DRAWDOWN GUARD & EXPECTANCY SIMULATOR */}
      {activeTab === "guard" && <RiskGuardSimulator />}

      {/* FOREX CALCULATOR */}
      {activeTab === "forex" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-800/90 bg-[#0e131c] p-5 lg:col-span-7">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <Calculator className="h-4 w-4 text-emerald-400" />
              <h2 className="text-sm font-bold text-slate-100">Parameter Posisi Forex / Gold</h2>
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-400">Jenis Pair / Instrumen</label>
              <select
                value={fxPresetIdx}
                onChange={(e) => {
                  const idx = Number(e.target.value);
                  setFxPresetIdx(idx);
                  setFxPipVal(FOREX_PRESETS[idx].pipValuePerLot);
                }}
                className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-3 py-2.5 text-xs text-slate-100 outline-none focus:border-emerald-500"
              >
                {FOREX_PRESETS.map((p, idx) => (
                  <option key={p.label} value={idx}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-slate-400">Saldo Akun ($)</label>
                <input
                  type="number"
                  value={fxBalance}
                  onChange={(e) => setFxBalance(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-3 py-2.5 font-mono text-sm text-slate-100 outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Risiko per Trade (%)</label>
                <div className="flex gap-1.5">
                  <input
                    type="number"
                    step="0.25"
                    value={fxRiskPct}
                    onChange={(e) => setFxRiskPct(Math.max(0.1, Number(e.target.value)))}
                    className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-3 py-2.5 font-mono text-sm text-slate-100 outline-none focus:border-emerald-500"
                  />
                  {[0.5, 1, 2].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setFxRiskPct(r)}
                      className={`rounded-xl border px-2.5 font-mono text-xs ${
                        fxRiskPct === r
                          ? "border-emerald-500 bg-emerald-500/20 text-emerald-300"
                          : "border-slate-800 bg-[#090d14] text-slate-400"
                      }`}
                    >
                      {r}%
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">Jarak Stop Loss (Pips)</label>
                <input
                  type="number"
                  value={fxSlPips}
                  onChange={(e) => setFxSlPips(Math.max(1, Number(e.target.value)))}
                  className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-3 py-2.5 font-mono text-sm text-rose-300 outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">Target Take Profit (Pips)</label>
                <input
                  type="number"
                  value={fxTpPips}
                  onChange={(e) => setFxTpPips(Math.max(1, Number(e.target.value)))}
                  className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-3 py-2.5 font-mono text-sm text-emerald-300 outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {fxPresetIdx === 3 && (
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Nilai 1 Pip per 1 Standard Lot ($)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={fxPipVal}
                  onChange={(e) => setFxPipVal(Math.max(0.1, Number(e.target.value)))}
                  className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-3 py-2 font-mono text-sm text-slate-100 outline-none"
                />
              </div>
            )}
          </div>

          <div className="space-y-4 rounded-2xl border border-slate-800/90 bg-[#0e131c] p-5 lg:col-span-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Ukuran Lot Direkomendasikan
            </h3>

            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-center">
              <p className="text-xs text-emerald-300">Standard Lot Size</p>
              <p className="mt-1 font-mono text-4xl font-bold tabular-nums text-emerald-400">
                {fxResult.lots.toFixed(2)}
              </p>
              <p className="mt-1 font-mono text-xs text-slate-300">
                {(fxResult.lots * 10).toFixed(1)} Mini Lot · {(fxResult.lots * 100).toFixed(0)}{" "}
                Micro Lot
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 font-mono">
              <div className="rounded-xl border border-slate-800 bg-[#090d14] p-3">
                <p className="font-sans text-[11px] text-slate-400">Max Risk ($)</p>
                <p className="mt-0.5 text-lg font-bold text-rose-400">
                  -${fxResult.riskUsd.toFixed(2)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#090d14] p-3">
                <p className="font-sans text-[11px] text-slate-400">Potensi TP ($)</p>
                <p className="mt-0.5 text-lg font-bold text-emerald-400">
                  +${fxResult.rewardUsd.toFixed(2)}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#090d14] px-4 py-3 text-xs">
              <span className="text-slate-400">Risk : Reward Ratio</span>
              <span
                className={`font-mono text-sm font-bold ${
                  fxResult.rr >= 2 ? "text-emerald-400" : "text-amber-400"
                }`}
              >
                1 : {fxResult.rr.toFixed(2)}
              </span>
            </div>

            {fxRiskPct > 2 && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Peringatan: Risiko di atas 2% per trade memperbesar peluang drawdown berat saat
                  losing streak.
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CRYPTO CALCULATOR */}
      {activeTab === "crypto" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-800/90 bg-[#0e131c] p-5 lg:col-span-7">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Coins className="h-4 w-4 text-amber-400" />
                <h2 className="text-sm font-bold text-slate-100">
                  Parameter Position Size Crypto (Spot / Futures)
                </h2>
              </div>
              <div className="flex rounded-lg border border-slate-800 bg-[#090d14] p-0.5 text-xs">
                {(["futures", "spot"] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setCrMode(m)}
                    className={`rounded-md px-2.5 py-1 font-mono text-[11px] uppercase ${
                      crMode === m ? "bg-emerald-500/20 text-emerald-300" : "text-slate-400"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-slate-400">Modal Crypto (USDT)</label>
                <input
                  type="number"
                  value={crBalance}
                  onChange={(e) => setCrBalance(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-3 py-2.5 font-mono text-sm text-slate-100 outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Risiko per Trade (%)</label>
                <input
                  type="number"
                  step="0.25"
                  value={crRiskPct}
                  onChange={(e) => setCrRiskPct(Math.max(0.1, Number(e.target.value)))}
                  className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-3 py-2.5 font-mono text-sm text-slate-100 outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">Harga Entry ($)</label>
                <input
                  type="number"
                  step="any"
                  value={crEntry}
                  onChange={(e) => setCrEntry(Math.max(0.00001, Number(e.target.value)))}
                  className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-3 py-2.5 font-mono text-sm text-slate-100 outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Harga Stop Loss ($)</label>
                <input
                  type="number"
                  step="any"
                  value={crSl}
                  onChange={(e) => setCrSl(Math.max(0.00001, Number(e.target.value)))}
                  className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-3 py-2.5 font-mono text-sm text-rose-300 outline-none focus:border-rose-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Harga Take Profit ($)</label>
                <input
                  type="number"
                  step="any"
                  value={crTp}
                  onChange={(e) => setCrTp(Math.max(0.00001, Number(e.target.value)))}
                  className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-3 py-2.5 font-mono text-sm text-emerald-300 outline-none focus:border-emerald-500"
                />
              </div>

              {crMode === "futures" && (
                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-slate-400">Leverage</span>
                    <span className="font-mono font-bold text-amber-400">{crLeverage}x</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={50}
                    value={crLeverage}
                    onChange={(e) => setCrLeverage(Number(e.target.value))}
                    className="mt-2 w-full accent-emerald-500"
                  />
                  <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-500">
                    <span>1x</span>
                    <span>5x</span>
                    <span>10x</span>
                    <span>25x</span>
                    <span>50x</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-3.5 rounded-2xl border border-slate-800/90 bg-[#0e131c] p-5 lg:col-span-5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Hasil Position Sizing
              </h3>
              <span
                className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-bold ${
                  crResult.direction === "LONG"
                    ? "bg-emerald-500/15 text-emerald-400"
                    : "bg-rose-500/15 text-rose-400"
                }`}
              >
                {crResult.direction} · SL {crResult.slPct.toFixed(2)}%
              </span>
            </div>

            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-center">
              <p className="text-xs text-emerald-300">Total Nilai Posisi (Notional)</p>
              <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-emerald-400">
                ${crResult.positionUsdt.toLocaleString("en-US", { maximumFractionDigits: 2 })}
              </p>
              <p className="mt-1 font-mono text-xs text-slate-300">
                Qty: {crResult.coinQty.toFixed(4)} koin · Margin: $
                {crResult.marginRequired.toFixed(2)}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 font-mono">
              <div className="rounded-xl border border-slate-800 bg-[#090d14] p-3">
                <p className="font-sans text-[11px] text-slate-400">Max Risk</p>
                <p className="mt-0.5 text-base font-bold text-rose-400">
                  -${crResult.riskUsd.toFixed(2)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#090d14] p-3">
                <p className="font-sans text-[11px] text-slate-400">Potensi Reward</p>
                <p className="mt-0.5 text-base font-bold text-emerald-400">
                  +${crResult.rewardUsd.toFixed(2)}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#090d14] px-4 py-2.5 text-xs">
              <span className="text-slate-400">Risk : Reward Ratio</span>
              <span className="font-mono font-bold text-emerald-400">
                1 : {crResult.rr.toFixed(2)}
              </span>
            </div>

            {crResult.liqDanger && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Bahaya Likuidasi! Jarak SL ({crResult.slPct.toFixed(2)}%) mendekati/melewati batas
                  estimasi likuidasi leverage {crLeverage}x (~{crResult.approxLiqPct.toFixed(1)}%).
                  Turunkan leverage!
                </span>
              </div>
            )}

            {crResult.exceedsBalance && (
              <div className="flex items-start gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-300">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Margin yang dibutuhkan (${crResult.marginRequired.toFixed(0)}) melebihi saldo
                  tersedia (${crBalance}).
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* PRE-TRADE CHECKLIST */}
      {activeTab === "checklist" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-800/90 bg-[#0e131c] p-5 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <h2 className="text-sm font-bold text-slate-100">
                  Syarat Konfluensi Sebelum Entry
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex rounded-lg border border-slate-800 bg-[#090d14] p-0.5 text-xs">
                  {(["forex", "crypto"] as const).map((m) => (
                    <button
                      key={m}
                      onClick={() => setCheckMarket(m)}
                      className={`rounded-md px-2.5 py-1 font-mono text-[11px] uppercase ${
                        checkMarket === m
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "text-slate-400"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => setCheckedIds({})}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-[#090d14] px-2.5 py-1.5 text-xs text-slate-400 hover:text-slate-200"
                >
                  <RotateCcw className="h-3 w-3" /> Reset
                </button>
              </div>
            </div>

            <div className="space-y-2">
              {relevantChecklist.map((item) => {
                const checked = Boolean(checkedIds[item.id]);
                return (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-3 transition ${
                      checked
                        ? "border-emerald-500/40 bg-emerald-500/10"
                        : "border-slate-800/80 bg-[#090d14] hover:border-slate-700"
                    }`}
                  >
                    <label className="flex flex-1 cursor-pointer items-start gap-3">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setCheckedIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                        }
                        className="mt-0.5 h-4 w-4 rounded border-slate-700 accent-emerald-500"
                      />
                      <div>
                        <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[9px] uppercase text-slate-400">
                          {item.group}
                        </span>
                        <p
                          className={`mt-1 text-xs ${
                            checked ? "font-medium text-emerald-100" : "text-slate-300"
                          }`}
                        >
                          {item.label}
                        </p>
                      </div>
                    </label>
                    <button
                      onClick={() => deleteChecklistItem(item.id)}
                      className="rounded-lg p-1.5 text-slate-600 hover:bg-rose-500/10 hover:text-rose-400"
                      title="Hapus aturan"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Add custom checklist item */}
            <form
              onSubmit={handleAddChecklistRule}
              className="flex flex-col gap-2 border-t border-slate-800 pt-3 sm:flex-row"
            >
              <select
                value={newRuleGroup}
                onChange={(e) => setNewRuleGroup(e.target.value as ChecklistItem["group"])}
                className="rounded-xl border border-slate-800 bg-[#090d14] px-2.5 py-2 text-xs text-slate-200 outline-none"
              >
                <option value="HTF & Struktur">HTF & Struktur</option>
                <option value="Area POI">Area POI</option>
                <option value="Konfirmasi Candle">Konfirmasi Candle</option>
                <option value="Fundamental & Risiko">Fundamental & Risiko</option>
              </select>
              <input
                value={newRuleLabel}
                onChange={(e) => setNewRuleLabel(e.target.value)}
                placeholder="Tambah syarat checklist pribadi kamu..."
                className="flex-1 rounded-xl border border-slate-800 bg-[#090d14] px-3 py-2 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1 rounded-xl bg-slate-800 px-3.5 py-2 text-xs font-semibold text-emerald-300 hover:bg-slate-700"
              >
                <Plus className="h-3.5 w-3.5" /> Tambah
              </button>
            </form>
          </div>

          {/* Score Grader */}
          <div className="space-y-4 rounded-2xl border border-slate-800/90 bg-[#0e131c] p-5 lg:col-span-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Penilaian Setup Real-Time
            </h3>

            <div className="rounded-2xl border border-slate-800 bg-[#090d14] p-5 text-center">
              <p className="font-mono text-5xl font-bold tabular-nums text-slate-100">
                {checkStats.pct}%
              </p>
              <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  style={{ width: `${checkStats.pct}%` }}
                  className={`h-full transition-all duration-300 ${
                    checkStats.pct >= 85
                      ? "bg-emerald-500"
                      : checkStats.pct >= 65
                      ? "bg-amber-400"
                      : "bg-rose-500"
                  }`}
                />
              </div>
              <p className="mt-2 font-mono text-[11px] text-slate-500">
                Skor Bobot: {checkStats.earnedWeight} / {checkStats.totalWeight}
              </p>
            </div>

            <div className={`rounded-2xl border p-4 ${checkStats.verdict.color}`}>
              <p className="font-mono text-sm font-bold">{checkStats.verdict.label}</p>
              <p className="mt-1 text-xs opacity-90">{checkStats.verdict.sub}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ToolsPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-xs text-slate-500">Memuat Tools...</div>}>
      <ToolsContent />
    </Suspense>
  );
}
