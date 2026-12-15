"use client";

import React, { useEffect, useState } from "react";
import { Clock, Flame, Radio } from "lucide-react";

interface SessionBar {
  name: string;
  sub: string;
  ranges: [number, number][]; // [startHourWib, endHourWib] within 0..24
  color: string;
  activeBg: string;
  killzoneRanges?: [number, number][];
}

const SESSIONS: SessionBar[] = [
  {
    name: "Sydney",
    sub: "04:00 – 13:00 WIB",
    ranges: [[4, 13]],
    color: "bg-slate-600/70",
    activeBg: "text-slate-300",
  },
  {
    name: "Tokyo / Asia",
    sub: "06:00 – 15:00 WIB",
    ranges: [[6, 15]],
    color: "bg-sky-500/50",
    activeBg: "text-sky-300",
  },
  {
    name: "London",
    sub: "14:00 – 23:00 WIB",
    ranges: [[14, 23]],
    killzoneRanges: [[14, 17]],
    color: "bg-emerald-500/50",
    activeBg: "text-emerald-300",
  },
  {
    name: "New York",
    sub: "19:00 – 04:00 WIB",
    ranges: [
      [19, 24],
      [0, 4],
    ],
    killzoneRanges: [[19, 23]],
    color: "bg-amber-500/50",
    activeBg: "text-amber-300",
  },
];

function isHourInRanges(hourFloat: number, ranges: [number, number][]) {
  return ranges.some(([start, end]) => hourFloat >= start && hourFloat < end);
}

function formatCountdown(minsTotal: number) {
  const safe = Math.max(0, Math.round(minsTotal));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  return `${String(h).padStart(2, "0")}j ${String(m).padStart(2, "0")}m`;
}

function computeStatus(now: Date) {
  const utcH = now.getUTCHours();
  const utcM = now.getUTCMinutes();
  const utcS = now.getUTCSeconds();
  const wibH = (utcH + 7) % 24;
  const wibFloat = wibH + utcM / 60;
  const wibTotalMins = wibH * 60 + utcM;

  // Approximate WIB day for weekend check (Forex closes Sat ~04:00 WIB, opens Mon ~04:00 WIB)
  const wibDate = new Date(now.getTime() + 7 * 3600000);
  const wibDay = wibDate.getUTCDay(); // 0 Sun, 6 Sat
  const isForexClosed =
    (wibDay === 6 && wibH >= 4) || wibDay === 0 || (wibDay === 1 && wibH < 4);

  const timeStr = `${String(wibH).padStart(2, "0")}:${String(utcM).padStart(
    2,
    "0"
  )}:${String(utcS).padStart(2, "0")} WIB`;

  if (isForexClosed) {
    return {
      timeStr,
      wibFloat,
      isForexClosed: true,
      badge: "WEEKEND · CRYPTO 24/7",
      headline: "Pasar Forex Tutup — Fokus Crypto & Evaluasi Jurnal",
      countdownLabel: "Crypto Daily Close (07:00 WIB)",
      countdown: formatCountdown((7 * 60 - wibTotalMins + 1440) % 1440),
      isHot: false,
    };
  }

  // Active Forex weekday
  if (wibFloat >= 19 && wibFloat < 23) {
    return {
      timeStr,
      wibFloat,
      isForexClosed: false,
      badge: "OVERLAP LONDON–NY (PUNCAK)",
      headline: "Volatilitas Tertinggi XAUUSD & Major Pairs!",
      countdownLabel: "Sisa waktu Overlap",
      countdown: formatCountdown(23 * 60 - wibTotalMins),
      isHot: true,
    };
  }
  if (wibFloat >= 14 && wibFloat < 17) {
    return {
      timeStr,
      wibFloat,
      isForexClosed: false,
      badge: "LONDON KILLZONE AKTIF",
      headline: "Waspada Judas Swing / Sweep Asia High–Low!",
      countdownLabel: "Menuju Overlap NY (19:00)",
      countdown: formatCountdown(19 * 60 - wibTotalMins),
      isHot: true,
    };
  }
  if (wibFloat >= 17 && wibFloat < 19) {
    return {
      timeStr,
      wibFloat,
      isForexClosed: false,
      badge: "LONDON MID-SESSION",
      headline: "Siapkan pemetaan untuk pembukaan New York",
      countdownLabel: "Menuju NY Open (19:00)",
      countdown: formatCountdown(19 * 60 - wibTotalMins),
      isHot: false,
    };
  }
  if (wibFloat >= 6 && wibFloat < 14) {
    return {
      timeStr,
      wibFloat,
      isForexClosed: false,
      badge: "SESI ASIA (MAPPING)",
      headline: "Tandai Asia High & Asia Low — hindari overtrade",
      countdownLabel: "Menuju London Open (14:00)",
      countdown: formatCountdown(14 * 60 - wibTotalMins),
      isHot: false,
    };
  }
  return {
    timeStr,
    wibFloat,
    isForexClosed: false,
    badge: "LATE NY / TRANSISI",
    headline: "Likuiditas menipis — waspada spread melebar",
    countdownLabel: "Menuju Asia Open (06:00)",
    countdown: formatCountdown((6 * 60 - wibTotalMins + 1440) % 1440),
    isHot: false,
  };
}

