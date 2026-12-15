"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  BookOpen,
  CandlestickChart,
  Globe2,
  NotebookPen,
  History,
  Calculator,
  X,
  ArrowRight,
} from "lucide-react";
import { useTradeVault } from "@/context/TradeVaultContext";
import { PRO_PATTERNS } from "@/data/proPatterns";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

interface SearchResult {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  href: string;
  kind: "article" | "pattern" | "fundamental" | "journal" | "note" | "tool";
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const { state } = useTradeVault();
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIdx(0);
    }
  }, [open]);

  const allItems = useMemo<SearchResult[]>(() => {
    const tools: SearchResult[] = [
      {
        id: "tool-charts",
        title: "Live Chart Real-Time (XAUUSD & BTCUSD)",
        subtitle: "Chart TradingView real-time split-screen & watchlist Forex + Crypto",
        badge: "LIVE",
        href: "/charts",
        kind: "pattern",
      },
      {
        id: "tool-calc",
        title: "Kalkulator Lot Forex & Position Size Crypto",
        subtitle: "Hitung lot, margin, leverage, dan R:R sebelum entry",
        badge: "Tools",
        href: "/tools",
        kind: "tool",
      },
      {
        id: "tool-check",
        title: "Pre-Trade Checklist & Setup Grader (A+ / B / Skip)",
        subtitle: "Validasi konfluensi sebelum klik Buy/Sell",
        badge: "Checklist",
        href: "/tools?tab=checklist",
        kind: "tool",
      },
      {
        id: "tool-guard",
        title: "Drawdown Guard (Circuit Breaker) & Simulator Expectancy",
        subtitle: "Batas Daily Loss / Prop Firm, compounding 12 bulan & tabel recovery drawdown",
        badge: "Risk Guard",
        href: "/tools?tab=guard",
        kind: "tool",
      },
      {
        id: "tool-calendar",
        title: "Kalender Ekonomi Real-Time (WIB) & Correlation Guard",
        subtitle: "Jadwal news High-Impact USD/EUR/GBP/JPY, Forex Heatmap & anti double-risk",
        badge: "News",
        href: "/fundamental",
        kind: "fundamental",
      },
      {
        id: "tool-cheatsheet",
        title: "Cheatsheet Chart Real vs Teori & Checklist Skenario Sesi (WIB)",
        subtitle: "Panduan baca chart asli, jebakan lapangan, dan checklist sesi Asia/London/NY/Crypto",
        badge: "Cheatsheet",
        href: "/patterns?mode=cheatsheet",
        kind: "pattern",
      },
      {
        id: "tool-drill",
        title: "Mode Latihan Pola Candle (Quiz / Flashcard)",
        subtitle: "Uji mata membaca arah breakout sebelum reveal chart",
        badge: "Latihan",
        href: "/patterns?mode=drill",
        kind: "pattern",
      },
    ];

    const articles: SearchResult[] = state.articles.map((a) => ({
      id: a.id,
      title: a.title,
      subtitle: `${a.timeframe} · ${a.tags.join(", ")}`,
      badge: a.category.toUpperCase(),
      href: `/playbook?id=${encodeURIComponent(a.id)}`,
      kind: "article",
    }));

    const patterns: SearchResult[] = PRO_PATTERNS.map((p) => ({
      id: p.id,
      title: p.name,
      subtitle: `${p.timeframeHint} · ${p.role} · Sinyal ${p.signal.toUpperCase()}`,
      badge: "Pola Pro",
      href: `/patterns?id=${encodeURIComponent(p.id)}`,
      kind: "pattern",
    }));

    const fundamentals: SearchResult[] = state.fundamentals.map((f) => ({
      id: f.id,
      title: `${f.asset} — ${f.catalyst}`,
      subtitle: f.summary.slice(0, 70),
      badge: `Bias ${f.bias.toUpperCase()}`,
      href: "/fundamental",
      kind: "fundamental",
    }));

    const notes: SearchResult[] = state.notes.map((n) => ({
      id: n.id,
      title: n.title,
      subtitle: `${n.folder} · ${n.tags.join(", ")}`,
      badge: "Catatan",
      href: `/notes?id=${encodeURIComponent(n.id)}`,
      kind: "note",
    }));

    const journal: SearchResult[] = state.journal.map((j) => ({
      id: j.id,
      title: `${j.pair} ${j.direction} (${j.rMultiple >= 0 ? "+" : ""}${j.rMultiple}R)`,
      subtitle: `${j.date} · ${j.strategy} · ${j.emotion}`,
      badge: j.result,
      href: "/journal",
      kind: "journal",
    }));

    return [...tools, ...articles, ...patterns, ...fundamentals, ...notes, ...journal];
  }, [state]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 10);
    return allItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.badge.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [allItems, query]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIdx((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIdx((prev) =>
          filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === "Enter" && filtered[activeIdx]) {
        e.preventDefault();
        router.push(filtered[activeIdx].href);
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, filtered, activeIdx, router, onClose]);

  if (!open) return null;

  const renderIcon = (kind: SearchResult["kind"]) => {
    switch (kind) {
      case "article":
        return <BookOpen className="h-4 w-4 text-emerald-400" />;
      case "pattern":
        return <CandlestickChart className="h-4 w-4 text-amber-400" />;
      case "fundamental":
        return <Globe2 className="h-4 w-4 text-sky-400" />;
      case "journal":
        return <History className="h-4 w-4 text-violet-400" />;
      case "note":
        return <NotebookPen className="h-4 w-4 text-slate-300" />;
      default:
        return <Calculator className="h-4 w-4 text-emerald-300" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-16 backdrop-blur-sm sm:pt-24"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-800 bg-[#0e131c] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-800 px-4 py-3">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari materi, pola candle, strategi, pair, fundamental, catatan..."
            className="w-full bg-transparent text-sm text-slate-100 placeholder-slate-500 outline-none"
          />
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              Tidak ditemukan hasil untuk &ldquo;{query}&rdquo;.
            </div>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={`${item.kind}-${item.id}`}
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() => {
                  router.push(item.href);
                  onClose();
                }}
                className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                  idx === activeIdx
                    ? "bg-slate-800/90 text-slate-100"
                    : "text-slate-300 hover:bg-slate-800/50"
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-[#090d14]">
                    {renderIcon(item.kind)}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-100">{item.title}</p>
                    <p className="truncate text-xs text-slate-400">{item.subtitle}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="rounded-md border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                    {item.badge}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
                </div>
              </button>
            ))
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-800 bg-[#090d14] px-4 py-2 text-[11px] text-slate-500">
          <span>Gunakan ↑ ↓ untuk navigasi, Enter untuk buka</span>
          <span className="font-mono">ESC tutup</span>
        </div>
      </div>
    </div>
  );
}
