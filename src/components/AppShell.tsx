"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  Globe2,
  CandlestickChart,
  Calculator,
  History,
  NotebookPen,
  Search,
  HardDrive,
  Menu,
  X,
  Activity,
  LineChart,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { CommandPalette } from "./CommandPalette";
import { BackupModal } from "./BackupModal";
import { useTradeVault } from "@/context/TradeVaultContext";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", shortLabel: "Home", icon: LayoutDashboard },
  { href: "/charts", label: "Live Chart (XAU & BTC)", shortLabel: "Chart", icon: LineChart },
  { href: "/playbook", label: "Playbook & Teknik", shortLabel: "Playbook", icon: BookOpen },
  { href: "/patterns", label: "Pola Market & Candle", shortLabel: "Pola", icon: CandlestickChart },
  { href: "/fundamental", label: "Fundamental Hub", shortLabel: "Makro", icon: Globe2 },
  { href: "/tools", label: "Kalkulator & Checklist", shortLabel: "Tools", icon: Calculator },
  { href: "/journal", label: "Jurnal Trading", shortLabel: "Jurnal", icon: History },
  { href: "/notes", label: "Catatan Pribadi", shortLabel: "Catatan", icon: NotebookPen },
];

const MOBILE_PRIMARY = [NAV_ITEMS[0], NAV_ITEMS[1], NAV_ITEMS[2], NAV_ITEMS[5], NAV_ITEMS[6]];

interface SessionInfo {
  wibTime: string;
  session: string;
  active: boolean;
  killzone: boolean;
}

