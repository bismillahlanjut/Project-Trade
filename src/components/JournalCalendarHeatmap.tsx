"use client";

import React, { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, CalendarDays, X } from "lucide-react";
import { JournalEntry } from "@/types/trading";

interface JournalCalendarHeatmapProps {
  entries: JournalEntry[];
  selectedDate: string | null;
  onSelectDate: (date: string | null) => void;
}

const WEEKDAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const MONTHS_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export function JournalCalendarHeatmap({
  entries,
  selectedDate,
  onSelectDate,
}: JournalCalendarHeatmapProps) {
  const initialYM = useMemo(() => {
    if (entries.length > 0) {
      const latest = [...entries].sort((a, b) => b.date.localeCompare(a.date))[0].date;
      const [y, m] = latest.split("-").map(Number);
      if (y && m) return { year: y, month: m - 1 };
    }
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  }, [entries]);

  const [year, setYear] = useState(initialYM.year);
  const [month, setMonth] = useState(initialYM.month);

  const dayMap = useMemo(() => {
    const map = new Map<string, { count: number; netR: number; netUsd: number }>();
    for (const e of entries) {
      const cur = map.get(e.date) ?? { count: 0, netR: 0, netUsd: 0 };
      cur.count += 1;
      cur.netR += e.rMultiple;
      cur.netUsd += e.pnlUsd;
      map.set(e.date, cur);
    }
    return map;
  }, [entries]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay(); // 0=Sun..6=Sat
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: ({ day: number; dateStr: string } | null)[] = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const mm = String(month + 1).padStart(2, "0");
      const dd = String(d).padStart(2, "0");
      cells.push({ day: d, dateStr: `${year}-${mm}-${dd}` });
    }
    return cells;
  }, [year, month]);

  const monthStats = useMemo(() => {
    const prefix = `${year}-${String(month + 1).padStart(2, "0")}`;
    const inMonth = entries.filter((e) => e.date.startsWith(prefix));
    const netR = inMonth.reduce((a, b) => a + b.rMultiple, 0);
    const netUsd = inMonth.reduce((a, b) => a + b.pnlUsd, 0);
    const wins = inMonth.filter((e) => e.result === "WIN").length;
    return { count: inMonth.length, netR, netUsd, wins };
  }, [entries, year, month]);

  // Day-of-week analytics across all filtered entries
  const weekdayStats = useMemo(() => {
    const buckets = WEEKDAYS.map((name) => ({ name, count: 0, netR: 0 }));
    for (const e of entries) {
      const [y, m, d] = e.date.split("-").map(Number);
      if (!y || !m || !d) continue;
      const dow = new Date(y, m - 1, d).getDay();
      buckets[dow].count += 1;
      buckets[dow].netR += e.rMultiple;
    }
    return buckets;
  }, [entries]);

  const prevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-emerald-400" />
          <div>
            <h2 className="text-sm font-bold text-slate-100">
              Kalender Performa P&amp;L ({MONTHS_ID[month]} {year})
            </h2>
            <p className="font-mono text-[11px] text-slate-400">
              Bulan ini: {monthStats.count} trade ·{" "}
              <span className={monthStats.netR >= 0 ? "text-emerald-400" : "text-rose-400"}>
                {monthStats.netR >= 0 ? "+" : ""}
                {monthStats.netR.toFixed(2)}R
              </span>{" "}
              ({monthStats.netUsd >= 0 ? "+$" : "-$"}
              {Math.abs(monthStats.netUsd)})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {selectedDate && (
            <button
              onClick={() => onSelectDate(null)}
              className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-amber-300"
            >
              Filter: {selectedDate} <X className="h-3 w-3" />
            </button>
          )}
          <button
            onClick={prevMonth}
            className="rounded-lg border border-slate-800 bg-[#090d14] p-1.5 text-slate-400 hover:text-slate-100"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={nextMonth}
            className="rounded-lg border border-slate-800 bg-[#090d14] p-1.5 text-slate-400 hover:text-slate-100"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Weekday Header */}
      <div className="mb-1.5 grid grid-cols-7 gap-1.5 text-center font-mono text-[10px] font-semibold text-slate-500">
        {WEEKDAYS.map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>

      {/* Calendar Cells */}
      <div className="grid grid-cols-7 gap-1.5">
        {calendarCells.map((cell, idx) => {
          if (!cell) {
            return <div key={`empty-${idx}`} className="h-14 rounded-xl bg-transparent sm:h-16" />;
          }
          const data = dayMap.get(cell.dateStr);
          const isSelected = selectedDate === cell.dateStr;
          const isWin = data && data.netR > 0;
          const isLoss = data && data.netR < 0;

          return (
            <button
              key={cell.dateStr}
              onClick={() => onSelectDate(isSelected ? null : cell.dateStr)}
              className={`flex h-14 flex-col justify-between rounded-xl border p-1.5 text-left transition sm:h-16 sm:p-2 ${
                isSelected
                  ? "border-amber-400 ring-1 ring-amber-400/60"
                  : isWin
                  ? "border-emerald-500/35 bg-emerald-500/12 hover:border-emerald-400/60"
                  : isLoss
                  ? "border-rose-500/35 bg-rose-500/12 hover:border-rose-400/60"
                  : "border-slate-800/70 bg-[#090d14] hover:border-slate-700"
              }`}
            >
              <span className="font-mono text-[10px] text-slate-400">{cell.day}</span>
              {data ? (
                <div className="font-mono leading-tight">
                  <p
                    className={`text-[11px] font-bold sm:text-xs ${
                      isWin ? "text-emerald-400" : isLoss ? "text-rose-400" : "text-slate-300"
                    }`}
                  >
                    {data.netR >= 0 ? "+" : ""}
                    {data.netR.toFixed(1)}R
                  </p>
                  <p className="hidden text-[9px] text-slate-400 sm:block">
                    {data.count}x · {data.netUsd >= 0 ? "+$" : "-$"}
                    {Math.abs(data.netUsd)}
                  </p>
                </div>
              ) : (
                <span className="text-[9px] text-slate-700">—</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Day-of-Week Performance Strip */}
      <div className="mt-4 border-t border-slate-800/80 pt-3">
        <p className="mb-2 text-[11px] font-semibold text-slate-400">
          Performa Berdasarkan Hari (Temukan Hari Terkuat &amp; Terlemahmu):
        </p>
        <div className="grid grid-cols-7 gap-1.5 font-mono text-center">
          {weekdayStats.map((w) => (
            <div
              key={w.name}
              className="rounded-lg border border-slate-800/80 bg-[#090d14] px-1 py-1.5"
            >
              <p className="text-[10px] text-slate-500">{w.name}</p>
              <p
                className={`mt-0.5 text-[11px] font-bold ${
                  w.count === 0
                    ? "text-slate-600"
                    : w.netR >= 0
                    ? "text-emerald-400"
                    : "text-rose-400"
                }`}
              >
                {w.count === 0 ? "0" : `${w.netR >= 0 ? "+" : ""}${w.netR.toFixed(1)}R`}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
