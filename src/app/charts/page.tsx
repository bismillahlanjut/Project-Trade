"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Columns2,
  Maximize2,
  Calculator,
  CheckSquare,
  History,
  Search,
  Radio,
} from "lucide-react";
import { TradingViewChart, TradingViewTickerTape } from "@/components/TradingViewWidget";

const WATCHLIST = [
  { label: "XAUUSD", name: "Gold Spot", symbol: "OANDA:XAUUSD", market: "FOREX" },
  { label: "BTCUSD", name: "Bitcoin", symbol: "COINBASE:BTCUSD", market: "CRYPTO" },
  { label: "ETHUSD", name: "Ethereum", symbol: "COINBASE:ETHUSD", market: "CRYPTO" },
  { label: "SOLUSD", name: "Solana", symbol: "COINBASE:SOLUSD", market: "CRYPTO" },
  { label: "EURUSD", name: "Euro / USD", symbol: "FX:EURUSD", market: "FOREX" },
  { label: "GBPUSD", name: "Pound / USD", symbol: "FX:GBPUSD", market: "FOREX" },
  { label: "USDJPY", name: "USD / Yen", symbol: "FX:USDJPY", market: "FOREX" },
  { label: "DXY", name: "US Dollar Index", symbol: "TVC:DXY", market: "MAKRO" },
];

const TIMEFRAMES = [
  { label: "5m", value: "5" },
  { label: "15m", value: "15" },
  { label: "1H", value: "60" },
  { label: "4H", value: "240" },
  { label: "1D", value: "D" },
];

