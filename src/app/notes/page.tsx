"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Plus, Pin, Trash2, Search, NotebookPen } from "lucide-react";
import { useTradeVault } from "@/context/TradeVaultContext";
import { MarketType, PersonalNote } from "@/types/trading";

const FOLDERS: ("all" | PersonalNote["folder"])[] = [
  "all",
  "Daily Outlook",
  "Ide Setup",
  "Evaluasi Mingguan",
  "Psikologi",
];

function NotesContent() {
  const searchParams = useSearchParams();
  const { state, upsertNote, deleteNote, togglePinNote } = useTradeVault();
  const [folder, setFolder] = useState<"all" | PersonalNote["folder"]>("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(state.notes[0]?.id ?? null);

  useEffect(() => {
    const id = searchParams.get("id");
    if (id && state.notes.some((n) => n.id === id)) {
      setSelectedId(id);
    }
  }, [searchParams, state.notes]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.notes
      .filter((n) => {
        if (folder !== "all" && n.folder !== folder) return false;
        if (!q) return true;
        return (
          n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q) ||
          n.tags.some((t) => t.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  }, [state.notes, folder, query]);

  const activeNote = useMemo(
    () => state.notes.find((n) => n.id === selectedId) ?? filtered[0] ?? null,
    [state.notes, selectedId, filtered]
  );

  const createNote = () => {
    const fresh: PersonalNote = {
      id: `note-${Date.now()}`,
      title: "Catatan Trading Baru",
      folder: folder === "all" ? "Daily Outlook" : folder,
      market: "both",
      content: "### Rencana Hari Ini\n- Pair fokus:\n- Level kunci:\n- Skenario invalidasi:\n",
      tags: ["Catatan"],
      pinned: false,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    upsertNote(fresh);
    setSelectedId(fresh.id);
  };

  const updateActive = (patch: Partial<PersonalNote>) => {
    if (!activeNote) return;
    upsertNote({
      ...activeNote,
      ...patch,
      updatedAt: new Date().toISOString().slice(0, 10),
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-100">Catatan Pribadi (Trading Vault)</h1>
          <p className="text-xs text-slate-400">
            Tulis Daily Outlook, ide setup, evaluasi mingguan, dan refleksi psikologi. Otomatis
            tersimpan saat mengetik.
          </p>
        </div>
        <button
          onClick={createNote}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
        >
          <Plus className="h-4 w-4" />
          Catatan Baru
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-800/90 bg-[#0e131c] p-3.5 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {FOLDERS.map((f) => (
            <button
              key={f}
              onClick={() => setFolder(f)}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                folder === f
                  ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40"
                  : "bg-[#090d14] text-slate-400 hover:text-slate-200"
              }`}
            >
              {f === "all" ? "Semua Folder" : f}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari catatan..."
            className="w-full rounded-xl border border-slate-800 bg-[#090d14] py-1.5 pl-8 pr-3 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-emerald-500 sm:w-52"
          />
        </div>
      </div>

      {/* Split Editor */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-4">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-800 bg-[#0e131c] p-8 text-center text-xs text-slate-500">
              Belum ada catatan di folder ini.
            </div>
          ) : (
            filtered.map((n) => {
              const selected = activeNote?.id === n.id;
              return (
                <button
                  key={n.id}
                  onClick={() => setSelectedId(n.id)}
                  className={`w-full rounded-2xl border p-3.5 text-left transition ${
                    selected
                      ? "border-emerald-500/50 bg-emerald-500/5"
                      : "border-slate-800/90 bg-[#0e131c] hover:border-slate-700"
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
                      {n.folder}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {n.pinned && <Pin className="h-3 w-3 text-amber-400" />}
                      <span className="font-mono text-[10px] text-slate-500">{n.updatedAt}</span>
                    </div>
                  </div>
                  <p className="text-xs font-semibold text-slate-100">{n.title || "Tanpa Judul"}</p>
                  <p className="mt-1 line-clamp-2 text-[11px] text-slate-400">{n.content}</p>
                </button>
              );
            })
          )}
        </div>

        <div className="lg:col-span-8">
          {activeNote ? (
            <div className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={activeNote.folder}
                    onChange={(e) =>
                      updateActive({ folder: e.target.value as PersonalNote["folder"] })
                    }
                    className="rounded-lg border border-slate-800 bg-[#090d14] px-2.5 py-1 text-xs text-slate-200 outline-none"
                  >
                    <option value="Daily Outlook">Daily Outlook</option>
                    <option value="Ide Setup">Ide Setup</option>
                    <option value="Evaluasi Mingguan">Evaluasi Mingguan</option>
                    <option value="Psikologi">Psikologi</option>
                  </select>
                  <select
                    value={activeNote.market}
                    onChange={(e) => updateActive({ market: e.target.value as MarketType })}
                    className="rounded-lg border border-slate-800 bg-[#090d14] px-2.5 py-1 text-xs text-slate-200 outline-none"
                  >
                    <option value="both">Forex + Crypto</option>
                    <option value="forex">Forex</option>
                    <option value="crypto">Crypto</option>
                  </select>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-[10px] text-emerald-400">Autosave Aktif</span>
                  <button
                    onClick={() => togglePinNote(activeNote.id)}
                    className={`rounded-lg border p-1.5 ${
                      activeNote.pinned
                        ? "border-amber-500/40 bg-amber-500/15 text-amber-300"
                        : "border-slate-800 bg-[#090d14] text-slate-400"
                    }`}
                    title="Pin Catatan"
                  >
                    <Pin className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      deleteNote(activeNote.id);
                      setSelectedId(null);
                    }}
                    className="rounded-lg border border-slate-800 bg-[#090d14] p-1.5 text-slate-400 hover:border-rose-500/40 hover:text-rose-400"
                    title="Hapus Catatan"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <input
                value={activeNote.title}
                onChange={(e) => updateActive({ title: e.target.value })}
                placeholder="Judul catatan..."
                className="mb-3 w-full bg-transparent text-lg font-bold text-slate-100 placeholder-slate-600 outline-none"
              />

              <textarea
                rows={13}
                value={activeNote.content}
                onChange={(e) => updateActive({ content: e.target.value })}
                placeholder="Tulis rencana analisa, outlook market, atau evaluasi di sini..."
                className="w-full rounded-xl border border-slate-800 bg-[#090d14] p-4 font-mono text-xs leading-relaxed text-slate-200 placeholder-slate-600 outline-none focus:border-emerald-500"
              />

              <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <input
                  value={activeNote.tags.join(", ")}
                  onChange={(e) =>
                    updateActive({
                      tags: e.target.value
                        .split(",")
                        .map((t) => t.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="Tags (pisahkan dengan koma, misal: XAUUSD, BTC, FOMO)"
                  className="w-full rounded-lg border border-slate-800 bg-[#090d14] px-3 py-1.5 text-xs text-slate-300 outline-none sm:w-80"
                />
                <span className="text-[11px] text-slate-500">
                  Terakhir diubah: {activeNote.updatedAt}
                </span>
              </div>
            </div>
          ) : (
            <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-[#0e131c] text-slate-500">
              <NotebookPen className="mb-2 h-8 w-8 opacity-40" />
              <p className="text-xs">Pilih catatan atau klik &ldquo;Catatan Baru&rdquo;.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function NotesPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-xs text-slate-500">Memuat Catatan...</div>}>
      <NotesContent />
    </Suspense>
  );
}
