"use client";

import React, { useMemo, useState } from "react";
import { ShieldAlert, CheckCircle2, TrendingUp, AlertTriangle, Flame } from "lucide-react";
import { useTradeVault } from "@/context/TradeVaultContext";

const RECOVERY_TABLE = [
  { dd: 5, need: 5.3, level: "Aman" },
  { dd: 10, need: 11.1, level: "Wajar" },
  { dd: 20, need: 25.0, level: "Waspada" },
  { dd: 30, need: 42.9, level: "Berat" },
  { dd: 50, need: 100.0, level: "Kritis" },
  { dd: 75, need: 300.0, level: "Hampir MC" },
];

export function RiskGuardSimulator() {
  const { state } = useTradeVault();

  // Circuit Breaker / Prop Firm Guard
  const [accountSize, setAccountSize] = useState(
    state.settings.forexBalance + state.settings.cryptoBalance
  );
  const [maxDailyLossPct, setMaxDailyLossPct] = useState(2);
  const [maxTotalDdPct, setMaxTotalDdPct] = useState(6);

  // Expectancy & Compounding Simulator
  const [winrate, setWinrate] = useState(50);
  const [avgRR, setAvgRR] = useState(2.5);
  const [riskPct, setRiskPct] = useState(1);
  const [tradesPerMonth, setTradesPerMonth] = useState(15);

  // Live Circuit Breaker Calculation synced with today's Journal entries
  const guardStats = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    const todayEntries = state.journal.filter((j) => j.date === today);
    const todayPnl = todayEntries.reduce((a, b) => a + b.pnlUsd, 0);
    const totalPnl = state.journal.reduce((a, b) => a + b.pnlUsd, 0);

    const dailyLimitUsd = (accountSize * maxDailyLossPct) / 100;
    const totalLimitUsd = (accountSize * maxTotalDdPct) / 100;
    const dailyLossUsed = todayPnl < 0 ? Math.abs(todayPnl) : 0;
    const dailyUsedPct = dailyLimitUsd > 0 ? Math.min(100, (dailyLossUsed / dailyLimitUsd) * 100) : 0;
    const dailyRemainingUsd = Math.max(0, dailyLimitUsd - dailyLossUsed);

    const totalLossUsed = totalPnl < 0 ? Math.abs(totalPnl) : 0;
    const totalUsedPct = totalLimitUsd > 0 ? Math.min(100, (totalLossUsed / totalLimitUsd) * 100) : 0;

    let status: "SAFE" | "CAUTION" | "LOCKED" = "SAFE";
    if (dailyLossUsed >= dailyLimitUsd || totalLossUsed >= totalLimitUsd) {
      status = "LOCKED";
    } else if (dailyUsedPct >= 50 || totalUsedPct >= 60) {
      status = "CAUTION";
    }

    return {
      today,
      todayCount: todayEntries.length,
      todayPnl,
      dailyLimitUsd,
      totalLimitUsd,
      dailyLossUsed,
      dailyUsedPct,
      dailyRemainingUsd,
      totalLossUsed,
      totalUsedPct,
      status,
    };
  }, [state.journal, accountSize, maxDailyLossPct, maxTotalDdPct]);

  // Expectancy & 12-Month Compounding Projection
  const sim = useMemo(() => {
    const w = winrate / 100;
    const l = 1 - w;
    const expectancyR = w * avgRR - l * 1;
    const monthlyR = expectancyR * tradesPerMonth;
    const monthlyReturnPct = monthlyR * riskPct;

    const months: { month: number; balance: number }[] = [];
    let bal = accountSize;
    for (let m = 1; m <= 12; m++) {
      // Cap negative balance at 0 and extreme compounding sanity
      bal = Math.max(0, bal * (1 + monthlyReturnPct / 100));
      months.push({ month: m, balance: bal });
    }

    const after5Loss = accountSize * Math.pow(1 - riskPct / 100, 5);
    const after10Loss = accountSize * Math.pow(1 - riskPct / 100, 10);
    const maxBal = Math.max(accountSize, ...months.map((m) => m.balance));

    return {
      expectancyR,
      monthlyR,
      monthlyReturnPct,
      months,
      m3: months[2]?.balance ?? accountSize,
      m6: months[5]?.balance ?? accountSize,
      m12: months[11]?.balance ?? accountSize,
      after5Loss,
      after10Loss,
      maxBal,
    };
  }, [accountSize, winrate, avgRR, riskPct, tradesPerMonth]);

  return (
    <div className="space-y-5">
      {/* 1. DAILY LOSS CIRCUIT BREAKER / PROP FIRM GUARD */}
      <div className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-5">
        <div className="mb-4 flex flex-col justify-between gap-3 border-b border-slate-800 pb-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-sm font-bold text-slate-100">
              Daily Loss Circuit Breaker &amp; Prop Firm Guard
            </h2>
            <p className="text-xs text-slate-400">
              Otomatis membaca catatan Jurnal hari ini ({guardStats.today}) untuk mencegah revenge
              trading &amp; pelanggaran batas drawdown.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 text-xs">
            <button
              onClick={() => {
                setMaxDailyLossPct(2);
                setMaxTotalDdPct(6);
              }}
              className="rounded-lg border border-slate-800 bg-[#090d14] px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:border-emerald-500/40"
            >
              Akun Pribadi (2% / 6%)
            </button>
            <button
              onClick={() => {
                setMaxDailyLossPct(5);
                setMaxTotalDdPct(10);
              }}
              className="rounded-lg border border-slate-800 bg-[#090d14] px-2.5 py-1 text-[11px] font-medium text-amber-300 hover:border-amber-500/40"
            >
              Prop Firm (5% / 10%)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-5">
            <div>
              <label className="mb-1 block text-xs text-slate-400">Modal Acuan ($)</label>
              <input
                type="number"
                value={accountSize}
                onChange={(e) => setAccountSize(Math.max(100, Number(e.target.value)))}
                className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-3 py-2 font-mono text-sm text-slate-100 outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Max Daily Loss (%)</label>
              <input
                type="number"
                step="0.5"
                value={maxDailyLossPct}
                onChange={(e) => setMaxDailyLossPct(Math.max(0.5, Number(e.target.value)))}
                className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-3 py-2 font-mono text-sm text-rose-300 outline-none focus:border-rose-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Max Total DD (%)</label>
              <input
                type="number"
                step="0.5"
                value={maxTotalDdPct}
                onChange={(e) => setMaxTotalDdPct(Math.max(1, Number(e.target.value)))}
                className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-3 py-2 font-mono text-sm text-amber-300 outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div className="space-y-3 lg:col-span-7">
            <div
              className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 ${
                guardStats.status === "SAFE"
                  ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-300"
                  : guardStats.status === "CAUTION"
                  ? "border-amber-500/40 bg-amber-500/10 text-amber-300"
                  : "border-rose-500/50 bg-rose-500/15 text-rose-300"
              }`}
            >
              <div className="flex items-center gap-2.5">
                {guardStats.status === "SAFE" ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                ) : (
                  <ShieldAlert className="h-5 w-5 shrink-0" />
                )}
                <div>
                  <p className="font-mono text-xs font-bold">
                    {guardStats.status === "SAFE"
                      ? "STATUS: AMAN UNTUK TRADING"
                      : guardStats.status === "CAUTION"
                      ? "STATUS: WASPADA — TURUNKAN RISK JADI 0.5%"
                      : "STATUS: STOP TRADING — BATAS DRAWDOWN TERCAPAI!"}
                  </p>
                  <p className="text-[11px] opacity-90">
                    Trade hari ini: {guardStats.todayCount}x (PnL{" "}
                    {guardStats.todayPnl >= 0 ? "+$" : "-$"}
                    {Math.abs(guardStats.todayPnl)}) · Sisa kuota SL hari ini:{" "}
                    <span className="font-mono font-bold">
                      ${guardStats.dailyRemainingUsd.toFixed(0)}
                    </span>{" "}
                    dari ${guardStats.dailyLimitUsd.toFixed(0)}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-slate-800 bg-[#090d14] p-3">
                <div className="mb-1 flex justify-between font-mono text-[11px]">
                  <span className="text-slate-400">Daily Loss Terpakai</span>
                  <span className="text-rose-400">
                    ${guardStats.dailyLossUsed.toFixed(0)} / ${guardStats.dailyLimitUsd.toFixed(0)}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                  <div
                    style={{ width: `${guardStats.dailyUsedPct}%` }}
                    className={`h-full ${
                      guardStats.dailyUsedPct >= 80 ? "bg-rose-500" : "bg-amber-400"
                    }`}
                  />
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#090d14] p-3">
                <div className="mb-1 flex justify-between font-mono text-[11px]">
                  <span className="text-slate-400">Total DD Terpakai</span>
                  <span className="text-amber-400">
                    ${guardStats.totalLossUsed.toFixed(0)} / ${guardStats.totalLimitUsd.toFixed(0)}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                  <div
                    style={{ width: `${guardStats.totalUsedPct}%` }}
                    className="h-full bg-amber-400"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. EXPECTANCY & COMPOUNDING SIMULATOR + DRAWDOWN RECOVERY TABLE */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Expectancy Simulator */}
        <div className="space-y-4 rounded-2xl border border-slate-800/90 bg-[#0e131c] p-5 lg:col-span-8">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-emerald-400" />
              <h2 className="text-sm font-bold text-slate-100">
                Simulator Expectancy &amp; Proyeksi Compounding 12 Bulan
              </h2>
            </div>
            <span
              className={`rounded-lg px-2.5 py-1 font-mono text-xs font-bold ${
                sim.expectancyR > 0
                  ? "bg-emerald-500/15 text-emerald-400"
                  : "bg-rose-500/15 text-rose-400"
              }`}
            >
              Expectancy: {sim.expectancyR >= 0 ? "+" : ""}
              {sim.expectancyR.toFixed(2)}R / trade
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="text-slate-400">Winrate</span>
                <span className="font-mono font-bold text-emerald-400">{winrate}%</span>
              </div>
              <input
                type="range"
                min={25}
                max={75}
                value={winrate}
                onChange={(e) => setWinrate(Number(e.target.value))}
                className="w-full accent-emerald-500"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="text-slate-400">Rata-rata R:R</span>
                <span className="font-mono font-bold text-sky-400">1:{avgRR.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={1}
                max={4}
                step={0.1}
                value={avgRR}
                onChange={(e) => setAvgRR(Number(e.target.value))}
                className="w-full accent-sky-400"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="text-slate-400">Risk/Trade</span>
                <span className="font-mono font-bold text-amber-400">{riskPct}%</span>
              </div>
              <input
                type="range"
                min={0.25}
                max={3}
                step={0.25}
                value={riskPct}
                onChange={(e) => setRiskPct(Number(e.target.value))}
                className="w-full accent-amber-400"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="text-slate-400">Trade/Bulan</span>
                <span className="font-mono font-bold text-slate-200">{tradesPerMonth}x</span>
              </div>
              <input
                type="range"
                min={4}
                max={40}
                value={tradesPerMonth}
                onChange={(e) => setTradesPerMonth(Number(e.target.value))}
                className="w-full accent-emerald-500"
              />
            </div>
          </div>

          {/* Projection Summary Cards */}
          <div className="grid grid-cols-2 gap-3 font-mono sm:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-[#090d14] p-3">
              <p className="font-sans text-[10px] text-slate-400">Est. Return / Bulan</p>
              <p
                className={`mt-1 text-base font-bold ${
                  sim.monthlyReturnPct >= 0 ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {sim.monthlyReturnPct >= 0 ? "+" : ""}
                {sim.monthlyReturnPct.toFixed(1)}%
              </p>
              <p className="text-[10px] text-slate-500">
                {sim.monthlyR >= 0 ? "+" : ""}
                {sim.monthlyR.toFixed(1)}R/bln
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#090d14] p-3">
              <p className="font-sans text-[10px] text-slate-400">Bulan ke-3</p>
              <p className="mt-1 text-base font-bold text-slate-100">
                ${Math.round(sim.m3).toLocaleString("en-US")}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#090d14] p-3">
              <p className="font-sans text-[10px] text-slate-400">Bulan ke-6</p>
              <p className="mt-1 text-base font-bold text-emerald-300">
                ${Math.round(sim.m6).toLocaleString("en-US")}
              </p>
            </div>
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
              <p className="font-sans text-[10px] text-emerald-200">Bulan ke-12</p>
              <p className="mt-1 text-base font-bold text-emerald-400">
                ${Math.round(sim.m12).toLocaleString("en-US")}
              </p>
            </div>
          </div>

          {/* 12-Month Visual Compounding Bars */}
          <div className="rounded-xl border border-slate-800/80 bg-[#090d14] p-4">
            <div className="flex h-36 items-end gap-1.5 sm:gap-2">
              {sim.months.map((m) => {
                const hPct = sim.maxBal > 0 ? Math.max(6, (m.balance / sim.maxBal) * 100) : 6;
                return (
                  <div key={m.month} className="flex flex-1 flex-col items-center gap-1">
                    <div className="flex h-28 w-full items-end">
                      <div
                        style={{ height: `${hPct}%` }}
                        title={`Bulan ${m.month}: $${Math.round(m.balance).toLocaleString("en-US")}`}
                        className={`w-full rounded-t-md transition-all ${
                          m.balance >= accountSize
                            ? "bg-gradient-to-t from-emerald-600/70 to-emerald-400"
                            : "bg-rose-500/70"
                        }`}
                      />
                    </div>
                    <span className="font-mono text-[9px] text-slate-500">B{m.month}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Losing Streak Survival Check */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#090d14] px-4 py-2.5 text-xs">
            <span className="flex items-center gap-1.5 text-slate-300">
              <Flame className="h-3.5 w-3.5 text-amber-400" />
              Ketahanan Losing Streak (Risk {riskPct}%):
            </span>
            <span className="font-mono text-slate-200">
              5x SL beruntun → sisa{" "}
              <span className="font-bold text-amber-300">
                ${Math.round(sim.after5Loss).toLocaleString("en-US")}
              </span>{" "}
              · 10x SL beruntun → sisa{" "}
              <span className="font-bold text-rose-400">
                ${Math.round(sim.after10Loss).toLocaleString("en-US")}
              </span>
            </span>
          </div>
        </div>

        {/* Drawdown Recovery Math Table */}
        <div className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-5 lg:col-span-4">
          <div className="mb-3 flex items-center gap-2 border-b border-slate-800 pb-3">
            <AlertTriangle className="h-4 w-4 text-rose-400" />
            <div>
              <h3 className="text-sm font-bold text-slate-100">Matematika Recovery Drawdown</h3>
              <p className="text-[11px] text-slate-400">
                Kenapa menjaga kerugian kecil itu wajib hukumnya
              </p>
            </div>
          </div>

          <div className="space-y-2">
            {RECOVERY_TABLE.map((row) => (
              <div
                key={row.dd}
                className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-[#090d14] px-3 py-2 font-mono text-xs"
              >
                <span className="font-bold text-rose-400">Rugi -{row.dd}%</span>
                <span className="text-slate-500">→ butuh</span>
                <span
                  className={`font-bold ${
                    row.need >= 100
                      ? "text-rose-400"
                      : row.need >= 25
                      ? "text-amber-300"
                      : "text-emerald-400"
                  }`}
                >
                  +{row.need.toFixed(1)}%
                </span>
              </div>
            ))}
          </div>

          <p className="mt-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-[11px] leading-relaxed text-amber-200">
            Jika akun turun <strong>-50%</strong> akibat over-lot / balas dendam, kamu butuh{" "}
            <strong>+100%</strong> hanya untuk sekadar balik modal. Menjaga batas{" "}
            <strong>Max Daily Loss 2%</strong> membuat akun selalu mudah pulih!
          </p>
        </div>
      </div>
    </div>
  );
}