export default function LiveChartsPage() {
  const [layout, setLayout] = useState<"split" | "single">("split");
  const [primarySymbol, setPrimarySymbol] = useState("OANDA:XAUUSD");
  const [secondarySymbol, setSecondarySymbol] = useState("COINBASE:BTCUSD");
  const [interval, setInterval] = useState("15");
  const [customInput, setCustomInput] = useState("");

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customInput.trim().toUpperCase();
    if (!cleaned) return;
    setPrimarySymbol(cleaned);
    setLayout("single");
    setCustomInput("");
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
            <Radio className="h-3 w-3 animate-pulse" />
            REAL-TIME FEED · ZONA WIB
          </div>
          <h1 className="text-xl font-bold text-slate-100">
            Live Chart Terminal (XAUUSD & BTCUSD)
          </h1>
          <p className="text-xs text-slate-400">
            Pantau harga real-time Forex & Crypto dengan drawing tools TradingView tanpa API key.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border border-slate-800 bg-[#0e131c] p-1 text-xs">
            <button
              onClick={() => setLayout("split")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition ${
                layout === "split"
                  ? "bg-emerald-500 text-slate-950"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Columns2 className="h-3.5 w-3.5" />
              Split (XAU + BTC)
            </button>
            <button
              onClick={() => setLayout("single")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition ${
                layout === "single"
                  ? "bg-emerald-500 text-slate-950"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Maximize2 className="h-3.5 w-3.5" />
              Fokus 1 Chart
            </button>
          </div>
        </div>
      </div>

      {/* Live Ticker Tape */}
      <TradingViewTickerTape />

      {/* Watchlist & Timeframe Controls */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-800/90 bg-[#0e131c] p-3.5 lg:flex-row lg:items-center lg:justify-between">
        {/* Watchlist Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          {WATCHLIST.map((item) => {
            const active =
              layout === "single"
                ? primarySymbol === item.symbol
                : primarySymbol === item.symbol || secondarySymbol === item.symbol;
            return (
              <button
                key={item.symbol}
                onClick={() => {
                  if (layout === "split" && item.market === "CRYPTO") {
                    setSecondarySymbol(item.symbol);
                  } else {
                    setPrimarySymbol(item.symbol);
                  }
                }}
                className={`rounded-xl border px-2.5 py-1.5 font-mono text-xs font-semibold transition ${
                  active
                    ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
                    : "border-slate-800 bg-[#090d14] text-slate-400 hover:border-slate-700 hover:text-slate-100"
                }`}
                title={`${item.name} (${item.symbol})`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Timeframe + Custom Symbol */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border border-slate-800 bg-[#090d14] p-0.5">
            {TIMEFRAMES.map((tf) => (
              <button
                key={tf.value}
                onClick={() => setInterval(tf.value)}
                className={`rounded-lg px-2.5 py-1 font-mono text-[11px] font-semibold transition ${
                  interval === tf.value
                    ? "bg-amber-400 text-slate-950"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {tf.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleCustomSubmit} className="relative flex items-center">
            <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-500" />
            <input
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              placeholder="Simbol lain (mis. OANDA:XAGUSD)"
              className="w-48 rounded-xl border border-slate-800 bg-[#090d14] py-1.5 pl-8 pr-3 font-mono text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-emerald-500"
            />
          </form>
        </div>
      </div>

      {/* Charts Area */}
      {layout === "split" ? (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {/* Chart 1: Forex / XAUUSD */}
          <div className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-3">
            <div className="mb-2 flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-amber-400" />
                <span className="font-mono text-xs font-bold text-slate-100">{primarySymbol}</span>
                <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                  FOREX / GOLD
                </span>
              </div>
              <button
                onClick={() => setLayout("single")}
                className="text-[11px] font-medium text-emerald-400 hover:text-emerald-300"
              >
                Perbesar
              </button>
            </div>
            <TradingViewChart
              symbol={primarySymbol}
              interval={interval}
              height={520}
              hideSideToolbar={true}
            />
          </div>

          {/* Chart 2: Crypto / BTCUSD */}
          <div className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-3">
            <div className="mb-2 flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span className="font-mono text-xs font-bold text-slate-100">
                  {secondarySymbol}
                </span>
                <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                  CRYPTO 24/7
                </span>
              </div>
              <button
                onClick={() => {
                  setPrimarySymbol(secondarySymbol);
                  setLayout("single");
                }}
                className="text-[11px] font-medium text-emerald-400 hover:text-emerald-300"
              >
                Perbesar
              </button>
            </div>
            <TradingViewChart
              symbol={secondarySymbol}
              interval={interval}
              height={520}
              hideSideToolbar={true}
            />
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-3">
          <div className="mb-2 flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              <span className="font-mono text-xs font-bold text-slate-100">{primarySymbol}</span>
              <span className="text-[11px] text-slate-400">
                (Toolbar drawing & indikator aktif di kiri chart)
              </span>
            </div>
          </div>
          <TradingViewChart
            symbol={primarySymbol}
            interval={interval}
            height={620}
            hideSideToolbar={false}
          />
        </div>
      )}

      {/* Quick Execution Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-800/90 bg-[#0e131c] px-4 py-3 text-xs">
        <span className="text-slate-400">
          Sudah lihat setup menarik di chart? Lanjut verifikasi sebelum entry:
        </span>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/tools?tab=checklist"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 px-3 py-1.5 font-semibold text-emerald-300 hover:bg-emerald-500/25"
          >
            <CheckSquare className="h-3.5 w-3.5" />
            Pre-Trade Checklist
          </Link>
          <Link
            href="/tools?tab=forex"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-[#090d14] px-3 py-1.5 font-semibold text-slate-200 hover:border-slate-700"
          >
            <Calculator className="h-3.5 w-3.5 text-amber-400" />
            Lot Forex
          </Link>
          <Link
            href="/tools?tab=crypto"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-[#090d14] px-3 py-1.5 font-semibold text-slate-200 hover:border-slate-700"
          >
            <Calculator className="h-3.5 w-3.5 text-sky-400" />
            Size Crypto
          </Link>
          <Link
            href="/journal"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-[#090d14] px-3 py-1.5 font-semibold text-slate-200 hover:border-slate-700"
          >
            <History className="h-3.5 w-3.5 text-violet-400" />
            Catat ke Jurnal
          </Link>
        </div>
      </div>
    </div>
  );
}
