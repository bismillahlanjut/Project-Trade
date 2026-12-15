"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  AccountSettings,
  ChecklistItem,
  FundamentalItem,
  JournalEntry,
  KnowledgeArticle,
  PersonalNote,
  TradeVaultState,
} from "@/types/trading";
import { SEED_STATE } from "@/data/seedData";

const STORAGE_KEY = "tradevault_state_v1";

interface TradeVaultContextValue {
  state: TradeVaultState;
  hydrated: boolean;
  lastSavedAt: string | null;
  // Articles (Analisis, Teknik, Strategi, Cara)
  upsertArticle: (article: KnowledgeArticle) => void;
  deleteArticle: (id: string) => void;
  togglePinArticle: (id: string) => void;
  // Fundamentals
  upsertFundamental: (item: FundamentalItem) => void;
  deleteFundamental: (id: string) => void;
  // Pattern personal notes
  updatePatternNote: (id: string, note: string) => void;
  // Checklist
  addChecklistItem: (item: ChecklistItem) => void;
  deleteChecklistItem: (id: string) => void;
  // Journal
  upsertJournal: (entry: JournalEntry) => void;
  deleteJournal: (id: string) => void;
  clearJournal: () => void;
  // Notes
  upsertNote: (note: PersonalNote) => void;
  deleteNote: (id: string) => void;
  togglePinNote: (id: string) => void;
  // Settings
  updateSettings: (partial: Partial<AccountSettings>) => void;
  // Backup & Restore
  exportBackup: () => void;
  importBackup: (jsonText: string) => { ok: boolean; message: string };
  resetToDemo: () => void;
  storageSizeKb: number;
}

const TradeVaultContext = createContext<TradeVaultContextValue | null>(null);

