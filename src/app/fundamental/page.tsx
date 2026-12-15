"use client";

import React, { useMemo, useState } from "react";
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Plus,
  Pencil,
  Trash2,
  X,
  Flame,
  Info,
  CalendarClock,
  Globe2,
  Grid2x2,
} from "lucide-react";
import { useTradeVault } from "@/context/TradeVaultContext";
import { BiasType, FundamentalItem, SingleMarket } from "@/types/trading";
import {
  TradingViewEconomicCalendar,
  TradingViewForexHeatmap,
} from "@/components/TradingViewFundamentalWidgets";
import { CorrelationGuard } from "@/components/CorrelationGuard";

const MACRO_CHEATSHEET = [
  {
    market: "FOREX",
    title: "Data High-Impact USD (Penggerak DXY, Gold, Major Pairs)",
    items: [
      "CPI (Inflasi) naik di atas ekspektasi → The Fed cenderung Hawkish → USD Bullish, XAUUSD sering koreksi awal.",
      "NFP (Tenaga Kerja) kuat + Unemployment rendah → Ekonomi solid → USD menguat.",
      "FOMC Rate Cut / Nada Dovish → Yield US10Y turun → USD melemah, Gold & Crypto cenderung menguat.",
    ],
  },
  {
    market: "CRYPTO",
    title: "Penggerak Fundamental Crypto (BTC, ETH, Altcoins)",
    items: [
      "Spot BTC/ETH ETF Net Inflow besar → Tekanan beli institusional langsung di pasar spot.",
      "Likuiditas Global (M2 Money Supply) meningkat + DXY melemah → Lingkungan risk-on terbaik untuk Crypto.",
      "Funding Rate ekstrem positif + Open Interest rekor tinggi → Waspada flush/long squeeze jangka pendek.",
    ],
  },
];

