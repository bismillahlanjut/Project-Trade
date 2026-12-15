"use client";

import React, { useEffect, useRef } from "react";
import {
  CandlestickSeries,
  ColorType,
  CrosshairMode,
  LineStyle,
  SeriesMarker,
  Time,
  createChart,
  createSeriesMarkers,
} from "lightweight-charts";
import { CandlePoint } from "@/types/trading";
import { PatternMarker } from "@/data/proPatterns";

export interface ChartPriceLine {
  price: number;
  label: string;
  color: string;
  style?: "solid" | "dashed" | "dotted";
}

interface TradingCandleChartProps {
  candles: CandlePoint[];
  keyLevel?: number;
  keyLevelLabel?: string;
  extraLines?: ChartPriceLine[];
  markers?: PatternMarker[];
  height?: number;
}

export function TradingCandleChart({
  candles,
  keyLevel,
  keyLevelLabel,
  extraLines = [],
  markers = [],
  height = 340,
}: TradingCandleChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const chart = createChart(el, {
      width: el.clientWidth,
      height,
      layout: {
        background: { type: ColorType.Solid, color: "#0a0e16" },
        textColor: "#94a3b8",
        fontSize: 11,
      },
      grid: {
        vertLines: { color: "rgba(30, 41, 59, 0.45)" },
        horzLines: { color: "rgba(30, 41, 59, 0.45)" },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {
          color: "#475569",
          style: LineStyle.Dashed,
          labelBackgroundColor: "#1e293b",
        },
        horzLine: {
          color: "#475569",
          style: LineStyle.Dashed,
          labelBackgroundColor: "#1e293b",
        },
      },
      rightPriceScale: {
        borderColor: "#1e293b",
        scaleMargins: { top: 0.12, bottom: 0.12 },
      },
      timeScale: {
        borderColor: "#1e293b",
        timeVisible: false,
        rightOffset: 3,
      },
    });

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: "#10b981",
      downColor: "#f43f5e",
      borderUpColor: "#10b981",
      borderDownColor: "#f43f5e",
      wickUpColor: "#10b981",
      wickDownColor: "#f43f5e",
    });

    candleSeries.setData(candles);

    if (typeof keyLevel === "number") {
      candleSeries.createPriceLine({
        price: keyLevel,
        color: "#f59e0b",
        lineWidth: 1,
        lineStyle: LineStyle.Dashed,
        axisLabelVisible: true,
        title: keyLevelLabel ?? "Key Level",
      });
    }

    for (const line of extraLines) {
      candleSeries.createPriceLine({
        price: line.price,
        color: line.color,
        lineWidth: line.style === "solid" ? 2 : 1,
        lineStyle:
          line.style === "solid"
            ? LineStyle.Solid
            : line.style === "dotted"
            ? LineStyle.Dotted
            : LineStyle.Dashed,
        axisLabelVisible: true,
        title: line.label,
      });
    }

    const validMarkers: SeriesMarker<Time>[] = markers
      .filter((m) => m.candleIndex >= 0 && m.candleIndex < candles.length)
      .sort((a, b) => a.candleIndex - b.candleIndex)
      .map((m) => ({
        time: candles[m.candleIndex].time as Time,
        position: m.position,
        shape: m.shape,
        color: m.color,
        text: m.text,
      }));

    if (validMarkers.length > 0) {
      createSeriesMarkers(candleSeries, validMarkers);
    }

    chart.timeScale().fitContent();

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0) {
          chart.applyOptions({ width: entry.contentRect.width });
        }
      }
    });
    observer.observe(el);

    return () => {
      observer.disconnect();
      chart.remove();
    };
  }, [candles, keyLevel, keyLevelLabel, extraLines, markers, height]);

  return (
    <div
      ref={containerRef}
      style={{ height }}
      className="w-full overflow-hidden rounded-xl border border-slate-800/90 bg-[#0a0e16]"
    />
  );
}
