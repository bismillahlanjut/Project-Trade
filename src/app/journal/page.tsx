"use client";

import React, { useMemo, useState } from "react";
import {
  Plus,
  Trash2,
  Pencil,
  X,
  ExternalLink,
  Brain,
  BarChart3,
} from "lucide-react";
import { useTradeVault } from "@/context/TradeVaultContext";
import { JournalEntry, SingleMarket, TradeDirection, TradeResult } from "@/types/trading";
import { EquityCurveChart } from "@/components/EquityCurveChart";

const EMOTIONS: JournalEntry["emotion"][] = [
  "Disiplin",
  "FOMO",
  "Revenge",
  "Ragu-ragu",
  "Overconfident",
];

export default function JournalPage() {
  const { state, upsertJournal, deleteJournal } = useTradeVault();
  const [marketFilter, setMarketFilter] = useState<"all" | SingleMarket>("all");
  const [editing, setEditing] = useState<JournalEntry | null>(null);

  const filtered = useMemo(
    () =>
      state.journal
        .filter((j) => (marketFilter === "all" ? true : j.market === marketFilter))
        .sort((a, b) => b.date.localeCompare(a.date)),
    [state.journal, marketFilter]
  );

  const analytics = useMemo(() => {
    const total = filtered.length;
    const wins = filtered.filter((j) => j.result === "WIN").length;
    const netR = filtered.reduce((acc, j) => acc + j.rMultiple, 0);
    const netUsd = filtered.reduce((acc, j) => acc + j.pnlUsd, 0);
    const winrate = total ? Math.round((wins / total) * 100) : 0;

    // Emotion breakdown
    const emotionMap = new Map<string, { count: number; netR: number; netUsd: number }>();
    for (const j of filtered) {
      const cur = emotionMap.get(j.emotion) ?? { count: 0, netR: 0, netUsd: 0 };
      cur.count += 1;
      cur.netR += j.rMultiple;
      cur.netUsd += j.pnlUsd;
      emotionMap.set(j.emotion, cur);
    }

    // Strategy breakdown
    const stratMap = new Map<string, { count: number; wins: number; netR: number }>();
    for (const j of filtered) {
      const key = j.strategy || "Lainnya";
      const cur = stratMap.get(key) ?? { count: 0, wins: 0, netR: 0 };
      cur.count += 1;
      if (j.result === "WIN") cur.wins += 1;
      cur.netR += j.rMultiple;
      stratMap.set(key, cur);
    }

    return {
      total,
      wins,
      winrate,
      netR,
      netUsd,
      emotions: Array.from(emotionMap.entries()),
      strategies: Array.from(stratMap.entries()),
    };
  }, [filtered]);

  const openNew = () => {
    setEditing({
      id: `jrn-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      market: marketFilter === "all" ? "forex" : marketFilter,
      pair: marketFilter === "crypto" ? "BTCUSDT" : "XAUUSD",
      direction: "LONG",
      session: marketFilter === "crypto" ? "24/7 Crypto" : "London",
      strategy: "London Liquidity Sweep",
      timeframe: "M15",
      entryPrice: "",
      stopLoss: "",
      takeProfit: "",
      riskUsd: 50,
      pnlUsd: 100,
      rMultiple: 2,
      result: "WIN",
      emotion: "Disiplin",
      setupGrade: "A+",
      beforeNote: "",
      afterNote: "",
      chartUrl: "",
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.pair.trim()) return;
    const computedR =
      editing.riskUsd > 0 ? Number((editing.pnlUsd / editing.riskUsd).toFixed(2)) : editing.rMultiple;
    const result: TradeResult =
      editing.pnlUsd > 0 ? "WIN" : editing.pnlUsd < 0 ? "LOSS" : "BE";
    upsertJournal({
      ...editing,
      pair: editing.pair.toUpperCase(),
      rMultiple: computedR,
      result,
    });
    setEditing(null);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-100">Jurnal Trading & Analitik</h1>
          <p className="text-xs text-slate-400">
            Catat setiap trade Forex & Crypto beserta alasan Before/After dan kondisi psikologi.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-xl border border-slate-800 bg-[#0e131c] p-1 text-xs">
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
                {m === "all" ? "Semua" : m}
              </button>
            ))}
          </div>
          <button
            onClick={openNew}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
          >
            <Plus className="h-4 w-4" />
            Catat Trade
          </button>
        </div>
      </div>

      {/* Analytics Row */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-4 lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">Equity Curve (R-Multiple)</h2>
              <p className="font-mono text-xs text-slate-400">
                Winrate <span className="text-slate-100">{analytics.winrate}%</span> · Net{" "}
                <span className={analytics.netR >= 0 ? "text-emerald-400" : "text-rose-400"}>
                  {analytics.netR >= 0 ? "+" : ""}
                  {analytics.netR.toFixed(2)}R
                </span>{" "}
                ({analytics.netUsd >= 0 ? "+$" : "-$"}
                {Math.abs(analytics.netUsd)})
              </p>
            </div>
          </div>
          <EquityCurveChart entries={filtered} height={210} mode="r" />
        </div>

        <div className="space-y-4 lg:col-span-5">
          {/* Emotion Cost Breakdown */}
          <div className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-4">
            <div className="mb-2.5 flex items-center gap-2">
              <Brain className="h-4 w-4 text-amber-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                Dampak Psikologi & Emosi
              </h3>
            </div>
            <div className="space-y-2">
              {analytics.emotions.length === 0 ? (
                <p className="text-xs text-slate-500">Belum ada data.</p>
              ) : (
                analytics.emotions.map(([emotion, data]) => (
                  <div
                    key={emotion}
                    className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-[#090d14] px-3 py-2 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-slate-200">{emotion}</span>
                      <span className="ml-2 text-[11px] text-slate-500">{data.count} trade</span>
                    </div>
                    <span
                      className={`font-mono font-bold ${
                        data.netR >= 0 ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {data.netR >= 0 ? "+" : ""}
                      {data.netR.toFixed(2)}R
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Strategy Breakdown */}
          <div className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-4">
            <div className="mb-2.5 flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-sky-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                Performa per Strategi
              </h3>
            </div>
            <div className="space-y-2">
              {analytics.strategies.map(([strat, data]) => (
                <div
                  key={strat}
                  className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-[#090d14] px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-200">{strat}</p>
                    <p className="text-[11px] text-slate-500">
                      WR {Math.round((data.wins / data.count) * 100)}% ({data.count}x)
                    </p>
                  </div>
                  <span
                    className={`shrink-0 font-mono font-bold ${
                      data.netR >= 0 ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {data.netR >= 0 ? "+" : ""}
                    {data.netR.toFixed(2)}R
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Trade Log Cards */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-800 bg-[#0e131c] p-10 text-center text-xs text-slate-500">
            Belum ada catatan trade. Klik &ldquo;Catat Trade&rdquo; untuk mulai mencatat jurnal.
          </div>
        ) : (
          filtered.map((entry) => (
            <div
              key={entry.id}
              className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-4 transition hover:border-slate-700"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-bold text-slate-100">{entry.pair}</span>
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                        entry.direction === "LONG"
                          ? "bg-emerald-500/15 text-emerald-400"
                          : "bg-rose-500/15 text-rose-400"
                      }`}
                    >
                      {entry.direction}
                    </span>
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] uppercase text-slate-400">
                      {entry.market} · {entry.session}
                    </span>
                    <span className="rounded border border-slate-800 bg-[#090d14] px-1.5 py-0.5 font-mono text-[10px] text-amber-300">
                      Grade {entry.setupGrade}
                    </span>
                    <span className="rounded border border-slate-800 bg-[#090d14] px-1.5 py-0.5 text-[10px] text-slate-300">
                      {entry.emotion}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    {entry.date} · {entry.strategy} ({entry.timeframe}) · Entry{" "}
                    <span className="font-mono text-slate-200">{entry.entryPrice || "-"}</span> / SL{" "}
                    <span className="font-mono text-rose-300">{entry.stopLoss || "-"}</span> / TP{" "}
                    <span className="font-mono text-emerald-300">{entry.takeProfit || "-"}</span>
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right font-mono">
                    <p
                      className={`text-sm font-bold ${
                        entry.rMultiple > 0
                          ? "text-emerald-400"
                          : entry.rMultiple < 0
                          ? "text-rose-400"
                          : "text-slate-300"
                      }`}
                    >
                      {entry.rMultiple >= 0 ? "+" : ""}
                      {entry.rMultiple.toFixed(2)}R
                    </p>
                    <p className="text-xs text-slate-400">
                      {entry.pnlUsd >= 0 ? "+$" : "-$"}
                      {Math.abs(entry.pnlUsd)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    {entry.chartUrl && (
                      <a
                        href={entry.chartUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg p-1.5 text-sky-400 hover:bg-slate-800"
                        title="Buka Link Screenshot Chart"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                    <button
                      onClick={() => setEditing(entry)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => deleteJournal(entry.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {(entry.beforeNote || entry.afterNote) && (
                <div className="mt-3 grid grid-cols-1 gap-2.5 border-t border-slate-800/70 pt-3 sm:grid-cols-2">
                  <div className="rounded-xl bg-[#090d14] p-2.5 text-xs">
                    <span className="font-semibold text-sky-400">Before (Alasan Entry):</span>
                    <p className="mt-0.5 text-slate-300">{entry.beforeNote || "-"}</p>
                  </div>
                  <div className="rounded-xl bg-[#090d14] p-2.5 text-xs">
                    <span className="font-semibold text-amber-400">After (Evaluasi):</span>
                    <p className="mt-0.5 text-slate-300">{entry.afterNote || "-"}</p>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Add / Edit Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setEditing(null)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-800 bg-[#0e131c] p-5 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-100">Simpan Catatan Jurnal Trade</h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Tanggal</label>
                  <input
                    type="date"
                    value={editing.date}
                    onChange={(e) => setEditing({ ...editing, date: e.target.value })}
                    className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-2.5 py-2 text-xs text-slate-100 outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Market</label>
                  <select
                    value={editing.market}
                    onChange={(e) =>
                      setEditing({ ...editing, market: e.target.value as SingleMarket })
                    }
                    className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-2.5 py-2 text-xs text-slate-100 outline-none"
                  >
                    <option value="forex">Forex</option>
                    <option value="crypto">Crypto</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Pair / Coin</label>
                  <input
                    required
                    value={editing.pair}
                    onChange={(e) => setEditing({ ...editing, pair: e.target.value })}
                    placeholder="XAUUSD / BTCUSDT"
                    className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-2.5 py-2 font-mono text-xs uppercase text-slate-100 outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Arah</label>
                  <select
                    value={editing.direction}
                    onChange={(e) =>
                      setEditing({ ...editing, direction: e.target.value as TradeDirection })
                    }
                    className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-2.5 py-2 text-xs text-slate-100 outline-none"
                  >
                    <option value="LONG">LONG (Buy)</option>
                    <option value="SHORT">SHORT (Sell)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Sesi</label>
                  <select
                    value={editing.session}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        session: e.target.value as JournalEntry["session"],
                      })
                    }
                    className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-2.5 py-2 text-xs text-slate-100 outline-none"
                  >
                    <option value="Asia">Asia</option>
                    <option value="London">London</option>
                    <option value="New York">New York</option>
                    <option value="24/7 Crypto">24/7 Crypto</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Timeframe</label>
                  <input
                    value={editing.timeframe}
                    onChange={(e) => setEditing({ ...editing, timeframe: e.target.value })}
                    className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-2.5 py-2 text-xs text-slate-100 outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Emosi</label>
                  <select
                    value={editing.emotion}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        emotion: e.target.value as JournalEntry["emotion"],
                      })
                    }
                    className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-2.5 py-2 text-xs text-slate-100 outline-none"
                  >
                    {EMOTIONS.map((em) => (
                      <option key={em} value={em}>
                        {em}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Grade Setup</label>
                  <select
                    value={editing.setupGrade}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        setupGrade: e.target.value as JournalEntry["setupGrade"],
                      })
                    }
                    className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-2.5 py-2 text-xs text-slate-100 outline-none"
                  >
                    <option value="A+">A+</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Strategi Dipakai</label>
                  <input
                    value={editing.strategy}
                    onChange={(e) => setEditing({ ...editing, strategy: e.target.value })}
                    className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-3 py-2 text-xs text-slate-100 outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Risiko Awal ($)</label>
                  <input
                    type="number"
                    value={editing.riskUsd}
                    onChange={(e) =>
                      setEditing({ ...editing, riskUsd: Math.max(1, Number(e.target.value)) })
                    }
                    className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-3 py-2 font-mono text-xs text-slate-100 outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">
                    Hasil Net PnL ($ — minus jika loss)
                  </label>
                  <input
                    type="number"
                    value={editing.pnlUsd}
                    onChange={(e) => setEditing({ ...editing, pnlUsd: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-3 py-2 font-mono text-xs text-slate-100 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Harga Entry</label>
                  <input
                    value={editing.entryPrice}
                    onChange={(e) => setEditing({ ...editing, entryPrice: e.target.value })}
                    className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-2.5 py-2 font-mono text-xs text-slate-100 outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Stop Loss</label>
                  <input
                    value={editing.stopLoss}
                    onChange={(e) => setEditing({ ...editing, stopLoss: e.target.value })}
                    className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-2.5 py-2 font-mono text-xs text-rose-300 outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Take Profit</label>
                  <input
                    value={editing.takeProfit}
                    onChange={(e) => setEditing({ ...editing, takeProfit: e.target.value })}
                    className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-2.5 py-2 font-mono text-xs text-emerald-300 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Link Screenshot Chart TradingView (Opsional)
                </label>
                <input
                  value={editing.chartUrl ?? ""}
                  onChange={(e) => setEditing({ ...editing, chartUrl: e.target.value })}
                  placeholder="https://www.tradingview.com/x/..."
                  className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-3 py-2 text-xs text-slate-100 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-sky-400">Before (Alasan Entry)</label>
                  <textarea
                    rows={3}
                    value={editing.beforeNote}
                    onChange={(e) => setEditing({ ...editing, beforeNote: e.target.value })}
                    className="w-full rounded-xl border border-slate-800 bg-[#090d14] p-2.5 text-xs text-slate-100 outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-amber-400">
                    After (Evaluasi & Pelajaran)
                  </label>
                  <textarea
                    rows={3}
                    value={editing.afterNote}
                    onChange={(e) => setEditing({ ...editing, afterNote: e.target.value })}
                    className="w-full rounded-xl border border-slate-800 bg-[#090d14] p-2.5 text-xs text-slate-100 outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-slate-700 px-4 py-2 text-xs text-slate-300"
              >
                Batal
              </button>
              <button
                type="submit"
                className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
              >
                Simpan Trade
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