export function TradeVaultProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<TradeVaultState>(SEED_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [storageSizeKb, setStorageSizeKb] = useState<number>(0);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<TradeVaultState>;
        setState({
          ...SEED_STATE,
          ...parsed,
          settings: { ...SEED_STATE.settings, ...(parsed.settings ?? {}) },
          articles: Array.isArray(parsed.articles) ? parsed.articles : SEED_STATE.articles,
          fundamentals: Array.isArray(parsed.fundamentals)
            ? parsed.fundamentals
            : SEED_STATE.fundamentals,
          patterns: Array.isArray(parsed.patterns) ? parsed.patterns : SEED_STATE.patterns,
          checklist: Array.isArray(parsed.checklist) ? parsed.checklist : SEED_STATE.checklist,
          journal: Array.isArray(parsed.journal) ? parsed.journal : SEED_STATE.journal,
          notes: Array.isArray(parsed.notes) ? parsed.notes : SEED_STATE.notes,
        });
        setStorageSizeKb(Math.round((new Blob([raw]).size / 1024) * 10) / 10);
      }
    } catch (err) {
      console.error("Failed to read TradeVault localStorage:", err);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const serialized = JSON.stringify(state);
      localStorage.setItem(STORAGE_KEY, serialized);
      setStorageSizeKb(Math.round((new Blob([serialized]).size / 1024) * 10) / 10);
      setLastSavedAt(
        new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
      );
    } catch (err) {
      console.error("Failed to save TradeVault localStorage:", err);
    }
  }, [state, hydrated]);

  const upsertArticle = useCallback((article: KnowledgeArticle) => {
    setState((prev) => {
      const exists = prev.articles.some((a) => a.id === article.id);
      return {
        ...prev,
        articles: exists
          ? prev.articles.map((a) => (a.id === article.id ? article : a))
          : [article, ...prev.articles],
      };
    });
  }, []);

  const deleteArticle = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      articles: prev.articles.filter((a) => a.id !== id),
    }));
  }, []);

  const togglePinArticle = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      articles: prev.articles.map((a) =>
        a.id === id ? { ...a, pinned: !a.pinned } : a
      ),
    }));
  }, []);

  const upsertFundamental = useCallback((item: FundamentalItem) => {
    setState((prev) => {
      const exists = prev.fundamentals.some((f) => f.id === item.id);
      return {
        ...prev,
        fundamentals: exists
          ? prev.fundamentals.map((f) => (f.id === item.id ? item : f))
          : [item, ...prev.fundamentals],
      };
    });
  }, []);

  const deleteFundamental = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      fundamentals: prev.fundamentals.filter((f) => f.id !== id),
    }));
  }, []);

  const updatePatternNote = useCallback((id: string, note: string) => {
    setState((prev) => ({
      ...prev,
      patternNotes: {
        ...(prev.patternNotes ?? {}),
        [id]: note,
      },
      patterns: prev.patterns.map((p) =>
        p.id === id ? { ...p, personalNote: note } : p
      ),
    }));
  }, []);

  const addChecklistItem = useCallback((item: ChecklistItem) => {
    setState((prev) => ({
      ...prev,
      checklist: [...prev.checklist, item],
    }));
  }, []);

  const deleteChecklistItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      checklist: prev.checklist.filter((c) => c.id !== id),
    }));
  }, []);

  const upsertJournal = useCallback((entry: JournalEntry) => {
    setState((prev) => {
      const exists = prev.journal.some((j) => j.id === entry.id);
      return {
        ...prev,
        journal: exists
          ? prev.journal.map((j) => (j.id === entry.id ? entry : j))
          : [entry, ...prev.journal],
      };
    });
  }, []);

  const deleteJournal = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      journal: prev.journal.filter((j) => j.id !== id),
    }));
  }, []);

  const clearJournal = useCallback(() => {
    setState((prev) => ({ ...prev, journal: [] }));
  }, []);

  const upsertNote = useCallback((note: PersonalNote) => {
    setState((prev) => {
      const exists = prev.notes.some((n) => n.id === note.id);
      return {
        ...prev,
        notes: exists
          ? prev.notes.map((n) => (n.id === note.id ? note : n))
          : [note, ...prev.notes],
      };
    });
  }, []);

  const deleteNote = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== id),
    }));
  }, []);

  const togglePinNote = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.map((n) =>
        n.id === id ? { ...n, pinned: !n.pinned } : n
      ),
    }));
  }, []);

  const updateSettings = useCallback((partial: Partial<AccountSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...partial },
    }));
  }, []);

  const exportBackup = useCallback(() => {
    const payload: TradeVaultState = {
      ...state,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const stamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `tradevault-backup-${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }, [state]);

  const importBackup = useCallback(
    (jsonText: string): { ok: boolean; message: string } => {
      try {
        const parsed = JSON.parse(jsonText) as Partial<TradeVaultState>;
        if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.articles)) {
          return {
            ok: false,
            message: "Format file tidak valid. Pastikan file berasal dari Export TradeVault.",
          };
        }
        setState({
          ...SEED_STATE,
          ...parsed,
          settings: { ...SEED_STATE.settings, ...(parsed.settings ?? {}) },
          articles: parsed.articles,
          fundamentals: Array.isArray(parsed.fundamentals)
            ? parsed.fundamentals
            : SEED_STATE.fundamentals,
          patterns: Array.isArray(parsed.patterns) ? parsed.patterns : SEED_STATE.patterns,
          checklist: Array.isArray(parsed.checklist) ? parsed.checklist : SEED_STATE.checklist,
          journal: Array.isArray(parsed.journal) ? parsed.journal : [],
          notes: Array.isArray(parsed.notes) ? parsed.notes : [],
        });
        return {
          ok: true,
          message: `Berhasil memuat backup (${parsed.articles.length} materi, ${
            parsed.journal?.length ?? 0
          } jurnal, ${parsed.notes?.length ?? 0} catatan).`,
        };
      } catch {
        return {
          ok: false,
          message: "Gagal membaca JSON. Pastikan isi file tidak rusak.",
        };
      }
    },
    []
  );

  const resetToDemo = useCallback(() => {
    setState(SEED_STATE);
  }, []);

  return (
    <TradeVaultContext.Provider
      value={{
        state,
        hydrated,
        lastSavedAt,
        upsertArticle,
        deleteArticle,
        togglePinArticle,
        upsertFundamental,
        deleteFundamental,
        updatePatternNote,
        addChecklistItem,
        deleteChecklistItem,
        upsertJournal,
        deleteJournal,
        clearJournal,
        upsertNote,
        deleteNote,
        togglePinNote,
        updateSettings,
        exportBackup,
        importBackup,
        resetToDemo,
        storageSizeKb,
      }}
    >
      {children}
    </TradeVaultContext.Provider>
  );
}

export function useTradeVault() {
  const ctx = useContext(TradeVaultContext);
  if (!ctx) {
    throw new Error("useTradeVault must be used within TradeVaultProvider");
  }
  return ctx;
}