export function SessionTimelineWidget() {
  const [status, setStatus] = useState<ReturnType<typeof computeStatus> | null>(null);

  useEffect(() => {
    setStatus(computeStatus(new Date()));
    const id = setInterval(() => setStatus(computeStatus(new Date())), 1000);
    return () => clearInterval(id);
  }, []);

  if (!status) {
    return (
      <div className="h-44 animate-pulse rounded-2xl border border-slate-800/90 bg-[#0e131c]" />
    );
  }

  const needlePct = (status.wibFloat / 24) * 100;

  return (
    <section className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-4 sm:p-5">
      {/* Top Status & Countdown */}
      <div className="mb-4 flex flex-col justify-between gap-3 border-b border-slate-800/80 pb-3.5 md:flex-row md:items-center">
        <div>
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                status.isHot
                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                  : "border-amber-500/30 bg-amber-500/10 text-amber-300"
              }`}
            >
              {status.isHot ? (
                <Flame className="h-3 w-3 animate-pulse" />
              ) : (
                <Radio className="h-3 w-3" />
              )}
              {status.badge}
            </span>
            <span className="font-mono text-xs font-bold text-slate-200">{status.timeStr}</span>
          </div>
          <p className="text-xs text-slate-400">{status.headline}</p>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-[#090d14] px-3.5 py-2">
          <Clock className="h-4 w-4 text-emerald-400" />
          <div>
            <p className="text-[10px] text-slate-400">{status.countdownLabel}</p>
            <p className="font-mono text-sm font-bold tabular-nums text-emerald-400">
              {status.countdown}
            </p>
          </div>
        </div>
      </div>

      {/* 24-Hour Visual Session Bars */}
      <div className="relative space-y-2">
        {/* Hour Ticks Header */}
        <div className="flex justify-between pl-24 font-mono text-[9px] text-slate-500 sm:pl-32">
          <span>00:00</span>
          <span>06:00</span>
          <span>12:00</span>
          <span>14:00</span>
          <span>19:00</span>
          <span>24:00</span>
        </div>

        <div className="relative space-y-2">
          {SESSIONS.map((s) => {
            const isOpen = !status.isForexClosed && isHourInRanges(status.wibFloat, s.ranges);
            return (
              <div key={s.name} className="flex items-center gap-2.5">
                <div className="w-24 shrink-0 sm:w-32">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isOpen ? "bg-emerald-400" : "bg-slate-700"
                      }`}
                    />
                    <span
                      className={`text-xs font-semibold ${
                        isOpen ? s.activeBg : "text-slate-400"
                      }`}
                    >
                      {s.name}
                    </span>
                  </div>
                  <p className="font-mono text-[9px] text-slate-500">{s.sub}</p>
                </div>

                {/* 24h Track */}
                <div className="relative h-5 flex-1 overflow-hidden rounded-lg border border-slate-800/80 bg-[#090d14]">
                  {s.ranges.map(([start, end], i) => (
                    <div
                      key={i}
                      style={{
                        left: `${(start / 24) * 100}%`,
                        width: `${((end - start) / 24) * 100}%`,
                      }}
                      className={`absolute inset-y-0 ${s.color} ${
                        isOpen ? "opacity-95" : "opacity-40"
                      }`}
                    />
                  ))}
                  {s.killzoneRanges?.map(([start, end], i) => (
                    <div
                      key={`kz-${i}`}
                      style={{
                        left: `${(start / 24) * 100}%`,
                        width: `${((end - start) / 24) * 100}%`,
                      }}
                      title="Killzone / High-Liquidity Window"
                      className="absolute inset-y-0 border-x border-emerald-300/60 bg-emerald-400/35"
                    />
                  ))}

                  {/* Current Time Needle */}
                  <div
                    style={{ left: `${needlePct}%` }}
                    className="absolute inset-y-0 z-10 w-0.5 bg-rose-400 shadow-[0_0_8px_rgba(244,63,94,0.9)]"
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[10px] text-slate-500">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-sm bg-emerald-400/60 ring-1 ring-emerald-300/60" />
              Killzone / Overlap (14–17 & 19–23 WIB)
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-0.5 bg-rose-400" />
              Waktu WIB Sekarang
            </span>
          </div>
          <span className="font-mono text-violet-300">Crypto 24/7 · Daily Close 07:00 WIB</span>
        </div>
      </div>
    </section>
  );
}
