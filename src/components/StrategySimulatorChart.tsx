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
import { SimMarker, SimPriceLine } from "@/data/strategySimulations";

interface StrategySimulatorChartProps {
  candles: CandlePoint[];
  visibleCount: number;
  priceLines: SimPriceLine[];
  markers: SimMarker[];
  priceDecimals?: number;
  height?: number;
}

export function StrategySimulatorChart({
  candles,
  visibleCount,
  priceLines,
  markers,
  priceDecimals = 2,
  height = 380,
}: StrategySimulatorChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const sliced = candles.slice(0, Math.max(1, visibleCount));

    const chart = createChart(el, {
      width: el.clientWidth,
      height,
      layout: {
        background: { type: ColorType.Solid, color: "#0a0e16" },
        textColor: "#94a3b8",
        fontSize: 11,
      },
      grid: {
        vertLines: { color: "rgba(30, 41, 59, 0.4)" },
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
        rightOffset: 4,
        barSpacing: 16,
      },
    });

    const minMove = Number((1 / Math.pow(10, priceDecimals)).toFixed(priceDecimals));

    const series = chart.addSeries(CandlestickSeries, {
      upColor: "#10b981",
      downColor: "#f43f5e",
      borderUpColor: "#10b981",
      borderDownColor: "#f43f5e",
      wickUpColor: "#10b981",
      wickDownColor: "#f43f5e",
      priceFormat: {
        type: "price",
        precision: priceDecimals,
        minMove,
      },
    });

    series.setData(sliced);

    // Draw price lines (Entry, SL, TP1, TP2, POI)
    for (const line of priceLines) {
      series.createPriceLine({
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

    // Draw markers for visible candles
    const validMarkers: SeriesMarker<Time>[] = markers
      .filter((m) => m.candleIndex >= 0 && m.candleIndex < sliced.length)
      .sort((a, b) => a.candleIndex - b.candleIndex)
      .map((m) => ({
        time: sliced[m.candleIndex].time as Time,
        position: m.position,
        shape: m.shape,
        color: m.color,
        text: m.text,
      }));

    if (validMarkers.length > 0) {
      createSeriesMarkers(series, validMarkers);
    }

    chart.timeScale().fitContent();

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0) {
          chart.applyOptions({
            width: entry.contentRect.width,
            height: entry.contentRect.height > 200 ? entry.contentRect.height : height,
          });
        }
      }
    });
    observer.observe(el);

    return () => {
      observer.disconnect();
      chart.remove();
    };
  }, [candles, visibleCount, priceLines, markers, priceDecimals, height]);

  return (
    <div
      ref={containerRef}
      style={{ height }}
      className="w-full overflow-hidden rounded-xl border border-slate-800/90 bg-[#0a0e16]"
    />
  );
}
