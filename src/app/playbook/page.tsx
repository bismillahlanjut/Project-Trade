"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Plus,
  Search,
  Pin,
  Pencil,
  Trash2,
  X,
  BookOpen,
  ShieldCheck,
  Target,
  AlertOctagon,
  LogIn,
  PlayCircle,
  Library,
} from "lucide-react";
import { useTradeVault } from "@/context/TradeVaultContext";
import { ArticleCategory, KnowledgeArticle, MarketType } from "@/types/trading";
import { TradeStrategySimulator } from "@/components/TradeStrategySimulator";

const CATEGORIES: { value: "all" | ArticleCategory; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "analisis", label: "Analisis" },
  { value: "teknik", label: "Teknik" },
  { value: "strategi", label: "Strategi / Playbook" },
  { value: "cara", label: "Cara & SOP" },
];

const MARKET_FILTERS: { value: "all" | MarketType; label: string }[] = [
  { value: "all", label: "Semua Market" },
  { value: "forex", label: "Forex" },
  { value: "crypto", label: "Crypto" },
  { value: "both", label: "Forex + Crypto" },
];

function renderFormattedText(content: string) {
  return content.split("\n").map((line, i) => {
    const trimmed = line.trim();
    if (!trimmed) return <div key={i} className="h-2" />;
    if (trimmed.startsWith("## ")) {
      return (
        <h3 key={i} className="mt-3 text-sm font-bold text-emerald-300">
          {trimmed.replace("## ", "")}
        </h3>
      );
    }
    if (trimmed.startsWith("### ")) {
      return (
        <h4 key={i} className="mt-2.5 text-xs font-bold uppercase tracking-wide text-slate-200">
          {trimmed.replace("### ", "")}
        </h4>
      );
    }
    if (trimmed.startsWith("- ")) {
      return (
        <p key={i} className="pl-3 text-xs leading-relaxed text-slate-300">
          <span className="mr-1.5 text-emerald-400">•</span>
          {trimmed.slice(2).replace(/\*\*/g, "")}
        </p>
      );
    }
    return (
      <p key={i} className="text-xs leading-relaxed text-slate-300">
        {trimmed.replace(/\*\*/g, "")}
      </p>
    );
  });
}