export default function FundamentalPage() {
  const { state, upsertFundamental, deleteFundamental } = useTradeVault();
  const [activeTab, setActiveTab] = useState<"calendar" | "bias" | "correlation">("calendar");
  const [highImpactOnly, setHighImpactOnly] = useState(true);
  const [filter, setFilter] = useState<"all" | SingleMarket>("all");
  const [editing, setEditing] = useState<FundamentalItem | null>(null);

  const items = useMemo(
    () => state.fundamentals.filter((f) => (filter === "all" ? true : f.market === filter)),
    [state.fundamentals, filter]
  );

  const cycleBias = (item: FundamentalItem) => {
    const order: BiasType[] = ["bullish", "neutral", "bearish"];
    const next = order[(order.indexOf(item.bias) + 1) % order.length];
    upsertFundamental({
      ...item,
      bias: next,
      updatedAt: new Date().toISOString().slice(0, 10),
    });
  };

  const openNew = () => {
    setEditing({
      id: `fund-${Date.now()}`,
      asset: "",
      market: filter === "all" ? "forex" : filter,
      bias: "neutral",
      impact: "high",
      catalyst: "",
      summary: "",
      keyMetrics: "",
      watchLevels: "",
      updatedAt: new Date().toISOString().slice(0, 10),
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.asset.trim()) return;
    upsertFundamental({
      ...editing,
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    setEditing(null);
  };

  return (
    <div className="space-y-5">
      {/* Header + Tabs */}
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-100">
            Fundamental Hub — Kalender News, Bias Makro & Korelasi
          </h1>
          <p className="text-xs text-slate-400">
            Cek jadwal berita High-Impact sebelum entry, kelola bias aset, dan cegah double-risk
            korelasi.
          </p>
        </div>

        <div className="flex flex-wrap rounded-xl border border-slate-800 bg-[#0e131c] p-1 text-xs">
          <button
            onClick={() => setActiveTab("calendar")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition ${
              activeTab === "calendar"
                ? "bg-emerald-500 text-slate-950"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <CalendarClock className="h-3.5 w-3.5" />
            Kalender Ekonomi Live
          </button>
          <button
            onClick={() => setActiveTab("bias")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition ${
              activeTab === "bias"
                ? "bg-emerald-500 text-slate-950"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Globe2 className="h-3.5 w-3.5" />
            Bias Makro ({state.fundamentals.length})
          </button>
          <button
            onClick={() => setActiveTab("correlation")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition ${
              activeTab === "correlation"
                ? "bg-emerald-500 text-slate-950"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Grid2x2 className="h-3.5 w-3.5" />
            Korelasi & Heatmap
          </button>
        </div>
      </div>

      {/* TAB 1: REAL-TIME ECONOMIC CALENDAR */}
      {activeTab === "calendar" && (
        <div className="space-y-4">
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-500/25 bg-amber-500/5 p-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-2.5">
              <Flame className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <p className="text-xs leading-relaxed text-slate-200">
                <span className="font-bold text-amber-300">SOP Anti-Slippage News:</span> Hindari
                membuka posisi baru{" "}
                <span className="font-mono font-bold text-white">15–30 menit sebelum</span> rilis
                berita High-Impact USD (CPI, NFP, FOMC, PPI, Retail Sales). Tunggu 15 menit setelah
                rilis hingga spread stabil.
              </p>
            </div>

            <div className="flex shrink-0 rounded-xl border border-slate-800 bg-[#0e131c] p-0.5 text-xs">
              <button
                onClick={() => setHighImpactOnly(true)}
                className={`rounded-lg px-3 py-1 font-semibold transition ${
                  highImpactOnly ? "bg-rose-500/20 text-rose-300" : "text-slate-400"
                }`}
              >
                Med & High Impact
              </button>
              <button
                onClick={() => setHighImpactOnly(false)}
                className={`rounded-lg px-3 py-1 font-semibold transition ${
                  !highImpactOnly ? "bg-emerald-500/20 text-emerald-300" : "text-slate-400"
                }`}
              >
                Semua News
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-3">
            <TradingViewEconomicCalendar highImpactOnly={highImpactOnly} height={620} />
          </div>
        </div>
      )}

      {/* TAB 2: PERSONAL MACRO BIAS TRACKER + CHEATSHEET */}
      {activeTab === "bias" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex rounded-xl border border-slate-800 bg-[#0e131c] p-1 text-xs">
              {(["all", "forex", "crypto"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setFilter(m)}
                  className={`rounded-lg px-3 py-1 font-medium capitalize transition ${
                    filter === m
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {m === "all" ? "Semua" : m}
                </button>
              ))}
            </div>
            <button
              onClick={openNew}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
            >
              <Plus className="h-4 w-4" />
              Tambah Aset
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-800/90 bg-[#0e131c] p-4 transition hover:border-slate-700"
              >
                <div>
                  <div className="mb-2.5 flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-base font-bold text-slate-100">{item.asset}</h2>
                        <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] uppercase text-slate-400">
                          {item.market}
                        </span>
                        {item.impact === "high" && (
                          <span className="inline-flex items-center gap-0.5 rounded bg-rose-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-rose-300">
                            <Flame className="h-2.5 w-2.5" /> HIGH
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs font-medium text-amber-300">{item.catalyst}</p>
                    </div>

                    <button
                      onClick={() => cycleBias(item)}
                      title="Klik untuk ganti bias (Bullish / Neutral / Bearish)"
                      className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1 font-mono text-xs font-bold uppercase transition ${
                        item.bias === "bullish"
                          ? "bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30 hover:bg-emerald-500/25"
                          : item.bias === "bearish"
                          ? "bg-rose-500/15 text-rose-400 ring-1 ring-rose-500/30 hover:bg-rose-500/25"
                          : "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30 hover:bg-amber-500/25"
                      }`}
                    >
                      {item.bias === "bullish" && <TrendingUp className="h-3.5 w-3.5" />}
                      {item.bias === "bearish" && <TrendingDown className="h-3.5 w-3.5" />}
                      {item.bias === "neutral" && <Minus className="h-3.5 w-3.5" />}
                      {item.bias}
                    </button>
                  </div>

                  <p className="text-xs leading-relaxed text-slate-300">{item.summary}</p>

                  <div className="mt-3 space-y-1.5 rounded-xl border border-slate-800/80 bg-[#090d14] p-3 text-xs">
                    <p className="text-slate-400">
                      <span className="font-semibold text-slate-200">Indikator Kunci:</span>{" "}
                      {item.keyMetrics}
                    </p>
                    <p className="font-mono text-[11px] text-emerald-300">
                      <span className="font-sans font-semibold text-slate-200">Level Pantau:</span>{" "}
                      {item.watchLevels}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-slate-800/70 pt-2.5 text-[11px] text-slate-500">
                  <span>Update: {item.updatedAt}</span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setEditing(item)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => deleteFundamental(item.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <section className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-5">
            <div className="mb-3 flex items-center gap-2">
              <Info className="h-4 w-4 text-sky-400" />
              <h2 className="text-sm font-bold text-slate-100">
                Panduan Cepat Membaca Fundamental (Cheatsheet)
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {MACRO_CHEATSHEET.map((block) => (
                <div
                  key={block.market}
                  className="rounded-xl border border-slate-800/80 bg-[#090d14] p-4"
                >
                  <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                    {block.market}
                  </span>
                  <h3 className="mt-2 text-xs font-bold text-slate-100">{block.title}</h3>
                  <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-300">
                    {block.items.map((line, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-emerald-400">•</span>
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: CORRELATION GUARD & LIVE FOREX HEATMAP */}
      {activeTab === "correlation" && (
        <div className="space-y-5">
          <CorrelationGuard />
          <div className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-4">
            <div className="mb-3">
              <h3 className="text-sm font-bold text-slate-100">
                Live Forex Currency Strength Heatmap
              </h3>
              <p className="text-xs text-slate-400">
                Pasangkan mata uang terkuat (hijau dominan) melawan mata uang terlemah (merah
                dominan).
              </p>
            </div>
            <TradingViewForexHeatmap height={420} />
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setEditing(null)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-slate-800 bg-[#0e131c] p-5 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-100">Simpan Analisis Fundamental</h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Aset / Mata Uang</label>
                  <input
                    required
                    value={editing.asset}
                    onChange={(e) => setEditing({ ...editing, asset: e.target.value })}
                    placeholder="Misal: GBPUSD / SOL"
                    className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-3 py-2 text-xs text-slate-100 outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Market</label>
                  <select
                    value={editing.market}
                    onChange={(e) =>
                      setEditing({ ...editing, market: e.target.value as SingleMarket })
                    }
                    className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-3 py-2 text-xs text-slate-100 outline-none"
                  >
                    <option value="forex">Forex</option>
                    <option value="crypto">Crypto</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Bias</label>
                  <select
                    value={editing.bias}
                    onChange={(e) =>
                      setEditing({ ...editing, bias: e.target.value as BiasType })
                    }
                    className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-3 py-2 text-xs text-slate-100 outline-none"
                  >
                    <option value="bullish">Bullish</option>
                    <option value="neutral">Neutral</option>
                    <option value="bearish">Bearish</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Dampak</label>
                  <select
                    value={editing.impact}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        impact: e.target.value as "high" | "medium" | "low",
                      })
                    }
                    className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-3 py-2 text-xs text-slate-100 outline-none"
                  >
                    <option value="high">High Impact</option>
                    <option value="medium">Medium Impact</option>
                    <option value="low">Low Impact</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Katalis Utama</label>
                <input
                  value={editing.catalyst}
                  onChange={(e) => setEditing({ ...editing, catalyst: e.target.value })}
                  placeholder="Contoh: Keputusan Suku Bunga BoE / ETF Inflow"
                  className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-3 py-2 text-xs text-slate-100 outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Ringkasan Thesis</label>
                <textarea
                  rows={3}
                  value={editing.summary}
                  onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
                  className="w-full rounded-xl border border-slate-800 bg-[#090d14] p-3 text-xs text-slate-100 outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Indikator Kunci</label>
                <input
                  value={editing.keyMetrics}
                  onChange={(e) => setEditing({ ...editing, keyMetrics: e.target.value })}
                  className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-3 py-2 text-xs text-slate-100 outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Level Harga Pantau</label>
                <input
                  value={editing.watchLevels}
                  onChange={(e) => setEditing({ ...editing, watchLevels: e.target.value })}
                  className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-3 py-2 font-mono text-xs text-slate-100 outline-none"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-slate-700 px-4 py-2 text-xs text-slate-300"
              >
                Batal
              </button>
              <button
                type="submit"
                className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
              >
                Simpan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
