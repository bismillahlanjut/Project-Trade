"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  TrendingUp,
  TrendingDown,
  BookOpen,
  Gamepad2,
  Eye,
  EyeOff,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Brain,
  Target,
  ShieldAlert,
  Save,
  Search,
  Award,
  Crosshair,
  ShieldCheck,
  Maximize2,
  Minimize2,
  AlertOctagon,
  Compass,
  Sparkles,
  Scale,
} from "lucide-react";
import { useTradeVault } from "@/context/TradeVaultContext";
import { PatternGroup } from "@/types/trading";
import { PRO_PATTERNS, ProMarketPattern } from "@/data/proPatterns";
import { ChartPriceLine, TradingCandleChart } from "@/components/TradingCandleChart";
import { RealVsTheoryCheatsheet } from "@/components/RealVsTheoryCheatsheet";

const GROUPS: { value: "all" | PatternGroup; label: string }[] = [
  { value: "all", label: "Semua (12)" },
  { value: "candlestick", label: "Candlestick (5)" },
  { value: "structure", label: "Struktur & SMC (4)" },
  { value: "chart-pattern", label: "Chart Pattern (3)" },
];

function buildExecutionLines(pattern: ProMarketPattern): ChartPriceLine[] {
  return [
    {
      price: pattern.entryPrice,
      label: `ENTRY ${pattern.signal === "bullish" ? "BUY" : "SELL"} (${pattern.entryPrice})`,
      color: "#38bdf8",
      style: "solid",
    },
    {
      price: pattern.stopLossPrice,
      label: `STOP LOSS (${pattern.stopLossPrice})`,
      color: "#f43f5e",
      style: "solid",
    },
    {
      price: pattern.tp1Price,
      label: `TP1 / BE (${pattern.tp1Price})`,
      color: "#34d399",
      style: "dashed",
    },
    {
      price: pattern.tp2Price,
      label: `TP2 TARGET (${pattern.tp2Price})`,
      color: "#10b981",
      style: "solid",
    },
  ];
}