function getMarketSessionInfo(now: Date): SessionInfo {
  const utcHour = now.getUTCHours();
  const wibHour = (utcHour + 7) % 24;
  const wibTime = `${String(wibHour).padStart(2, "0")}:${String(now.getUTCMinutes()).padStart(
    2,
    "0"
  )} WIB`;
  const day = now.getUTCDay();
  const isWeekend = day === 0 || day === 6;

  if (isWeekend) {
    return {
      wibTime,
      session: "Forex Tutup · Crypto 24/7",
      active: false,
      killzone: false,
    };
  }

  const isLondon = wibHour >= 14 && wibHour < 23;
  const isNY = wibHour >= 19 || wibHour < 4;
  const isAsia = wibHour >= 6 && wibHour < 15;

  if (isLondon && isNY) {
    return { wibTime, session: "Overlap London–NY", active: true, killzone: true };
  }
  if (isLondon) {
    return { wibTime, session: "Sesi London", active: true, killzone: wibHour <= 17 };
  }
  if (isNY) {
    return {
      wibTime,
      session: "Sesi New York",
      active: true,
      killzone: wibHour >= 19 && wibHour <= 22,
    };
  }
  if (isAsia) {
    return { wibTime, session: "Sesi Asia", active: true, killzone: false };
  }
  return { wibTime, session: "Transisi Sesi · Crypto Live", active: true, killzone: false };
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { lastSavedAt } = useTradeVault();
  const [searchOpen, setSearchOpen] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sessionInfo, setSessionInfo] = useState<SessionInfo | null>(null);

  const isFullWidthPage = pathname?.startsWith("/charts");

  useEffect(() => {
    setSessionInfo(getMarketSessionInfo(new Date()));
    const id = setInterval(() => setSessionInfo(getMarketSessionInfo(new Date())), 30000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname?.startsWith(href);
  };

  return (
    <div className="min-h-screen bg-[#080b10] text-slate-100">
      {/* Desktop Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-slate-800/80 bg-[#0b0e14] transition-all duration-200 lg:flex ${
          sidebarCollapsed ? "w-[68px]" : "w-60"
        }`}
      >
        <div
          className={`flex h-14 items-center border-b border-slate-800/80 ${
            sidebarCollapsed ? "justify-center px-2" : "justify-between px-4"
          }`}
        >
          <Link href="/" className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10">
              <CandlestickChart className="h-4 w-4 text-emerald-400" />
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-bold tracking-tight text-slate-100">
                    TradeVault
                  </span>
                  <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-emerald-400">
                    FX+CR
                  </span>
                </div>
                <p className="truncate text-[10px] text-slate-500">Trading Terminal</p>
              </div>
            )}
          </Link>

          {!sidebarCollapsed && (
            <button
              onClick={() => setSidebarCollapsed(true)}
              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-800 hover:text-slate-200"
              title="Ciutkan Sidebar"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-2.5 py-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                title={sidebarCollapsed ? item.label : undefined}
                className={`flex items-center rounded-xl py-2.5 text-sm font-medium transition ${
                  sidebarCollapsed ? "justify-center px-2" : "gap-3 px-3"
                } ${
                  active
                    ? "border border-emerald-500/25 bg-emerald-500/10 text-emerald-300 shadow-sm"
                    : "border border-transparent text-slate-400 hover:bg-slate-800/60 hover:text-slate-100"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${active ? "text-emerald-400" : "text-slate-500"}`}
                />
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="space-y-1.5 border-t border-slate-800/80 p-2.5">
          {sidebarCollapsed && (
            <button
              onClick={() => setSidebarCollapsed(false)}
              className="flex w-full items-center justify-center rounded-xl border border-slate-800 bg-[#0e131c] py-2 text-slate-400 transition hover:text-slate-100"
              title="Perluas Sidebar"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          )}
          <button
            onClick={() => setBackupOpen(true)}
            title="Backup JSON & Pengaturan"
            className={`flex w-full items-center rounded-xl border border-slate-800 bg-[#0e131c] py-2 text-left transition hover:border-slate-700 hover:bg-slate-800/60 ${
              sidebarCollapsed ? "justify-center px-2" : "justify-between px-3"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <HardDrive className="h-4 w-4 shrink-0 text-emerald-400" />
              {!sidebarCollapsed && (
                <div>
                  <p className="text-xs font-semibold text-slate-200">Backup JSON</p>
                  <p className="text-[10px] text-slate-500">
                    {lastSavedAt ? `Tersimpan ${lastSavedAt}` : "Lokal di browser"}
                  </p>
                </div>
              )}
            </div>
            {!sidebarCollapsed && (
              <span className="rounded-md bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                Sync
              </span>
            )}
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div
        className={`flex min-h-screen flex-col transition-all duration-200 ${
          sidebarCollapsed ? "lg:pl-[68px]" : "lg:pl-60"
        }`}
      >
        {/* Top Utility Header */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-slate-800/80 bg-[#080b10]/95 px-4 backdrop-blur-md">
          <div className="flex items-center gap-2.5">
            <Link href="/" className="flex items-center gap-2 lg:hidden">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10">
                <CandlestickChart className="h-4 w-4 text-emerald-400" />
              </div>
              <span className="text-sm font-bold text-slate-100">TradeVault</span>
            </Link>

            {/* Live Forex/Crypto Session Indicator (client-only to avoid hydration mismatch) */}
            {sessionInfo && (
              <div className="hidden items-center gap-2 rounded-full border border-slate-800 bg-[#0e131c] px-3 py-1 text-xs sm:flex">
                <span
                  className={`h-2 w-2 rounded-full ${
                    sessionInfo.killzone
                      ? "animate-pulse bg-emerald-400"
                      : sessionInfo.active
                      ? "bg-amber-400"
                      : "bg-slate-500"
                  }`}
                />
                <span className="font-medium text-slate-200">{sessionInfo.session}</span>
                <span className="text-slate-600">·</span>
                <span className="font-mono text-slate-400">{sessionInfo.wibTime}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 rounded-xl border border-slate-800 bg-[#0e131c] px-3 py-1.5 text-xs text-slate-400 transition hover:border-slate-700 hover:text-slate-200"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Cari materi, pola, pair...</span>
              <kbd className="hidden rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 md:inline">
                Ctrl K
              </kbd>
            </button>

            <button
              onClick={() => setBackupOpen(true)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-[#0e131c] px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-emerald-500/40 hover:text-emerald-300 lg:hidden"
              title="Backup & Pengaturan"
            >
              <HardDrive className="h-3.5 w-3.5 text-emerald-400" />
            </button>

            <button
              onClick={() => setMobileMenuOpen(true)}
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-800 bg-[#0e131c] text-slate-300 lg:hidden"
              aria-label="Menu Lainnya"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Page Content — Full Edge-to-Edge on /charts, Centered Max-Width elsewhere */}
        <main
          className={
            isFullWidthPage
              ? "flex-1 p-2 pb-20 lg:p-3 lg:pb-3"
              : "flex-1 px-4 py-5 pb-24 lg:px-7 lg:py-6 lg:pb-10"
          }
        >
          <div className={isFullWidthPage ? "h-full w-full" : "mx-auto w-full max-w-7xl"}>
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-slate-800/90 bg-[#0b0e14]/95 px-2 pt-1.5 backdrop-blur-md lg:hidden">
        <div className="grid grid-cols-5 gap-1">
          {MOBILE_PRIMARY.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-medium transition ${
                  active ? "text-emerald-400" : "text-slate-500 hover:text-slate-300"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.shortLabel}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Mobile Drawer for All Pages */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="ml-auto flex h-full w-72 flex-col border-l border-slate-800 bg-[#0b0e14] p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-emerald-400" />
                <span className="text-sm font-semibold text-slate-100">Semua Modul</span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {sessionInfo && (
              <div className="mb-3 rounded-xl border border-slate-800 bg-[#0e131c] px-3 py-2 text-xs">
                <p className="text-slate-400">Status Sesi Sekarang</p>
                <p className="mt-0.5 font-semibold text-emerald-400">
                  {sessionInfo.session} ({sessionInfo.wibTime})
                </p>
              </div>
            )}

            <div className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${
                      active
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "text-slate-300 hover:bg-slate-800/70"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>

            <div className="mt-auto border-t border-slate-800 pt-3">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setBackupOpen(true);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500/15 px-3 py-2.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
              >
                <HardDrive className="h-4 w-4" />
                Export / Import Backup JSON
              </button>
            </div>
          </div>
        </div>
      )}

      <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
      <BackupModal open={backupOpen} onClose={() => setBackupOpen(false)} />
    </div>
  );
}
