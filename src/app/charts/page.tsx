"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Columns2,
  Rows2,
  Square,
  Maximize2,
  Minimize2,
  Calculator,
  CheckSquare,
  History,
  Search,
  PenTool,
  Eye,
  EyeOff,
  Expand,
} from "lucide-react";
import { TradingViewChart, TradingViewTickerTape } from "@/components/TradingViewWidget";

const WATCHLIST = [
  { label: "XAUUSD", symbol: "OANDA:XAUUSD", market: "FOREX" },
  { label: "BTCUSD", symbol: "COINBASE:BTCUSD", market: "CRYPTO" },
  { label: "ETHUSD", symbol: "COINBASE:ETHUSD", market: "CRYPTO" },
  { label: "SOLUSD", symbol: "COINBASE:SOLUSD", market: "CRYPTO" },
  { label: "EURUSD", symbol: "FX:EURUSD", market: "FOREX" },
  { label: "GBPUSD", symbol: "FX:GBPUSD", market: "FOREX" },
  { label: "USDJPY", symbol: "FX:USDJPY", market: "FOREX" },
  { label: "DXY", symbol: "TVC:DXY", market: "MAKRO" },
];

const TIMEFRAMES = [
  { label: "5m", value: "5" },
  { label: "15m", value: "15" },
  { label: "1H", value: "60" },
  { label: "4H", value: "240" },
  { label: "1D", value: "D" },
];

type LayoutMode = "split-h" | "split-v" | "single";
type FullscreenTarget = null | "workspace" | "primary" | "secondary";