function PatternsContent() {
  const searchParams = useSearchParams();
  const { state, updatePatternNote } = useTradeVault();
  const [mode, setMode] = useState<"learn" | "cheatsheet" | "drill">("learn");
  const [group, setGroup] = useState<"all" | PatternGroup>("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string>(PRO_PATTERNS[0].id);
  const [showOverlay, setShowOverlay] = useState<boolean>(true);
  const [chartFullscreen, setChartFullscreen] = useState<boolean>(false);

  // Personal note draft
  const [noteDraft, setNoteDraft] = useState("");
  const [noteSaved, setNoteSaved] = useState(false);

  // Drill mode state
  const [drillIdx, setDrillIdx] = useState(0);
  const [guess, setGuess] = useState<"bullish" | "bearish" | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState({ correct: 0, total: 0 });

  useEffect(() => {
    const m = searchParams.get("mode");
    if (m === "drill" || m === "cheatsheet" || m === "learn") setMode(m);
    const id = searchParams.get("id");
    if (id && PRO_PATTERNS.some((p) => p.id === id)) {
      setSelectedId(id);
      setMode("learn");
    }
  }, [searchParams]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && chartFullscreen) {
        setChartFullscreen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [chartFullscreen]);

  const filteredPatterns = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PRO_PATTERNS.filter((p) => {
      if (group !== "all" && p.group !== group) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.shortName.toLowerCase().includes(q) ||
        p.proFieldPractice.toLowerCase().includes(q) ||
        p.bestFor.toLowerCase().includes(q)
      );
    });
  }, [group, query]);

  const activePattern: ProMarketPattern = useMemo(
    () =>
      PRO_PATTERNS.find((p) => p.id === selectedId) ??
      filteredPatterns[0] ??
      PRO_PATTERNS[0],
    [selectedId, filteredPatterns]
  );

  // Sync personal note from state.patternNotes (or legacy state.patterns)
  useEffect(() => {
    const savedFromMap = state.patternNotes?.[activePattern.id];
    const savedFromLegacy = state.patterns.find((p) => p.id === activePattern.id)?.personalNote;
    setNoteDraft(savedFromMap ?? savedFromLegacy ?? "");
    setNoteSaved(false);
  }, [activePattern.id, state.patternNotes, state.patterns]);

  const activeExtraLines = useMemo(
    () => (showOverlay ? buildExecutionLines(activePattern) : []),
    [showOverlay, activePattern]
  );

  const drillPattern = PRO_PATTERNS[drillIdx % PRO_PATTERNS.length];
  const drillCandles = useMemo(() => {
    return revealed
      ? drillPattern.candles
      : drillPattern.candles.slice(0, drillPattern.revealSplitIndex);
  }, [drillPattern, revealed]);

  const drillLines = useMemo(
    () => (revealed ? buildExecutionLines(drillPattern) : []),
    [revealed, drillPattern]
  );

  const handleGuess = (choice: "bullish" | "bearish") => {
    if (revealed) return;
    setGuess(choice);
    setRevealed(true);
    setScore((prev) => ({
      correct: prev.correct + (choice === drillPattern.signal ? 1 : 0),
      total: prev.total + 1,
    }));
  };

  const nextDrill = () => {
    setDrillIdx((prev) => (prev + 1) % PRO_PATTERNS.length);
    setGuess(null);
    setRevealed(false);
  };

  return (
    <div className="space-y-5">
      {/* Header + Mode Switcher */}
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-100">
            Pegangan Pola Market & Candlestick Profesional
          </h1>
          <p className="text-xs text-slate-400">
            12 pola paling sering dipakai trader institusi & profesional (Forex + Crypto) lengkap
            dengan praktek lapangan, Entry Konservatif/Sniper, SL, TP1, TP2 & Mode Quiz.
          </p>
        </div>

        <div className="flex flex-wrap rounded-xl border border-slate-800 bg-[#0e131c] p-1 text-xs">
          <button
            onClick={() => setMode("learn")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition ${
              mode === "learn"
                ? "bg-emerald-500 text-slate-950"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Buku Pegangan (12 Pola)
          </button>
          <button
            onClick={() => setMode("cheatsheet")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition ${
              mode === "cheatsheet"
                ? "bg-sky-400 text-slate-950"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Scale className="h-3.5 w-3.5" />
            Real vs Teori & Sesi
          </button>
          <button
            onClick={() => setMode("drill")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition ${
              mode === "drill"
                ? "bg-amber-400 text-slate-950"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Gamepad2 className="h-3.5 w-3.5" />
            Mode Latihan (Quiz)
          </button>
        </div>
      </div>

      {mode === "cheatsheet" ? (
        <RealVsTheoryCheatsheet />
      ) : mode === "learn" ? (
        <>
          {/* Prinsip Emas Lapangan Strip */}
          <div className="flex flex-col justify-between gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/5 px-4 py-3 sm:flex-row sm:items-center">
            <div className="flex items-start gap-2.5">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <p className="text-xs leading-relaxed text-slate-200">
                <span className="font-bold text-amber-300">Ingat Prinsip Lapangan:</span> Bentuk
                aslinya tidak pernah sehalus gambar teori — yang kamu baca adalah{" "}
                <span className="font-semibold text-emerald-300">logika di baliknya</span> (sapuan
                likuiditas, penolakan ekor, patah struktur), bukan menghafal bentuk sempurna.
              </p>
            </div>
            <button
              onClick={() => setMode("cheatsheet")}
              className="shrink-0 self-start rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-1 text-[11px] font-semibold text-amber-300 transition hover:bg-amber-500/25 sm:self-auto"
            >
              Buka Cheatsheet Real vs Teori →
            </button>
          </div>

          {/* Filter Tabs + Search */}
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-800/90 bg-[#0e131c] p-3.5 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-1.5">
              {GROUPS.map((g) => (
                <button
                  key={g.value}
                  onClick={() => setGroup(g.value)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                    group === g.value
                      ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40"
                      : "bg-[#090d14] text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari Engulfing, FVG, Sweep, H&S..."
                className="w-full rounded-xl border border-slate-800 bg-[#090d14] py-1.5 pl-8 pr-3 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-emerald-500 sm:w-64"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Left Sidebar: 12 Pro Patterns List */}
            <div className="space-y-2 lg:col-span-4">
              {filteredPatterns.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-800 bg-[#0e131c] p-8 text-center text-xs text-slate-500">
                  Pola tidak ditemukan.
                </div>
              ) : (
                filteredPatterns.map((pat) => {
                  const selected = activePattern.id === pat.id;
                  return (
                    <button
                      key={pat.id}
                      onClick={() => setSelectedId(pat.id)}
                      className={`w-full rounded-2xl border p-3.5 text-left transition ${
                        selected
                          ? "border-emerald-500/50 bg-emerald-500/10 shadow-sm"
                          : "border-slate-800/90 bg-[#0e131c] hover:border-slate-700"
                      }`}
                    >
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[9px] uppercase text-slate-300">
                            {pat.group === "chart-pattern" ? "CHART" : pat.group}
                          </span>
                          <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[10px] text-slate-400">
                            {pat.role}
                          </span>
                        </div>
                        <span
                          className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                            pat.signal === "bullish"
                              ? "bg-emerald-500/15 text-emerald-400"
                              : "bg-rose-500/15 text-rose-400"
                          }`}
                        >
                          {pat.signal === "bullish" ? (
                            <TrendingUp className="h-3 w-3" />
                          ) : (
                            <TrendingDown className="h-3 w-3" />
                          )}
                          {pat.signal}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-slate-100">{pat.shortName}</p>
                      <p className="mt-1 truncate text-[11px] text-slate-400">{pat.bestFor}</p>
                      <div className="mt-2 flex items-center justify-between border-t border-slate-800/70 pt-1.5 font-mono text-[10px]">
                        <span className="text-slate-500">TF: {pat.timeframeHint}</span>
                        <span className="font-semibold text-emerald-400">R:R {pat.rrTarget}</span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Right Column: Complete Pro Trader Handbook for Selected Pattern */}
            <div className="space-y-4 lg:col-span-8">
              {/* Interactive Chart Card (supports Fullscreen) */}
              <div
                className={
                  chartFullscreen
                    ? "fixed inset-0 z-50 flex flex-col gap-3 bg-[#080b10] p-4"
                    : "rounded-2xl border border-slate-800/90 bg-[#0e131c] p-4 sm:p-5"
                }
              >
                <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                          activePattern.signal === "bullish"
                            ? "bg-emerald-500/15 text-emerald-400"
                            : "bg-rose-500/15 text-rose-400"
                        }`}
                      >
                        Sinyal {activePattern.signal} · {activePattern.role}
                      </span>
                      <span className="rounded-md border border-slate-800 bg-[#090d14] px-2 py-0.5 font-mono text-[10px] text-amber-300">
                        Reliabilitas: {activePattern.reliability}
                      </span>
                      <span className="rounded-md border border-slate-800 bg-[#090d14] px-2 py-0.5 font-mono text-[10px] text-slate-300">
                        TF: {activePattern.timeframeHint}
                      </span>
                    </div>
                    <h2 className="text-base font-bold text-slate-100 sm:text-lg">
                      {activePattern.name}
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Cocok untuk: <span className="text-slate-200">{activePattern.bestFor}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setShowOverlay((v) => !v)}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                        showOverlay
                          ? "border-sky-500/40 bg-sky-500/15 text-sky-300"
                          : "border-slate-800 bg-[#090d14] text-slate-400"
                      }`}
                    >
                      {showOverlay ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                      Level Entry/SL/TP
                    </button>
                    <button
                      onClick={() => setChartFullscreen((v) => !v)}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-[11px] font-semibold text-slate-100 hover:bg-slate-700"
                    >
                      {chartFullscreen ? (
                        <>
                          <Minimize2 className="h-3.5 w-3.5" /> Tutup (ESC)
                        </>
                      ) : (
                        <>
                          <Maximize2 className="h-3.5 w-3.5" /> Full Layar
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className={chartFullscreen ? "flex-1" : ""}>
                  <TradingCandleChart
                    candles={activePattern.candles}
                    keyLevel={activePattern.keyLevel}
                    keyLevelLabel={activePattern.keyLevelLabel}
                    extraLines={activeExtraLines}
                    markers={showOverlay ? activePattern.markers : []}
                    height={chartFullscreen ? 560 : 350}
                  />
                </div>

                {/* Price Coordinates Strip */}
                <div className="mt-3 grid grid-cols-2 gap-2 font-mono text-xs sm:grid-cols-5">
                  <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-3 py-2">
                    <p className="font-sans text-[10px] text-amber-300">Key Level / POI</p>
                    <p className="font-bold text-amber-400">{activePattern.keyLevel}</p>
                  </div>
                  <div className="rounded-xl border border-sky-500/25 bg-sky-500/10 px-3 py-2">
                    <p className="font-sans text-[10px] text-sky-300">Contoh Entry</p>
                    <p className="font-bold text-sky-400">{activePattern.entryPrice}</p>
                  </div>
                  <div className="rounded-xl border border-rose-500/25 bg-rose-500/10 px-3 py-2">
                    <p className="font-sans text-[10px] text-rose-300">Stop Loss (SL)</p>
                    <p className="font-bold text-rose-400">{activePattern.stopLossPrice}</p>
                  </div>
                  <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-3 py-2">
                    <p className="font-sans text-[10px] text-emerald-300">TP1 (Partial/BE)</p>
                    <p className="font-bold text-emerald-300">{activePattern.tp1Price}</p>
                  </div>
                  <div className="col-span-2 rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-3 py-2 sm:col-span-1">
                    <p className="font-sans text-[10px] text-emerald-200">TP2 Target</p>
                    <p className="font-bold text-emerald-400">{activePattern.tp2Price}</p>
                  </div>
                </div>
              </div>

              {/* PRO FIELD PRACTICE CALLOUT (Most Valuable Section!) */}
              <div className="rounded-2xl border border-amber-500/35 bg-gradient-to-br from-amber-500/10 via-[#0e131c] to-[#0e131c] p-5">
                <div className="mb-2 flex items-center gap-2">
                  <Award className="h-4 w-4 text-amber-400" />
                  <h3 className="text-sm font-bold text-amber-300">
                    Praktek di Lapangan — Cara Trader Profesional Memakainya (vs Buku Teks)
                  </h3>
                </div>
                <p className="text-xs leading-relaxed text-slate-200">
                  {activePattern.proFieldPractice}
                </p>
              </div>

              {/* Textual Anatomy + Market Psychology */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-4">
                  <div className="mb-2 flex items-center gap-2 text-xs font-bold text-slate-100">
                    <Compass className="h-4 w-4 text-emerald-400" />
                    Anatomi & Bentuk Valid
                  </div>
                  <p className="text-xs leading-relaxed text-slate-300">{activePattern.anatomy}</p>
                </div>

                <div className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-4">
                  <div className="mb-2 flex items-center gap-2 text-xs font-bold text-slate-100">
                    <Brain className="h-4 w-4 text-sky-400" />
                    Psikologi Buyer vs Seller
                  </div>
                  <p className="text-xs leading-relaxed text-slate-300">
                    {activePattern.psychology}
                  </p>
                </div>
              </div>

              {/* EXECUTION BLUEPRINT: Entry (Konservatif & Sniper), SL, TP1, TP2, Invalidasi */}
              <div className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-5">
                <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <Crosshair className="h-4 w-4 text-emerald-400" />
                    <h3 className="text-sm font-bold text-slate-100">
                      Blueprint Eksekusi Lengkap (Entry · SL · TP1 · TP2 · Invalidasi)
                    </h3>
                  </div>
                  <span className="rounded-lg bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-400">
                    Target R:R {activePattern.rrTarget}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-sky-500/25 bg-sky-500/5 p-3.5">
                    <p className="text-[11px] font-bold uppercase text-sky-400">
                      1A. Entry Konservatif (Winrate Tinggi)
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-200">
                      {activePattern.entryConservative}
                    </p>
                  </div>

                  <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3.5">
                    <p className="text-[11px] font-bold uppercase text-emerald-400">
                      1B. Entry Sniper / Agresif (R:R Besar)
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-200">
                      {activePattern.entrySniper}
                    </p>
                  </div>

                  <div className="rounded-xl border border-rose-500/25 bg-rose-500/5 p-3.5">
                    <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-rose-400">
                      <ShieldCheck className="h-3.5 w-3.5" /> 2. Penempatan Stop Loss (Anti Stop-Hunt)
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-200">
                      {activePattern.stopLossRule}
                    </p>
                  </div>

                  <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-3.5">
                    <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-amber-400">
                      <AlertOctagon className="h-3.5 w-3.5" /> 3. Invalidasi / Batal Setup
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-200">
                      {activePattern.invalidationRule}
                    </p>
                  </div>

                  <div className="rounded-xl border border-teal-500/25 bg-teal-500/5 p-3.5">
                    <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-teal-300">
                      <Target className="h-3.5 w-3.5" /> 4A. Take Profit 1 (Partial & Breakeven)
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-200">
                      {activePattern.tp1Rule}
                    </p>
                  </div>

                  <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3.5">
                    <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-emerald-300">
                      <Target className="h-3.5 w-3.5" /> 4B. Take Profit 2 (Target Utama)
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-200">
                      {activePattern.tp2Rule}
                    </p>
                  </div>
                </div>
              </div>

              {/* Filter Valid A+ vs Fakeout Traps */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-emerald-500/25 bg-[#0e131c] p-4">
                  <div className="mb-2.5 flex items-center gap-2 text-xs font-bold text-emerald-300">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    Syarat Validasi Grade A+ (Wajib Cek)
                  </div>
                  <ul className="space-y-2 text-xs text-slate-200">
                    {activePattern.validChecklist.map((c, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                        <span className="leading-relaxed">{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-rose-500/25 bg-[#0e131c] p-4">
                  <div className="mb-2.5 flex items-center gap-2 text-xs font-bold text-rose-300">
                    <ShieldAlert className="h-4 w-4 text-rose-400" />
                    Jebakan Fakeout & Kesalahan Umum
                  </div>
                  <ul className="space-y-2 text-xs text-slate-200">
                    {activePattern.fakeoutTraps.map((t, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" />
                        <span className="leading-relaxed">{t}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Personal Note per Pattern */}
              <div className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-4">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-bold text-slate-100">
                    Catatan Pribadi Kamu untuk Pola &ldquo;{activePattern.shortName}&rdquo;
                  </label>
                  <div className="flex items-center gap-2">
                    <Link
                      href="/charts"
                      className="text-[11px] font-semibold text-sky-400 hover:text-sky-300"
                    >
                      Cari di Live Chart →
                    </Link>
                    <button
                      onClick={() => {
                        updatePatternNote(activePattern.id, noteDraft);
                        setNoteSaved(true);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-3 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/25"
                    >
                      <Save className="h-3 w-3" />
                      {noteSaved ? "Tersimpan!" : "Simpan Catatan"}
                    </button>
                  </div>
                </div>
                <textarea
                  rows={2}
                  value={noteDraft}
                  onChange={(e) => {
                    setNoteDraft(e.target.value);
                    setNoteSaved(false);
                  }}
                  placeholder="Catat hasil observasi pribadimu saat menemukan pola ini di XAUUSD / BTCUSDT..."
                  className="w-full rounded-xl border border-slate-800 bg-[#090d14] p-3 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>
        </>
      ) : (
        /* DRILL / QUIZ MODE — ALL 12 PRO PATTERNS */
        <div className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div>
              <span className="rounded bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                DRILL #{(drillIdx % PRO_PATTERNS.length) + 1} / {PRO_PATTERNS.length} ·{" "}
                {drillPattern.group.toUpperCase()}
              </span>
              <h2 className="mt-1 text-base font-bold text-slate-100">
                {revealed
                  ? `Jawaban: ${drillPattern.name}`
                  : "Baca Harga & Reaksi di Key Level — Kamu Ambil LONG atau SHORT?"}
              </h2>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="rounded-xl border border-slate-800 bg-[#090d14] px-3 py-1.5 font-mono text-xs">
                Skor:{" "}
                <span className="font-bold text-emerald-400">
                  {score.correct}/{score.total}
                </span>{" "}
                {score.total > 0 && (
                  <span className="text-slate-400">
                    ({Math.round((score.correct / score.total) * 100)}%)
                  </span>
                )}
              </div>
              <button
                onClick={() => setScore({ correct: 0, total: 0 })}
                className="rounded-xl border border-slate-800 bg-[#090d14] p-2 text-slate-400 hover:text-slate-200"
                title="Reset Skor"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <TradingCandleChart
            candles={drillCandles}
            keyLevel={drillPattern.keyLevel}
            keyLevelLabel={revealed ? drillPattern.keyLevelLabel : "Key Level / POI"}
            extraLines={drillLines}
            markers={revealed ? drillPattern.markers : []}
            height={380}
          />

          {!revealed ? (
            <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <button
                onClick={() => handleGuess("bullish")}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-400 sm:w-52"
              >
                <TrendingUp className="h-4 w-4" />
                Tebak LONG (Bullish)
              </button>
              <button
                onClick={() => handleGuess("bearish")}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-rose-400 sm:w-52"
              >
                <TrendingDown className="h-4 w-4" />
                Tebak SHORT (Bearish)
              </button>
              <button
                onClick={() => setRevealed(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/70 px-5 py-3 text-xs font-semibold text-slate-200 hover:bg-slate-800 sm:w-auto"
              >
                <Eye className="h-4 w-4" />
                Reveal Jawaban
              </button>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {guess && (
                <div
                  className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-semibold ${
                    guess === drillPattern.signal
                      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                      : "border-rose-500/40 bg-rose-500/10 text-rose-300"
                  }`}
                >
                  {guess === drillPattern.signal ? (
                    <>
                      <CheckCircle2 className="h-5 w-5 shrink-0" />
                      Tepat! Pola ini adalah {drillPattern.name} ({drillPattern.signal.toUpperCase()}
                      ).
                    </>
                  ) : (
                    <>
                      <XCircle className="h-5 w-5 shrink-0" />
                      Belum tepat — Pola sebenarnya {drillPattern.name} (
                      {drillPattern.signal.toUpperCase()}).
                    </>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-800 bg-[#090d14] p-4 md:grid-cols-3">
                <div>
                  <p className="text-xs font-bold text-amber-300">Praktek Lapangan Pro</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    {drillPattern.proFieldPractice}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold text-emerald-400">Entry Sniper & Konservatif</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    {drillPattern.entrySniper}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold text-rose-400">SL & Target TP</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    SL: {drillPattern.stopLossRule} — TP2: {drillPattern.tp2Rule}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <button
                  onClick={() => {
                    setSelectedId(drillPattern.id);
                    setMode("learn");
                  }}
                  className="text-xs font-semibold text-sky-400 hover:text-sky-300"
                >
                  Pelajari Pola Ini Lebih Lengkap →
                </button>
                <button
                  onClick={nextDrill}
                  className="rounded-xl bg-amber-400 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-300"
                >
                  Lanjut Pola Berikutnya →
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function PatternsPage() {
  return (
    <Suspense
      fallback={<div className="py-12 text-center text-xs text-slate-500">Memuat Lab Pola...</div>}
    >
      <PatternsContent />
    </Suspense>
  );
}
