"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { AreaSeries, ColorType, LineStyle, createChart } from "lightweight-charts";
import { JournalEntry } from "@/types/trading";

interface EquityCurveChartProps {
  entries: JournalEntry[];
  height?: number;
  mode?: "r" | "usd";
}

export function EquityCurveChart({
  entries,
  height = 220,
  mode = "r",
}: EquityCurveChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  const seriesData = useMemo(() => {
    if (entries.length === 0) return [];
    const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date));
    const byDate = new Map<string, number>();
    let cumulative = 0;
    for (const item of sorted) {
      cumulative += mode === "r" ? item.rMultiple : item.pnlUsd;
      byDate.set(item.date, Number(cumulative.toFixed(2)));
    }
    return Array.from(byDate.entries()).map(([time, value]) => ({ time, value }));
  }, [entries, mode]);

  const isPositive =
    seriesData.length === 0 ? true : seriesData[seriesData.length - 1].value >= 0;

  useEffect(() => {
    const el = containerRef.current;
    if (!el || seriesData.length === 0) return;

    const chart = createChart(el, {
      width: el.clientWidth,
      height,
      layout: {
        background: { type: ColorType.Solid, color: "#0b0f17" },
        textColor: "#94a3b8",
        fontSize: 11,
      },
      grid: {
        vertLines: { color: "rgba(30, 41, 59, 0.35)" },
        horzLines: { color: "rgba(30, 41, 59, 0.45)" },
      },
      rightPriceScale: {
        borderColor: "#1e293b",
      },
      timeScale: {
        borderColor: "#1e293b",
      },
    });

    const lineColor = isPositive ? "#10b981" : "#f43f5e";
    const areaSeries = chart.addSeries(AreaSeries, {
      lineColor,
      topColor: isPositive
        ? "rgba(16, 185, 129, 0.28)"
        : "rgba(244, 63, 94, 0.28)",
      bottomColor: "rgba(8, 11, 16, 0.0)",
      lineWidth: 2,
      priceFormat:
        mode === "r"
          ? {
              type: "custom",
              formatter: (p: number) => `${p >= 0 ? "+" : ""}${p.toFixed(1)}R`,
            }
          : {
              type: "custom",
              formatter: (p: number) => `${p >= 0 ? "+$" : "-$"}${Math.abs(p).toFixed(0)}`,
            },
    });

    areaSeries.setData(seriesData);
    areaSeries.createPriceLine({
      price: 0,
      color: "#475569",
      lineWidth: 1,
      lineStyle: LineStyle.Dotted,
      axisLabelVisible: false,
      title: "",
    });
    chart.timeScale().fitContent();

    const observer = new ResizeObserver((items) => {
      for (const item of items) {
        if (item.contentRect.width > 0) {
          chart.applyOptions({ width: item.contentRect.width });
        }
      }
    });
    observer.observe(el);

    return () => {
      observer.disconnect();
      chart.remove();
    };
  }, [seriesData, height, isPositive, mode]);

  if (seriesData.length === 0) {
    return (
      <div
        style={{ height }}
        className="flex items-center justify-center rounded-xl border border-dashed border-slate-800 bg-[#0b0f17] text-sm text-slate-500"
      >
        Belum ada data jurnal untuk menggambar Equity Curve.
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="w-full overflow-hidden rounded-xl border border-slate-800/90 bg-[#0b0f17]"
    />
  );
}
