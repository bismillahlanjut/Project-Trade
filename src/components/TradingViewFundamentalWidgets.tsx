"use client";

import React, { useEffect, useRef } from "react";

interface EconomicCalendarProps {
  highImpactOnly?: boolean;
  height?: number;
}

export function TradingViewEconomicCalendar({
  highImpactOnly = true,
  height = 600,
}: EconomicCalendarProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    el.innerHTML = "";
    const widget = document.createElement("div");
    widget.className = "tradingview-widget-container__widget";
    widget.style.width = "100%";
    widget.style.height = "100%";
    el.appendChild(widget);

    const script = document.createElement("script");
    script.src =
      "https://s3.tradingview.com/external-embedding/embed-widget-events.js";
    script.type = "text/javascript";
    script.async = true;
    script.innerHTML = JSON.stringify({
      colorTheme: "dark",
      isTransparent: false,
      width: "100%",
      height: "100%",
      locale: "en",
      importanceFilter: highImpactOnly ? "0,1" : "-1,0,1",
      countryFilter: "us,eu,gb,jp,au,ca,ch",
    });

    el.appendChild(script);
    return () => {
      el.innerHTML = "";
    };
  }, [highImpactOnly]);

  return (
    <div
      ref={containerRef}
      style={{ height }}
      className="tv-chart-host tradingview-widget-container w-full overflow-hidden rounded-xl border border-slate-800/90 bg-[#131722]"
    />
  );
}

export function TradingViewForexHeatmap({ height = 430 }: { height?: number }) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    el.innerHTML = "";
    const widget = document.createElement("div");
    widget.className = "tradingview-widget-container__widget";
    widget.style.width = "100%";
    widget.style.height = "100%";
    el.appendChild(widget);

    const script = document.createElement("script");
    script.src =
      "https://s3.tradingview.com/external-embedding/embed-widget-forex-heat-map.js";
    script.type = "text/javascript";
    script.async = true;
    script.innerHTML = JSON.stringify({
      width: "100%",
      height: "100%",
      currencies: ["EUR", "USD", "JPY", "GBP", "CHF", "AUD", "CAD", "NZD"],
      isTransparent: false,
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
      style={{ height }}
      className="tv-chart-host tradingview-widget-container w-full overflow-hidden rounded-xl border border-slate-800/90 bg-[#131722]"
    />
  );
}
