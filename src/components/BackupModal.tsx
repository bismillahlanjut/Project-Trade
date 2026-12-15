"use client";

import React, { useRef, useState } from "react";
import {
  Download,
  Upload,
  RotateCcw,
  X,
  HardDrive,
  CheckCircle2,
  AlertTriangle,
  Smartphone,
} from "lucide-react";
import { useTradeVault } from "@/context/TradeVaultContext";

interface BackupModalProps {
  open: boolean;
  onClose: () => void;
}

export function BackupModal({ open, onClose }: BackupModalProps) {
  const { state, exportBackup, importBackup, resetToDemo, storageSizeKb, updateSettings } =
    useTradeVault();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!open) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importBackup(text);
    setFeedback({ ok: res.ok, text: res.message });
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-slate-800 bg-[#0e131c] p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <HardDrive className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-100">
                Backup Lokal & Pengaturan Akun
              </h2>
              <p className="text-xs text-slate-400">
                Data tersimpan otomatis di browser ({storageSizeKb} KB terpakai)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Account quick settings */}
        <div className="mb-4 rounded-xl border border-slate-800/90 bg-[#090d14] p-3.5">
          <p className="mb-2.5 text-xs font-medium uppercase tracking-wider text-slate-400">
            Modal Default (Untuk Kalkulator & Dashboard)
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">Modal Forex ($)</label>
              <input
                type="number"
                value={state.settings.forexBalance}
                onChange={(e) =>
                  updateSettings({ forexBalance: Math.max(0, Number(e.target.value)) })
                }
                className="w-full rounded-lg border border-slate-800 bg-[#0e131c] px-2.5 py-1.5 font-mono text-sm text-slate-100 outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">Modal Crypto ($)</label>
              <input
                type="number"
                value={state.settings.cryptoBalance}
                onChange={(e) =>
                  updateSettings({ cryptoBalance: Math.max(0, Number(e.target.value)) })
                }
                className="w-full rounded-lg border border-slate-800 bg-[#0e131c] px-2.5 py-1.5 font-mono text-sm text-slate-100 outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">Default Risk (%)</label>
              <input
                type="number"
                step="0.25"
                value={state.settings.defaultRiskPct}
                onChange={(e) =>
                  updateSettings({ defaultRiskPct: Math.max(0.1, Number(e.target.value)) })
                }
                className="w-full rounded-lg border border-slate-800 bg-[#0e131c] px-2.5 py-1.5 font-mono text-sm text-slate-100 outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Tip sync PC & Mobile */}
        <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-slate-800 bg-slate-900/50 p-3 text-xs text-slate-300">
          <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <p>
            <span className="font-medium text-slate-100">Tips pindah data PC ↔ HP:</span> Klik{" "}
            <span className="text-emerald-400">Export JSON</span> di PC, kirim file ke HP (misal via
            WhatsApp/Telegram Saved Messages), lalu klik{" "}
            <span className="text-sky-400">Import JSON</span> di HP.
          </p>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            onClick={() => {
              exportBackup();
              setFeedback({
                ok: true,
                text: "File backup JSON berhasil diunduh ke perangkat kamu.",
              });
            }}
            className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
          >
            <Download className="h-4 w-4" />
            Export Backup JSON
          </button>

          <button
            onClick={() => fileRef.current?.click()}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2.5 text-sm font-semibold text-slate-100 transition hover:border-slate-600 hover:bg-slate-800"
          >
            <Upload className="h-4 w-4 text-sky-400" />
            Import Backup JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {feedback && (
          <div
            className={`mt-3 flex items-center gap-2 rounded-xl border px-3 py-2 text-xs ${
              feedback.ok
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                : "border-rose-500/30 bg-rose-500/10 text-rose-300"
            }`}
          >
            {feedback.ok ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Reset */}
        <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-3">
          <span className="text-xs text-slate-500">
            Total: {state.articles.length} materi · {state.journal.length} trade ·{" "}
            {state.notes.length} catatan
          </span>
          {!confirmReset ? (
            <button
              onClick={() => setConfirmReset(true)}
              className="flex items-center gap-1.5 text-xs text-slate-400 transition hover:text-rose-400"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset ke Data Awal
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  resetToDemo();
                  setConfirmReset(false);
                  setFeedback({ ok: true, text: "Semua data telah dikembalikan ke template awal." });
                }}
                className="rounded-lg bg-rose-500/20 px-2.5 py-1 text-xs font-medium text-rose-300 hover:bg-rose-500/30"
              >
                Ya, Reset
              </button>
              <button
                onClick={() => setConfirmReset(false)}
                className="text-xs text-slate-400 hover:text-slate-200"
              >
                Batal
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
