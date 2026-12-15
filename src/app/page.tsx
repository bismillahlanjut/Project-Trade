"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  TrendingUp,
  TrendingDown,
  Minus,
  ArrowUpRight,
  BookOpen,
  CandlestickChart,
  Calculator,
  CheckSquare,
  NotebookPen,
  History,
  Pin,
  ShieldAlert,
} from "lucide-react";
import { useTradeVault } from "@/context/TradeVaultContext";
import { EquityCurveChart } from "@/components/EquityCurveChart";
import { SessionTimelineWidget } from "@/components/SessionTimelineWidget";

export default function DashboardPage() {
  const { state } = useTradeVault();
  const [curveMode, setCurveMode] = useState<"r" | "usd">("r");

  const stats = useMemo(() => {
    const total = state.journal.length;
    const wins = state.journal.filter((j) => j.result === "WIN").length;
    const losses = state.journal.filter((j) => j.result === "LOSS").length;
    const winrate = total > 0 ? Math.round((wins / total) * 100) : 0;
    const netR = state.journal.reduce((acc, j) => acc + j.rMultiple, 0);
    const netUsd = state.journal.reduce((acc, j) => acc + j.pnlUsd, 0);
    const grossWin = state.journal
      .filter((j) => j.pnlUsd > 0)
      .reduce((acc, j) => acc + j.pnlUsd, 0);
    const grossLoss = Math.abs(
      state.journal.filter((j) => j.pnlUsd < 0).reduce((acc, j) => acc + j.pnlUsd, 0)
    );
    const profitFactor =
      grossLoss > 0 ? (grossWin / grossLoss).toFixed(2) : grossWin > 0 ? "∞" : "0.00";
    return { total, wins, losses, winrate, netR, netUsd, profitFactor };
  }, [state.journal]);

  const pinnedArticles = useMemo(
    () => state.articles.filter((a) => a.pinned).slice(0, 4),
    [state.articles]
  );

  const pinnedNotes = useMemo(
    () => state.notes.filter((n) => n.pinned).slice(0, 3),
    [state.notes]
  );

  const recentJournal = useMemo(() => state.journal.slice(0, 5), [state.journal]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="terminal-grid relative overflow-hidden rounded-2xl border border-slate-800/90 bg-gradient-to-br from-[#0e1420] via-[#0b0f17] to-[#090d14] p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="mb-1.5 inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
              <span>Forex & Crypto Command Center</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-100 sm:text-2xl">
              Selamat Datang, {state.settings.traderName}
            </h1>
            <p className="mt-1 max-w-2xl text-xs text-slate-400 sm:text-sm">
              Disiplin pada proses, eksekusi hanya setup{" "}
              <span className="font-semibold text-emerald-400">Grade A+</span>, dan jaga risiko
              maksimal{" "}
              <span className="font-mono font-semibold text-amber-400">
                {state.settings.defaultRiskPct}%
              </span>{" "}
              per posisi.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/charts"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              <TrendingUp className="h-3.5 w-3.5" />
              Live Chart XAU & BTC
            </Link>
            <Link
              href="/tools?tab=checklist"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/70 px-3.5 py-2 text-xs font-semibold text-slate-100 transition hover:border-slate-600 hover:bg-slate-800"
            >
              <CheckSquare className="h-3.5 w-3.5 text-emerald-400" />
              Pre-Trade Checklist
            </Link>
            <Link
              href="/tools"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-[#0e131c] px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-700"
            >
              <Calculator className="h-3.5 w-3.5 text-amber-400" />
              Kalkulator Lot & Risk
            </Link>
            <Link
              href="/patterns?mode=drill"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-[#0e131c] px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-emerald-500/40"
            >
              <CandlestickChart className="h-3.5 w-3.5 text-emerald-400" />
              Latihan Pola Candle
            </Link>
          </div>
        </div>
      </section>

      {/* Live 24-Hour WIB Session Timeline & Killzone Countdown */}
      <SessionTimelineWidget />

      {/* KPI Metrics Row */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-4">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Net Performance
          </p>
          <p
            className={`mt-1.5 font-mono text-2xl font-bold tabular-nums ${
              stats.netR >= 0 ? "text-emerald-400" : "text-rose-400"
            }`}
          >
            {stats.netR >= 0 ? "+" : ""}
            {stats.netR.toFixed(2)}R
          </p>
          <p className="mt-1 font-mono text-xs text-slate-400">
            {stats.netUsd >= 0 ? "+$" : "-$"}
            {Math.abs(stats.netUsd).toLocaleString("en-US")} ({stats.total} trade)
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-4">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Winrate & Ratio
          </p>
          <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-100">
            {stats.winrate}%
          </p>
          <p className="mt-1 font-mono text-xs text-slate-400">
            <span className="text-emerald-400">{stats.wins}W</span> ·{" "}
            <span className="text-rose-400">{stats.losses}L</span> · PF {stats.profitFactor}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-4">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Alokasi Modal
          </p>
          <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-100">
            ${(state.settings.forexBalance + state.settings.cryptoBalance).toLocaleString("en-US")}
          </p>
          <p className="mt-1 font-mono text-xs text-slate-400">
            FX ${state.settings.forexBalance.toLocaleString("en-US")} · CR $
            {state.settings.cryptoBalance.toLocaleString("en-US")}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-4">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Vault Pengetahuan
          </p>
          <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-100">
            {state.articles.length + state.patterns.length}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {state.articles.length} Playbook · {state.patterns.length} Pola · {state.notes.length}{" "}
            Catatan
          </p>
        </div>
      </section>

      {/* Equity Curve + Fundamental Bias Strip */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Equity Curve */}
        <div className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-4 sm:p-5 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">Kurva Equity Jurnal</h2>
              <p className="text-xs text-slate-400">Akumulasi performa trade Forex & Crypto</p>
            </div>
            <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#090d14] p-0.5 text-xs">
              <button
                onClick={() => setCurveMode("r")}
                className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-medium transition ${
                  curveMode === "r"
                    ? "bg-emerald-500/20 text-emerald-300"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                R-Multiple
              </button>
              <button
                onClick={() => setCurveMode("usd")}
                className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-medium transition ${
                  curveMode === "usd"
                    ? "bg-emerald-500/20 text-emerald-300"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                USD ($)
              </button>
            </div>
          </div>
          <EquityCurveChart entries={state.journal} mode={curveMode} height={225} />
        </div>

        {/* Fundamental Bias Quick Radar */}
        <div className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-4 sm:p-5 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">Radar Bias Fundamental</h2>
              <p className="text-xs text-slate-400">Peta arah makro Forex & Crypto</p>
            </div>
            <Link
              href="/fundamental"
              className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 hover:text-emerald-300"
            >
              Kelola <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="space-y-2">
            {state.fundamentals.slice(0, 6).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-800/80 bg-[#090d14] px-3 py-2"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-100">{item.asset}</span>
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[9px] uppercase text-slate-400">
                      {item.market}
                    </span>
                  </div>
                  <p className="truncate text-[11px] text-slate-400">{item.catalyst}</p>
                </div>
                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 font-mono text-[10px] font-semibold uppercase ${
                    item.bias === "bullish"
                      ? "bg-emerald-500/15 text-emerald-400"
                      : item.bias === "bearish"
                      ? "bg-rose-500/15 text-rose-400"
                      : "bg-amber-500/15 text-amber-300"
                  }`}
                >
                  {item.bias === "bullish" && <TrendingUp className="h-3 w-3" />}
                  {item.bias === "bearish" && <TrendingDown className="h-3 w-3" />}
                  {item.bias === "neutral" && <Minus className="h-3 w-3" />}
                  {item.bias}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom Grid: Pinned Playbooks, Recent Trades, Pinned Notes */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Pinned Playbooks */}
        <div className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-4 sm:p-5 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-emerald-400" />
              <h2 className="text-sm font-semibold text-slate-100">Playbook & SOP Terpin</h2>
            </div>
            <Link
              href="/playbook"
              className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 hover:text-emerald-300"
            >
              Semua <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-2.5">
            {pinnedArticles.map((art) => (
              <Link
                key={art.id}
                href={`/playbook?id=${encodeURIComponent(art.id)}`}
                className="block rounded-xl border border-slate-800/80 bg-[#090d14] p-3 transition hover:border-emerald-500/40"
              >
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] uppercase text-emerald-300">
                    {art.category}
                  </span>
                  <span className="font-mono text-[10px] text-slate-500">{art.timeframe}</span>
                </div>
                <p className="text-xs font-semibold text-slate-100">{art.title}</p>
                <p className="mt-1 line-clamp-2 text-[11px] text-slate-400">{art.summary}</p>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Trades */}
        <div className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-4 sm:p-5 lg:col-span-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-sky-400" />
              <h2 className="text-sm font-semibold text-slate-100">Trade Terbaru</h2>
            </div>
            <Link
              href="/journal"
              className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 hover:text-emerald-300"
            >
              Jurnal <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-2">
            {recentJournal.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">Belum ada catatan trade.</p>
            ) : (
              recentJournal.map((j) => (
                <div
                  key={j.id}
                  className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-[#090d14] px-3 py-2.5"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-100">{j.pair}</span>
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                          j.direction === "LONG"
                            ? "bg-emerald-500/15 text-emerald-400"
                            : "bg-rose-500/15 text-rose-400"
                        }`}
                      >
                        {j.direction}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {j.date} · {j.emotion}
                    </p>
                  </div>
                  <div className="text-right font-mono">
                    <p
                      className={`text-xs font-bold ${
                        j.rMultiple >= 0 ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {j.rMultiple >= 0 ? "+" : ""}
                      {j.rMultiple.toFixed(2)}R
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {j.pnlUsd >= 0 ? "+$" : "-$"}
                      {Math.abs(j.pnlUsd)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Pinned Personal Notes + Risk Rule Reminder */}
        <div className="space-y-4 lg:col-span-3">
          <div className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <NotebookPen className="h-4 w-4 text-amber-400" />
                <h2 className="text-sm font-semibold text-slate-100">Catatan Terpin</h2>
              </div>
              <Link
                href="/notes"
                className="text-xs font-medium text-emerald-400 hover:text-emerald-300"
              >
                Buka
              </Link>
            </div>
            <div className="space-y-2">
              {pinnedNotes.map((n) => (
                <Link
                  key={n.id}
                  href={`/notes?id=${encodeURIComponent(n.id)}`}
                  className="block rounded-xl border border-slate-800/80 bg-[#090d14] p-2.5 transition hover:border-amber-500/40"
                >
                  <div className="flex items-center gap-1.5 text-[10px] text-amber-400">
                    <Pin className="h-3 w-3" />
                    <span>{n.folder}</span>
                  </div>
                  <p className="mt-0.5 text-xs font-semibold text-slate-100">{n.title}</p>
                  <p className="mt-1 line-clamp-2 text-[11px] text-slate-400">{n.content}</p>
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-amber-500/25 bg-amber-500/5 p-4">
            <div className="flex items-center gap-2 text-amber-400">
              <ShieldAlert className="h-4 w-4" />
              <h3 className="text-xs font-bold uppercase tracking-wider">Rem Darurat Risiko</h3>
            </div>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
              <li>• Max Risk/Trade: <span className="font-mono text-amber-300">1%</span> (Setup A+)</li>
              <li>• Max Daily Loss: <span className="font-mono text-rose-400">2%</span> → Tutup chart</li>
              <li>• Wajib cek kalender news sebelum sesi NY</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