export default function LiveChartsPage() {
  const workspaceRef = useRef<HTMLDivElement | null>(null);
  const [layout, setLayout] = useState<LayoutMode>("split-h");
  const [primarySymbol, setPrimarySymbol] = useState("OANDA:XAUUSD");
  const [secondarySymbol, setSecondarySymbol] = useState("COINBASE:BTCUSD");
  const [interval, setInterval] = useState("15");
  const [showDrawingTools, setShowDrawingTools] = useState(true);
  const [showTicker, setShowTicker] = useState(true);
  const [customInput, setCustomInput] = useState("");
  const [fullscreenTarget, setFullscreenTarget] = useState<FullscreenTarget>(null);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && fullscreenTarget) {
        setFullscreenTarget(null);
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
      }
    };
    const onFsChange = () => {
      setIsNativeFullscreen(Boolean(document.fullscreenElement));
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("fullscreenchange", onFsChange);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("fullscreenchange", onFsChange);
    };
  }, [fullscreenTarget]);

  const enterFullScreen = (target: Exclude<FullscreenTarget, null>) => {
    setFullscreenTarget(target);
  };

  const exitFullScreen = () => {
    setFullscreenTarget(null);
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  };

  const toggleNativeBrowserFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await (workspaceRef.current ?? document.documentElement).requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fallback already handled by fixed inset-0 overlay
    }
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customInput.trim().toUpperCase();
    if (!cleaned) return;
    setPrimarySymbol(cleaned);
    setLayout("single");
    setCustomInput("");
  };

  const isExpandedOverlay = fullscreenTarget !== null;

  return (
    <div
      ref={workspaceRef}
      className={
        isExpandedOverlay
          ? "fixed inset-0 z-50 flex flex-col gap-2 bg-[#080b10] p-2.5"
          : "flex min-h-[calc(100vh-8.5rem)] flex-col gap-2.5 lg:h-[calc(100vh-5rem)] lg:min-h-[640px]"
      }
    >
      {/* Compact Pro Terminal Top Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800/90 bg-[#0e131c] px-2.5 py-2">
        {/* Left: Watchlist Quick Pills */}
        <div className="flex flex-wrap items-center gap-1">
          {WATCHLIST.map((item) => {
            const active =
              fullscreenTarget === "primary" || layout === "single"
                ? primarySymbol === item.symbol
                : fullscreenTarget === "secondary"
                ? secondarySymbol === item.symbol
                : primarySymbol === item.symbol || secondarySymbol === item.symbol;
            return (
              <button
                key={item.symbol}
                onClick={() => {
                  if (fullscreenTarget === "secondary") {
                    setSecondarySymbol(item.symbol);
                  } else if (
                    fullscreenTarget === null &&
                    layout !== "single" &&
                    item.market === "CRYPTO"
                  ) {
                    setSecondarySymbol(item.symbol);
                  } else {
                    setPrimarySymbol(item.symbol);
                  }
                }}
                className={`rounded-lg border px-2 py-1 font-mono text-[11px] font-semibold transition ${
                  active
                    ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
                    : "border-slate-800 bg-[#090d14] text-slate-400 hover:border-slate-700 hover:text-slate-100"
                }`}
              >
                {item.label}
              </button>
            );
          })}

          <form onSubmit={handleCustomSubmit} className="relative ml-1 hidden items-center xl:flex">
            <Search className="pointer-events-none absolute left-2 h-3 w-3 text-slate-500" />
            <input
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              placeholder="Simbol lain..."
              className="w-32 rounded-lg border border-slate-800 bg-[#090d14] py-1 pl-6 pr-2 font-mono text-[11px] text-slate-200 placeholder-slate-500 outline-none focus:border-emerald-500"
            />
          </form>
        </div>

        {/* Right: Timeframe + Layout + Fullscreen + Quick Tools */}
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Timeframe Pills */}
          <div className="flex rounded-lg border border-slate-800 bg-[#090d14] p-0.5">
            {TIMEFRAMES.map((tf) => (
              <button
                key={tf.value}
                onClick={() => setInterval(tf.value)}
                className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold transition ${
                  interval === tf.value
                    ? "bg-amber-400 text-slate-950"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {tf.label}
              </button>
            ))}
          </div>

          {/* Layout Switcher (hidden while single-panel fullscreen is active) */}
          {fullscreenTarget !== "primary" && fullscreenTarget !== "secondary" && (
            <div className="flex rounded-lg border border-slate-800 bg-[#090d14] p-0.5">
              <button
                onClick={() => setLayout("split-h")}
                title="Split 2 Kolom (Kiri-Kanan)"
                className={`rounded-md p-1.5 transition ${
                  layout === "split-h"
                    ? "bg-emerald-500 text-slate-950"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Columns2 className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => setLayout("split-v")}
                title="Split 2 Baris (Atas-Bawah)"
                className={`rounded-md p-1.5 transition ${
                  layout === "split-v"
                    ? "bg-emerald-500 text-slate-950"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Rows2 className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => setLayout("single")}
                title="Fokus 1 Chart Besar"
                className={`rounded-md p-1.5 transition ${
                  layout === "single"
                    ? "bg-emerald-500 text-slate-950"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Square className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Toggle Drawing Toolbar */}
          <button
            onClick={() => setShowDrawingTools((prev) => !prev)}
            title={showDrawingTools ? "Sembunyikan Toolbar Drawing" : "Tampilkan Toolbar Drawing"}
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium transition ${
              showDrawingTools
                ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                : "border-slate-800 bg-[#090d14] text-slate-400 hover:text-slate-200"
            }`}
          >
            <PenTool className="h-3 w-3" />
            <span className="hidden sm:inline">Draw</span>
          </button>

          {/* Toggle Ticker Tape */}
          {!isExpandedOverlay && (
            <button
              onClick={() => setShowTicker((prev) => !prev)}
              title={showTicker ? "Sembunyikan Ticker Harga" : "Tampilkan Ticker Harga"}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-[#090d14] px-2 py-1 text-[11px] font-medium text-slate-400 transition hover:text-slate-200"
            >
              {showTicker ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
              <span className="hidden md:inline">Ticker</span>
            </button>
          )}

          {/* Quick Execution Links */}
          <div className="hidden items-center gap-1 border-l border-slate-800 pl-1.5 2xl:flex">
            <Link
              href="/tools?tab=checklist"
              className="rounded-lg border border-slate-800 bg-[#090d14] px-2 py-1 text-[11px] font-medium text-emerald-300 hover:border-emerald-500/40"
            >
              <CheckSquare className="inline h-3 w-3" /> Checklist
            </Link>
            <Link
              href="/tools"
              className="rounded-lg border border-slate-800 bg-[#090d14] px-2 py-1 text-[11px] font-medium text-amber-300 hover:border-amber-500/40"
            >
              <Calculator className="inline h-3 w-3" /> Lot/Risk
            </Link>
            <Link
              href="/journal"
              className="rounded-lg border border-slate-800 bg-[#090d14] px-2 py-1 text-[11px] font-medium text-sky-300 hover:border-sky-500/40"
            >
              <History className="inline h-3 w-3" /> Jurnal
            </Link>
          </div>

          {/* Full Layar Controls */}
          {isExpandedOverlay ? (
            <div className="flex items-center gap-1">
              <button
                onClick={toggleNativeBrowserFullscreen}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-100 hover:bg-slate-700"
                title="Fullscreen Monitor Penuh (F11)"
              >
                <Expand className="h-3 w-3" />
                <span>{isNativeFullscreen ? "Keluar F11" : "Monitor Penuh"}</span>
              </button>
              <button
                onClick={exitFullScreen}
                className="inline-flex items-center gap-1 rounded-lg bg-rose-500 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-rose-400"
              >
                <Minimize2 className="h-3 w-3" />
                <span>Tutup (ESC)</span>
              </button>
            </div>
          ) : (
            <button
              onClick={() => enterFullScreen("workspace")}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1 text-[11px] font-semibold text-slate-950 transition hover:bg-emerald-400"
              title="Perbesar Full Layar"
            >
              <Maximize2 className="h-3 w-3" />
              <span>Full Layar</span>
            </button>
          )}
        </div>
      </div>

      {/* Dark Native Ticker Tape (Collapsible) */}
      {showTicker && !isExpandedOverlay && <TradingViewTickerTape />}

      {/* FULL-HEIGHT CHART CANVAS */}
      <div className="flex min-h-[540px] flex-1 flex-col overflow-hidden">
        {fullscreenTarget === "primary" || (fullscreenTarget === null && layout === "single") ? (
          <div className="flex h-full min-h-[540px] flex-1 flex-col overflow-hidden rounded-xl border border-slate-800/90 bg-[#0e131c]">
            <div className="flex items-center justify-between border-b border-slate-800/80 px-3 py-1.5">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                <select
                  value={primarySymbol}
                  onChange={(e) => setPrimarySymbol(e.target.value)}
                  className="rounded-md border border-slate-800 bg-[#090d14] px-2 py-0.5 font-mono text-xs font-bold text-slate-100 outline-none focus:border-emerald-500"
                >
                  {WATCHLIST.map((w) => (
                    <option key={w.symbol} value={w.symbol}>
                      {w.label} ({w.symbol})
                    </option>
                  ))}
                  {!WATCHLIST.some((w) => w.symbol === primarySymbol) && (
                    <option value={primarySymbol}>{primarySymbol}</option>
                  )}
                </select>
                <span className="hidden text-[11px] text-slate-500 sm:inline">
                  Fokus Chart Penuh · WIB
                </span>
              </div>

              {fullscreenTarget === null && (
                <button
                  onClick={() => enterFullScreen("primary")}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold text-emerald-400 hover:bg-emerald-500/10"
                >
                  <Maximize2 className="h-3 w-3" /> Full Layar
                </button>
              )}
            </div>
            <div className="relative flex-1">
              <div className="absolute inset-0">
                <TradingViewChart
                  symbol={primarySymbol}
                  interval={interval}
                  hideSideToolbar={!showDrawingTools}
                />
              </div>
            </div>
          </div>
        ) : fullscreenTarget === "secondary" ? (
          <div className="flex h-full min-h-[540px] flex-1 flex-col overflow-hidden rounded-xl border border-slate-800/90 bg-[#0e131c]">
            <div className="flex items-center justify-between border-b border-slate-800/80 px-3 py-1.5">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                <select
                  value={secondarySymbol}
                  onChange={(e) => setSecondarySymbol(e.target.value)}
                  className="rounded-md border border-slate-800 bg-[#090d14] px-2 py-0.5 font-mono text-xs font-bold text-slate-100 outline-none focus:border-emerald-500"
                >
                  {WATCHLIST.map((w) => (
                    <option key={w.symbol} value={w.symbol}>
                      {w.label} ({w.symbol})
                    </option>
                  ))}
                </select>
                <span className="text-[11px] text-slate-500">Full Layar · WIB</span>
              </div>
            </div>
            <div className="relative flex-1">
              <div className="absolute inset-0">
                <TradingViewChart
                  symbol={secondarySymbol}
                  interval={interval}
                  hideSideToolbar={!showDrawingTools}
                />
              </div>
            </div>
          </div>
        ) : (
          /* SPLIT-SCREEN MODE (Horizontal 2-Column or Vertical 2-Row) */
          <div
            className={`grid h-full flex-1 gap-2.5 ${
              layout === "split-h"
                ? "grid-cols-1 lg:grid-cols-2"
                : "grid-cols-1 grid-rows-2"
            }`}
          >
            {/* Panel 1: XAUUSD / Primary */}
            <div className="flex min-h-[420px] flex-col overflow-hidden rounded-xl border border-slate-800/90 bg-[#0e131c] lg:min-h-0">
              <div className="flex items-center justify-between border-b border-slate-800/80 px-3 py-1.5">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-amber-400" />
                  <select
                    value={primarySymbol}
                    onChange={(e) => setPrimarySymbol(e.target.value)}
                    className="rounded-md border border-slate-800 bg-[#090d14] px-2 py-0.5 font-mono text-xs font-bold text-slate-100 outline-none focus:border-emerald-500"
                  >
                    {WATCHLIST.map((w) => (
                      <option key={w.symbol} value={w.symbol}>
                        {w.label} ({w.symbol})
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={() => enterFullScreen("primary")}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold text-emerald-400 transition hover:bg-emerald-500/10"
                >
                  <Maximize2 className="h-3 w-3" /> Full Layar
                </button>
              </div>
              <div className="relative flex-1">
                <div className="absolute inset-0">
                  <TradingViewChart
                    symbol={primarySymbol}
                    interval={interval}
                    hideSideToolbar={!showDrawingTools}
                  />
                </div>
              </div>
            </div>

            {/* Panel 2: BTCUSD / Secondary */}
            <div className="flex min-h-[420px] flex-col overflow-hidden rounded-xl border border-slate-800/90 bg-[#0e131c] lg:min-h-0">
              <div className="flex items-center justify-between border-b border-slate-800/80 px-3 py-1.5">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  <select
                    value={secondarySymbol}
                    onChange={(e) => setSecondarySymbol(e.target.value)}
                    className="rounded-md border border-slate-800 bg-[#090d14] px-2 py-0.5 font-mono text-xs font-bold text-slate-100 outline-none focus:border-emerald-500"
                  >
                    {WATCHLIST.map((w) => (
                      <option key={w.symbol} value={w.symbol}>
                        {w.label} ({w.symbol})
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={() => enterFullScreen("secondary")}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold text-emerald-400 transition hover:bg-emerald-500/10"
                >
                  <Maximize2 className="h-3 w-3" /> Full Layar
                </button>
              </div>
              <div className="relative flex-1">
                <div className="absolute inset-0">
                  <TradingViewChart
                    symbol={secondarySymbol}
                    interval={interval}
                    hideSideToolbar={!showDrawingTools}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
