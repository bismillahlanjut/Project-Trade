"use client";

import React, { useEffect, useRef } from "react";

interface TradingViewChartProps {
  symbol: string;
  interval?: string;
  hideSideToolbar?: boolean;
  className?: string;
}

export function TradingViewChart({
  symbol,
  interval = "15",
  hideSideToolbar = false,
  className = "",
}: TradingViewChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    el.innerHTML = "";

    const widgetContainer = document.createElement("div");
    widgetContainer.className = "tradingview-widget-container__widget";
    widgetContainer.style.height = "100%";
    widgetContainer.style.width = "100%";
    el.appendChild(widgetContainer);

    const script = document.createElement("script");
    script.src =
      "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.type = "text/javascript";
    script.async = true;
    script.innerHTML = JSON.stringify({
      autosize: true,
      width: "100%",
      height: "100%",
      symbol,
      interval,
      timezone: "Asia/Jakarta",
      theme: "dark",
      style: "1",
      locale: "en",
      backgroundColor: "#0b0f17",
      gridColor: "rgba(30, 41, 59, 0.3)",
      allow_symbol_change: true,
      withdateranges: true,
      calendar: false,
      hide_side_toolbar: hideSideToolbar,
      hide_top_toolbar: false,
      save_image: true,
      support_host: "https://www.tradingview.com",
    });

    el.appendChild(script);

    return () => {
      el.innerHTML = "";
    };
  }, [symbol, interval, hideSideToolbar]);

  return (
    <div
      className={`tv-chart-host tradingview-widget-container h-full w-full overflow-hidden bg-[#0b0f17] ${className}`}
      ref={containerRef}
    />
  );
}

const DEFAULT_TICKERS = [
  { proName: "OANDA:XAUUSD", title: "XAUUSD" },
  { proName: "COINBASE:BTCUSD", title: "BTCUSD" },
  { proName: "COINBASE:ETHUSD", title: "ETHUSD" },
  { proName: "COINBASE:SOLUSD", title: "SOLUSD" },
  { proName: "FX:EURUSD", title: "EURUSD" },
  { proName: "FX:GBPUSD", title: "GBPUSD" },
  { proName: "FX:USDJPY", title: "USDJPY" },
  { proName: "TVC:DXY", title: "DXY" },
];

export function TradingViewTickerTape() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    el.innerHTML = "";

    const widgetContainer = document.createElement("div");
    widgetContainer.className = "tradingview-widget-container__widget";
    el.appendChild(widgetContainer);

    const script = document.createElement("script");
    script.src =
      "https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js";
    script.type = "text/javascript";
    script.async = true;
    script.innerHTML = JSON.stringify({
      symbols: DEFAULT_TICKERS,
      showSymbolLogo: true,
      isTransparent: false,
      displayMode: "compact",
      colorTheme: "dark",
      locale: "en",
    });

    el.appendChild(script);

    return () => {
      el.innerHTML = "";
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="tv-ticker-host tradingview-widget-container h-[46px] w-full overflow-hidden rounded-xl border border-slate-800/90 bg-[#131722]"
    />
  );
}