function PlaybookContent() {
  const searchParams = useSearchParams();
  const { state, upsertArticle, deleteArticle, togglePinArticle } = useTradeVault();
  const [activeView, setActiveView] = useState<"simulator" | "library">("simulator");
  const [category, setCategory] = useState<"all" | ArticleCategory>("all");
  const [market, setMarket] = useState<"all" | MarketType>("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editing, setEditing] = useState<KnowledgeArticle | null>(null);

  useEffect(() => {
    const idFromUrl = searchParams.get("id");
    if (idFromUrl && state.articles.some((a) => a.id === idFromUrl)) {
      setSelectedId(idFromUrl);
      setActiveView("library");
    }
    const tabFromUrl = searchParams.get("tab");
    if (tabFromUrl === "library" || tabFromUrl === "simulator") {
      setActiveView(tabFromUrl);
    }
  }, [searchParams, state.articles]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.articles
      .filter((a) => {
        if (category !== "all" && a.category !== category) return false;
        if (market !== "all" && a.market !== market && a.market !== "both") return false;
        if (!q) return true;
        return (
          a.title.toLowerCase().includes(q) ||
          a.summary.toLowerCase().includes(q) ||
          a.content.toLowerCase().includes(q) ||
          a.tags.some((t) => t.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  }, [state.articles, category, market, query]);

  const activeArticle = useMemo(
    () => state.articles.find((a) => a.id === selectedId) ?? filtered[0] ?? null,
    [state.articles, selectedId, filtered]
  );

  const openNewEditor = () => {
    setActiveView("library");
    setEditing({
      id: `art-${Date.now()}`,
      title: "",
      category: category === "all" ? "strategi" : category,
      market: "both",
      timeframe: "H4 / M15",
      session: "London & NY / Crypto",
      summary: "",
      content:
        "## Konsep Utama\n\n### Langkah Eksekusi\n- Tentukan bias HTF\n- Tunggu konfirmasi di area POI",
      entryRule: "",
      stopLossRule: "",
      takeProfitRule: "",
      invalidationRule: "",
      tags: ["Playbook"],
      grade: "A+",
      pinned: false,
      updatedAt: new Date().toISOString().slice(0, 10),
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) return;
    const saved: KnowledgeArticle = {
      ...editing,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    upsertArticle(saved);
    setSelectedId(saved.id);
    setEditing(null);
  };

  return (
    <div className="space-y-5">
      {/* Header + Mode Switcher */}
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-100">
            Teknikal, Strategi Entry & Playbook
          </h1>
          <p className="text-xs text-slate-400">
            Pelajari alur entry hingga TP lewat simulasi candle step-by-step, dan kelola SOP
            pribadi kamu.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border border-slate-800 bg-[#0e131c] p-1 text-xs">
            <button
              onClick={() => setActiveView("simulator")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 font-semibold transition ${
                activeView === "simulator"
                  ? "bg-emerald-500 text-slate-950"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <PlayCircle className="h-3.5 w-3.5" />
              Simulasi Strategi (Interaktif)
            </button>
            <button
              onClick={() => setActiveView("library")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 font-semibold transition ${
                activeView === "library"
                  ? "bg-emerald-500 text-slate-950"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Library className="h-3.5 w-3.5" />
              Playbook Pribadi ({state.articles.length})
            </button>
          </div>

          <button
            onClick={openNewEditor}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
          >
            <Plus className="h-4 w-4" />
            Tambah SOP
          </button>
        </div>
      </div>

      {/* TAB 1: INTERACTIVE STRATEGY & ENTRY SIMULATOR */}
      {activeView === "simulator" ? (
        <TradeStrategySimulator />
      ) : (
        /* TAB 2: PERSONAL PLAYBOOK LIBRARY (CRUD) */
        <>
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-800/90 bg-[#0e131c] p-3.5 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.value}
                  onClick={() => setCategory(cat.value)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                    category === cat.value
                      ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40"
                      : "bg-[#090d14] text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <select
                value={market}
                onChange={(e) => setMarket(e.target.value as "all" | MarketType)}
                className="rounded-xl border border-slate-800 bg-[#090d14] px-3 py-1.5 text-xs text-slate-200 outline-none focus:border-emerald-500"
              >
                {MARKET_FILTERS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>

              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter judul atau tag..."
                  className="w-full rounded-xl border border-slate-800 bg-[#090d14] py-1.5 pl-8 pr-3 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-emerald-500 sm:w-52"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="space-y-2.5 lg:col-span-5">
              {filtered.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-800 bg-[#0e131c] p-8 text-center text-xs text-slate-500">
                  Tidak ada materi yang cocok dengan filter ini.
                </div>
              ) : (
                filtered.map((art) => {
                  const selected = activeArticle?.id === art.id;
                  return (
                    <button
                      key={art.id}
                      onClick={() => setSelectedId(art.id)}
                      className={`w-full rounded-2xl border p-4 text-left transition ${
                        selected
                          ? "border-emerald-500/50 bg-emerald-500/5 shadow-sm"
                          : "border-slate-800/90 bg-[#0e131c] hover:border-slate-700"
                      }`}
                    >
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] uppercase text-emerald-300">
                            {art.category}
                          </span>
                          <span className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] uppercase text-slate-400">
                            {art.market === "both" ? "FX + CR" : art.market}
                          </span>
                          {art.pinned && <Pin className="h-3 w-3 text-amber-400" />}
                        </div>
                        <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-400">
                          {art.grade}
                        </span>
                      </div>
                      <h3 className="text-sm font-semibold text-slate-100">{art.title}</h3>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-400">{art.summary}</p>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {art.tags.slice(0, 4).map((t) => (
                          <span
                            key={t}
                            className="rounded-md border border-slate-800 bg-[#090d14] px-2 py-0.5 text-[10px] text-slate-400"
                          >
                            #{t}
                          </span>
                        ))}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            <div className="lg:col-span-7">
              {activeArticle ? (
                <div className="sticky top-20 rounded-2xl border border-slate-800/90 bg-[#0e131c] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-4">
                    <div>
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-emerald-400">
                          {activeArticle.category}
                        </span>
                        <span className="rounded-md border border-slate-800 bg-[#090d14] px-2 py-0.5 font-mono text-[10px] text-slate-300">
                          TF: {activeArticle.timeframe}
                        </span>
                        <span className="rounded-md border border-slate-800 bg-[#090d14] px-2 py-0.5 font-mono text-[10px] text-slate-300">
                          Sesi: {activeArticle.session}
                        </span>
                      </div>
                      <h2 className="text-lg font-bold text-slate-100">{activeArticle.title}</h2>
                      <p className="mt-1 text-xs text-slate-400">{activeArticle.summary}</p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => togglePinArticle(activeArticle.id)}
                        className={`rounded-lg border p-2 transition ${
                          activeArticle.pinned
                            ? "border-amber-500/40 bg-amber-500/15 text-amber-300"
                            : "border-slate-800 bg-[#090d14] text-slate-400 hover:text-slate-200"
                        }`}
                        title="Pin ke Dashboard"
                      >
                        <Pin className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => setEditing(activeArticle)}
                        className="rounded-lg border border-slate-800 bg-[#090d14] p-2 text-slate-400 hover:border-slate-700 hover:text-slate-100"
                        title="Edit Materi"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          deleteArticle(activeArticle.id);
                          setSelectedId(null);
                        }}
                        className="rounded-lg border border-slate-800 bg-[#090d14] p-2 text-slate-400 hover:border-rose-500/40 hover:text-rose-400"
                        title="Hapus Materi"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {(activeArticle.entryRule ||
                    activeArticle.stopLossRule ||
                    activeArticle.takeProfitRule ||
                    activeArticle.invalidationRule) && (
                    <div className="my-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {activeArticle.entryRule && (
                        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3">
                          <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400">
                            <LogIn className="h-3.5 w-3.5" /> Aturan Entry
                          </div>
                          <p className="text-xs text-slate-200">{activeArticle.entryRule}</p>
                        </div>
                      )}
                      {activeArticle.stopLossRule && (
                        <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-3">
                          <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-rose-400">
                            <ShieldCheck className="h-3.5 w-3.5" /> Stop Loss
                          </div>
                          <p className="text-xs text-slate-200">{activeArticle.stopLossRule}</p>
                        </div>
                      )}
                      {activeArticle.takeProfitRule && (
                        <div className="rounded-xl border border-sky-500/20 bg-sky-500/5 p-3">
                          <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-sky-400">
                            <Target className="h-3.5 w-3.5" /> Take Profit
                          </div>
                          <p className="text-xs text-slate-200">{activeArticle.takeProfitRule}</p>
                        </div>
                      )}
                      {activeArticle.invalidationRule && (
                        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3">
                          <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-amber-400">
                            <AlertOctagon className="h-3.5 w-3.5" /> Invalidasi Setup
                          </div>
                          <p className="text-xs text-slate-200">{activeArticle.invalidationRule}</p>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="mt-4 space-y-1.5 rounded-xl border border-slate-800/80 bg-[#090d14] p-4">
                    {renderFormattedText(activeArticle.content)}
                  </div>

                  <div className="mt-4 flex items-center justify-between text-[11px] text-slate-500">
                    <div className="flex flex-wrap gap-1.5">
                      {activeArticle.tags.map((t) => (
                        <span key={t} className="font-mono text-slate-400">
                          #{t}
                        </span>
                      ))}
                    </div>
                    <span>Update: {activeArticle.updatedAt}</span>
                  </div>
                </div>
              ) : (
                <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-[#0e131c] text-slate-500">
                  <BookOpen className="mb-2 h-8 w-8 opacity-40" />
                  <p className="text-xs">Pilih salah satu materi atau buat strategi baru.</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* Add / Edit Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setEditing(null)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-800 bg-[#0e131c] p-5 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-100">
                {state.articles.some((a) => a.id === editing.id)
                  ? "Edit Materi / Playbook"
                  : "Tambah Materi / Playbook Baru"}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs text-slate-400">Judul Materi / Strategi</label>
                <input
                  required
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  placeholder="Contoh: Strategi Breakout London XAUUSD"
                  className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-3 py-2 text-sm text-slate-100 outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Kategori</label>
                  <select
                    value={editing.category}
                    onChange={(e) =>
                      setEditing({ ...editing, category: e.target.value as ArticleCategory })
                    }
                    className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-2.5 py-2 text-xs text-slate-100 outline-none"
                  >
                    <option value="analisis">Analisis</option>
                    <option value="teknik">Teknik</option>
                    <option value="strategi">Strategi</option>
                    <option value="cara">Cara / SOP</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Market</label>
                  <select
                    value={editing.market}
                    onChange={(e) =>
                      setEditing({ ...editing, market: e.target.value as MarketType })
                    }
                    className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-2.5 py-2 text-xs text-slate-100 outline-none"
                  >
                    <option value="both">Forex + Crypto</option>
                    <option value="forex">Forex</option>
                    <option value="crypto">Crypto</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Timeframe</label>
                  <input
                    value={editing.timeframe}
                    onChange={(e) => setEditing({ ...editing, timeframe: e.target.value })}
                    className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-2.5 py-2 text-xs text-slate-100 outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Grade Setup</label>
                  <select
                    value={editing.grade}
                    onChange={(e) =>
                      setEditing({ ...editing, grade: e.target.value as "A+" | "A" | "B" })
                    }
                    className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-2.5 py-2 text-xs text-slate-100 outline-none"
                  >
                    <option value="A+">A+</option>
                    <option value="A">A</option>
                    <option value="B">B</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">Ringkasan Singkat</label>
                <input
                  value={editing.summary}
                  onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
                  placeholder="Inti dari teknik/strategi ini dalam 1-2 kalimat"
                  className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-3 py-2 text-xs text-slate-100 outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-emerald-400">Aturan Entry</label>
                  <input
                    value={editing.entryRule ?? ""}
                    onChange={(e) => setEditing({ ...editing, entryRule: e.target.value })}
                    className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-3 py-2 text-xs text-slate-100 outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-rose-400">Aturan Stop Loss</label>
                  <input
                    value={editing.stopLossRule ?? ""}
                    onChange={(e) => setEditing({ ...editing, stopLossRule: e.target.value })}
                    className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-3 py-2 text-xs text-slate-100 outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-sky-400">Aturan Take Profit</label>
                  <input
                    value={editing.takeProfitRule ?? ""}
                    onChange={(e) => setEditing({ ...editing, takeProfitRule: e.target.value })}
                    className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-3 py-2 text-xs text-slate-100 outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-amber-400">Invalidasi Setup</label>
                  <input
                    value={editing.invalidationRule ?? ""}
                    onChange={(e) => setEditing({ ...editing, invalidationRule: e.target.value })}
                    className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-3 py-2 text-xs text-slate-100 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Isi Lengkap (Mendukung heading ## / ### dan bullet -)
                </label>
                <textarea
                  rows={7}
                  value={editing.content}
                  onChange={(e) => setEditing({ ...editing, content: e.target.value })}
                  className="w-full rounded-xl border border-slate-800 bg-[#090d14] p-3 font-mono text-xs text-slate-100 outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Tags (pisahkan dengan koma)
                </label>
                <input
                  value={editing.tags.join(", ")}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      tags: e.target.value
                        .split(",")
                        .map((t) => t.trim())
                        .filter(Boolean),
                    })
                  }
                  className="w-full rounded-xl border border-slate-800 bg-[#090d14] px-3 py-2 text-xs text-slate-100 outline-none"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
              >
                Batal
              </button>
              <button
                type="submit"
                className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
              >
                Simpan Materi
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default function PlaybookPage() {
  return (
    <Suspense
      fallback={<div className="py-12 text-center text-xs text-slate-500">Memuat Playbook...</div>}
    >
      <PlaybookContent />
    </Suspense>
  );
}
