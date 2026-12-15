"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  TrendingUp,
  TrendingDown,
  BookOpen,
  Gamepad2,
  Eye,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Brain,
  Target,
  ShieldAlert,
  Save,
} from "lucide-react";
import { useTradeVault } from "@/context/TradeVaultContext";
import { PatternGroup } from "@/types/trading";
import { TradingCandleChart } from "@/components/TradingCandleChart";

const GROUPS: { value: "all" | PatternGroup; label: string }[] = [
  { value: "all", label: "Semua Pola" },
  { value: "candlestick", label: "Candlestick" },
  { value: "structure", label: "Struktur & SMC" },
  { value: "chart-pattern", label: "Chart Pattern" },
];

function PatternsContent() {
  const searchParams = useSearchParams();
  const { state, updatePatternNote } = useTradeVault();
  const [mode, setMode] = useState<"learn" | "drill">("learn");
  const [group, setGroup] = useState<"all" | PatternGroup>("all");
  const [selectedId, setSelectedId] = useState<string>(state.patterns[0]?.id ?? "");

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
    if (m === "drill") setMode("drill");
    const id = searchParams.get("id");
    if (id && state.patterns.some((p) => p.id === id)) {
      setSelectedId(id);
      setMode("learn");
    }
  }, [searchParams, state.patterns]);

  const filteredPatterns = useMemo(
    () => state.patterns.filter((p) => (group === "all" ? true : p.group === group)),
    [state.patterns, group]
  );

  const activePattern = useMemo(
    () =>
      state.patterns.find((p) => p.id === selectedId) ??
      filteredPatterns[0] ??
      state.patterns[0],
    [state.patterns, selectedId, filteredPatterns]
  );

  useEffect(() => {
    if (activePattern) {
      setNoteDraft(activePattern.personalNote ?? "");
      setNoteSaved(false);
    }
  }, [activePattern]);

  const drillPattern = state.patterns[drillIdx % state.patterns.length];
  const drillCandles = useMemo(() => {
    if (!drillPattern) return [];
    return revealed
      ? drillPattern.candles
      : drillPattern.candles.slice(0, drillPattern.revealSplitIndex);
  }, [drillPattern, revealed]);

  const handleGuess = (choice: "bullish" | "bearish") => {
    if (revealed || !drillPattern) return;
    setGuess(choice);
    setRevealed(true);
    setScore((prev) => ({
      correct: prev.correct + (choice === drillPattern.signal ? 1 : 0),
      total: prev.total + 1,
    }));
  };

  const nextDrill = () => {
    setDrillIdx((prev) => (prev + 1) % state.patterns.length);
    setGuess(null);
    setRevealed(false);
  };

  return (
    <div className="space-y-5">
      {/* Header + Mode Switcher */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-100">
            Lab Pola Market & Candlestick Interaktif
          </h1>
          <p className="text-xs text-slate-400">
            Pelajari psikologi candle & struktur SMC dengan chart TradingView, atau uji mata di Mode
            Latihan.
          </p>
        </div>

        <div className="flex rounded-xl border border-slate-800 bg-[#0e131c] p-1 text-xs">
          <button
            onClick={() => setMode("learn")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 font-semibold transition ${
              mode === "learn"
                ? "bg-emerald-500 text-slate-950"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Katalog Belajar
          </button>
          <button
            onClick={() => setMode("drill")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 font-semibold transition ${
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

      {mode === "learn" && activePattern ? (
        <>
          {/* Group Tabs */}
          <div className="flex flex-wrap gap-1.5">
            {GROUPS.map((g) => (
              <button
                key={g.value}
                onClick={() => setGroup(g.value)}
                className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                  group === g.value
                    ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40"
                    : "border border-slate-800 bg-[#0e131c] text-slate-400 hover:text-slate-200"
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Pattern List */}
            <div className="space-y-2 lg:col-span-4">
              {filteredPatterns.map((pat) => {
                const selected = activePattern.id === pat.id;
                return (
                  <button
                    key={pat.id}
                    onClick={() => setSelectedId(pat.id)}
                    className={`w-full rounded-2xl border p-3.5 text-left transition ${
                      selected
                        ? "border-emerald-500/50 bg-emerald-500/5"
                        : "border-slate-800/90 bg-[#0e131c] hover:border-slate-700"
                    }`}
                  >
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] uppercase text-slate-400">
                        {pat.group}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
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
                    <p className="text-xs font-semibold text-slate-100">{pat.name}</p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      TF: {pat.timeframeHint} · Akurasi: {pat.reliability}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Interactive Chart & Breakdown */}
            <div className="space-y-4 lg:col-span-8">
              <div className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-4 sm:p-5">
                <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="mb-1 flex items-center gap-2">
                      <span
                        className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                          activePattern.signal === "bullish"
                            ? "bg-emerald-500/15 text-emerald-400"
                            : "bg-rose-500/15 text-rose-400"
                        }`}
                      >
                        Sinyal {activePattern.signal}
                      </span>
                      <span className="rounded-md border border-slate-800 bg-[#090d14] px-2 py-0.5 font-mono text-[10px] text-slate-300">
                        TF Ideal: {activePattern.timeframeHint}
                      </span>
                    </div>
                    <h2 className="text-base font-bold text-slate-100 sm:text-lg">
                      {activePattern.name}
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-400">{activePattern.description}</p>
                  </div>
                </div>

                {/* Live Interactive TradingView Lightweight Chart */}
                <TradingCandleChart
                  candles={activePattern.candles}
                  keyLevel={activePattern.keyLevel}
                  keyLevelLabel={activePattern.keyLevelLabel}
                  height={300}
                />
                <p className="mt-1.5 text-right font-mono text-[10px] text-slate-500">
                  Tip: Scroll untuk zoom, drag untuk geser chart, hover untuk baca OHLC.
                </p>

                {/* Detailed Breakdown */}
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-800 bg-[#090d14] p-3.5">
                    <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-sky-400">
                      <Brain className="h-3.5 w-3.5" /> Psikologi Market
                    </div>
                    <p className="text-xs leading-relaxed text-slate-300">
                      {activePattern.psychology}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-[#090d14] p-3.5">
                    <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-amber-400">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Syarat Konfirmasi
                    </div>
                    <p className="text-xs leading-relaxed text-slate-300">
                      {activePattern.confirmation}
                    </p>
                  </div>
                  <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3.5">
                    <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                      <Target className="h-3.5 w-3.5" /> Panduan Entry
                    </div>
                    <p className="text-xs leading-relaxed text-slate-200">
                      {activePattern.entryGuide}
                    </p>
                  </div>
                  <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-3.5">
                    <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-rose-400">
                      <ShieldAlert className="h-3.5 w-3.5" /> Invalidasi / Cut Loss
                    </div>
                    <p className="text-xs leading-relaxed text-slate-200">
                      {activePattern.invalidation}
                    </p>
                  </div>
                </div>

                {/* Personal Note on this Pattern */}
                <div className="mt-4 rounded-xl border border-slate-800 bg-[#090d14] p-3.5">
                  <div className="mb-2 flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-200">
                      Catatan Pribadi Kamu untuk Pola Ini
                    </label>
                    <button
                      onClick={() => {
                        updatePatternNote(activePattern.id, noteDraft);
                        setNoteSaved(true);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/25"
                    >
                      <Save className="h-3 w-3" />
                      {noteSaved ? "Tersimpan!" : "Simpan Catatan"}
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={noteDraft}
                    onChange={(e) => {
                      setNoteDraft(e.target.value);
                      setNoteSaved(false);
                    }}
                    placeholder="Tulis pengalaman pribadi saat memakai pola ini di XAUUSD / BTC..."
                    className="w-full rounded-lg border border-slate-800 bg-[#0e131c] p-2.5 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        /* DRILL / QUIZ MODE */
        drillPattern && (
          <div className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <span className="rounded bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                  DRILL #{(drillIdx % state.patterns.length) + 1} / {state.patterns.length}
                </span>
                <h2 className="mt-1 text-base font-bold text-slate-100">
                  {revealed
                    ? `Jawaban: ${drillPattern.name}`
                    : "Baca Struktur & Candle Terakhir — Arah Kemana Berikutnya?"}
                </h2>
              </div>

              <div className="flex items-center gap-3">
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
              keyLevelLabel={revealed ? drillPattern.keyLevelLabel : "Key Level Pantau"}
              height={330}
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
                  Reveal Saja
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
                        Tepat! Pola ini adalah {drillPattern.name} ({drillPattern.signal.toUpperCase()}).
                      </>
                    ) : (
                      <>
                        <XCircle className="h-5 w-5 shrink-0" />
                        Kurang tepat — Pola sebenarnya {drillPattern.name} ({drillPattern.signal.toUpperCase()}).
                      </>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-800 bg-[#090d14] p-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold text-sky-400">Alasan Psikologis</p>
                    <p className="mt-1 text-xs text-slate-300">{drillPattern.psychology}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-emerald-400">Cara Entry Ideal</p>
                    <p className="mt-1 text-xs text-slate-300">{drillPattern.entryGuide}</p>
                  </div>
                </div>

                <div className="flex justify-end">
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
        )
      )}
    </div>
  );
}

export default function PatternsPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-xs text-slate-500">Memuat Lab Pola...</div>}>
      <PatternsContent />
    </Suspense>
  );
}
