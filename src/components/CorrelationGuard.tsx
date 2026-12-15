"use client";

import React, { useMemo, useState } from "react";
import { ShieldAlert, CheckCircle2, RotateCcw, ArrowLeftRight } from "lucide-react";

type Dir = "NONE" | "BUY" | "SELL";

interface PairMeta {
  pair: string;
  label: string;
  market: "forex" | "crypto";
  // +1 means BUYING this pair bets on USD STRENGTH (e.g. BUY USDJPY = +1 USD)
  // -1 means BUYING this pair bets on USD WEAKNESS (e.g. BUY EURUSD or BUY XAUUSD = -1 USD)
  usdBeta: number;
  // +1 means BUYING this pair bets on Crypto Risk-On
  cryptoBeta: number;
}

const PAIRS: PairMeta[] = [
  { pair: "XAUUSD", label: "Gold / USD", market: "forex", usdBeta: -1, cryptoBeta: 0 },
  { pair: "EURUSD", label: "Euro / USD", market: "forex", usdBeta: -1, cryptoBeta: 0 },
  { pair: "GBPUSD", label: "Pound / USD", market: "forex", usdBeta: -1, cryptoBeta: 0 },
  { pair: "AUDUSD", label: "Aussie / USD", market: "forex", usdBeta: -1, cryptoBeta: 0 },
  { pair: "USDJPY", label: "USD / Yen", market: "forex", usdBeta: 1, cryptoBeta: 0 },
  { pair: "USDCHF", label: "USD / Franc", market: "forex", usdBeta: 1, cryptoBeta: 0 },
  { pair: "BTCUSDT", label: "Bitcoin", market: "crypto", usdBeta: -0.5, cryptoBeta: 1 },
  { pair: "ETHUSDT", label: "Ethereum", market: "crypto", usdBeta: -0.5, cryptoBeta: 1 },
  { pair: "SOLUSDT", label: "Solana", market: "crypto", usdBeta: -0.5, cryptoBeta: 1 },
];

const KEY_CORRELATIONS = [
  {
    pairA: "XAUUSD",
    pairB: "DXY (US Dollar Index)",
    score: "-0.85 (Berlawanan Kuat)",
    positive: false,
    note: "Saat DXY naik menembus resistance, XAUUSD cenderung tertekan turun. Selalu cek DXY sebelum entry Gold!",
  },
  {
    pairA: "XAUUSD",
    pairB: "US10Y (Yield Obligasi AS)",
    score: "-0.78 (Berlawanan)",
    positive: false,
    note: "Yield obligasi AS melonjak pasca data CPI/NFP biasanya memicu tekanan jual awal pada emas.",
  },
  {
    pairA: "EURUSD",
    pairB: "GBPUSD",
    score: "+0.88 (Searah Sangat Kuat)",
    positive: true,
    note: "Jangan buka BUY EURUSD 1% dan BUY GBPUSD 1% bersamaan tanpa sadar — risiko efektifmu langsung 2%!",
  },
  {
    pairA: "EURUSD",
    pairB: "USDCHF",
    score: "-0.92 (Cermin Terbalik)",
    positive: false,
    note: "BUY EURUSD hampir identik dengan SELL USDCHF. Membuka keduanya sama dengan melipatgandakan lot.",
  },
  {
    pairA: "BTCUSDT",
    pairB: "ETHUSDT / SOLUSDT",
    score: "+0.86 (Searah Sangat Kuat)",
    positive: true,
    note: "Saat BTC dump tajam, hampir seluruh altcoin turun 1.5x–2x lebih dalam. Jangan long 3 altcoin bersamaan saat BTC lemah.",
  },
  {
    pairA: "BTCUSDT",
    pairB: "USDT.D (Tether Dominance)",
    score: "-0.85 (Berlawanan Kuat)",
    positive: false,
    note: "USDT.D menembus resistance = dana keluar dari Crypto ke stablecoin (sinyal risk-off).",
  },
];

export function CorrelationGuard() {
  const [riskPerTrade, setRiskPerTrade] = useState(1);
  const [positions, setPositions] = useState<Record<string, Dir>>({
    XAUUSD: "BUY",
    EURUSD: "BUY",
  });

  const setDir = (pair: string, dir: Dir) => {
    setPositions((prev) => ({
      ...prev,
      [pair]: prev[pair] === dir ? "NONE" : dir,
    }));
  };

  const analysis = useMemo(() => {
    let usdLongCount = 0;
    let usdShortCount = 0;
    let cryptoLongCount = 0;
    let cryptoShortCount = 0;
    const activeList: { pair: string; dir: "BUY" | "SELL" }[] = [];

    for (const meta of PAIRS) {
      const dir = positions[meta.pair] ?? "NONE";
      if (dir === "NONE") continue;
      activeList.push({ pair: meta.pair, dir });
      const sign = dir === "BUY" ? 1 : -1;

      if (meta.market === "forex") {
        const usdEffect = sign * meta.usdBeta;
        if (usdEffect > 0) usdLongCount += 1;
        if (usdEffect < 0) usdShortCount += 1;
      }
      if (meta.cryptoBeta !== 0) {
        const crEffect = sign * meta.cryptoBeta;
        if (crEffect > 0) cryptoLongCount += 1;
        if (crEffect < 0) cryptoShortCount += 1;
      }
    }

    const maxUsdStack = Math.max(usdLongCount, usdShortCount);
    const maxCryptoStack = Math.max(cryptoLongCount, cryptoShortCount);
    const usdWarning = maxUsdStack >= 2;
    const cryptoWarning = maxCryptoStack >= 2;
    const hedgeConflict = usdLongCount > 0 && usdShortCount > 0;

    return {
      activeCount: activeList.length,
      usdLongCount,
      usdShortCount,
      cryptoLongCount,
      cryptoShortCount,
      maxUsdStack,
      maxCryptoStack,
      usdWarning,
      cryptoWarning,
      hedgeConflict,
      effectiveUsdRisk: maxUsdStack * riskPerTrade,
      effectiveCryptoRisk: maxCryptoStack * riskPerTrade,
    };
  }, [positions, riskPerTrade]);

  return (
    <div className="space-y-5">
      {/* Interactive Double-Risk Detector */}
      <div className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-5">
        <div className="mb-4 flex flex-col justify-between gap-3 border-b border-slate-800 pb-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-sm font-bold text-slate-100">
              Interactive Correlation Guard (Cegah Double Risk!)
            </h2>
            <p className="text-xs text-slate-400">
              Klik posisi yang sedang/akan kamu buka bersamaan untuk mendeteksi risiko USD atau
              Crypto yang bertumpuk.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-1.5 text-xs text-slate-400">
              Risk/Trade:
              <input
                type="number"
                step="0.25"
                value={riskPerTrade}
                onChange={(e) => setRiskPerTrade(Math.max(0.25, Number(e.target.value)))}
                className="w-16 rounded-lg border border-slate-800 bg-[#090d14] px-2 py-1 font-mono text-xs text-amber-300 outline-none focus:border-emerald-500"
              />
              %
            </label>
            <button
              onClick={() => setPositions({})}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-[#090d14] px-2.5 py-1 text-xs text-slate-400 hover:text-slate-200"
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          </div>
        </div>

        {/* Pair Toggle Grid */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {PAIRS.map((meta) => {
            const dir = positions[meta.pair] ?? "NONE";
            return (
              <div
                key={meta.pair}
                className={`flex items-center justify-between rounded-xl border px-3 py-2.5 transition ${
                  dir !== "NONE"
                    ? "border-emerald-500/40 bg-emerald-500/5"
                    : "border-slate-800/80 bg-[#090d14]"
                }`}
              >
                <div>
                  <span className="font-mono text-xs font-bold text-slate-100">{meta.pair}</span>
                  <p className="text-[10px] text-slate-500">{meta.label}</p>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => setDir(meta.pair, "BUY")}
                    className={`rounded-lg px-2.5 py-1 font-mono text-[10px] font-bold transition ${
                      dir === "BUY"
                        ? "bg-emerald-500 text-slate-950"
                        : "border border-slate-800 bg-[#0e131c] text-slate-400 hover:text-emerald-300"
                    }`}
                  >
                    BUY
                  </button>
                  <button
                    onClick={() => setDir(meta.pair, "SELL")}
                    className={`rounded-lg px-2.5 py-1 font-mono text-[10px] font-bold transition ${
                      dir === "SELL"
                        ? "bg-rose-500 text-white"
                        : "border border-slate-800 bg-[#0e131c] text-slate-400 hover:text-rose-300"
                    }`}
                  >
                    SELL
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Live Verdict Box */}
        <div className="mt-4 space-y-2.5">
          {analysis.activeCount === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-800 bg-[#090d14] p-3 text-center text-xs text-slate-500">
              Pilih minimal 1–2 posisi di atas untuk melihat eksposur korelasi.
            </div>
          ) : (
            <>
              {analysis.usdWarning && (
                <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs text-rose-200">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  <div>
                    <p className="font-bold text-rose-300">
                      PERINGATAN DOUBLE RISK USD! ({analysis.maxUsdStack} Posisi Berkorelasi
                      Sama)
                    </p>
                    <p className="mt-0.5 text-rose-200/90">
                      Kamu bertaruh pada arah USD yang sama di {analysis.maxUsdStack} pair
                      sekaligus. Risiko efektif USD sebenarnya adalah{" "}
                      <span className="font-mono font-bold text-white">
                        {analysis.effectiveUsdRisk.toFixed(2)}%
                      </span>
                      ! Saran pro: pilih hanya 1 setup terbaik (Grade A+) atau bagi risiko masing-masing
                      menjadi {(riskPerTrade / analysis.maxUsdStack).toFixed(2)}%.
                    </p>
                  </div>
                </div>
              )}

              {analysis.cryptoWarning && (
                <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-200">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <div>
                    <p className="font-bold text-amber-300">
                      PERINGATAN OVER-EXPOSURE CRYPTO! ({analysis.maxCryptoStack} Koin Searah)
                    </p>
                    <p className="mt-0.5">
                      BTC, ETH, dan SOL berkorelasi sangat tinggi (+0.86). Jika BTC dump tiba-tiba,
                      ketiganya bisa kena SL bersamaan — risiko efektif kamu mencapai{" "}
                      <span className="font-mono font-bold text-white">
                        {analysis.effectiveCryptoRisk.toFixed(2)}%
                      </span>
                      .
                    </p>
                  </div>
                </div>
              )}

              {analysis.hedgeConflict && (
                <div className="flex items-start gap-2.5 rounded-xl border border-sky-500/35 bg-sky-500/10 p-3 text-xs text-sky-200">
                  <ArrowLeftRight className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                  <span>
                    Catatan: Kamu membuka posisi berlawanan terhadap USD ({analysis.usdLongCount}{" "}
                    pro-USD & {analysis.usdShortCount} kontra-USD). Pastikan ini disengaja (pair
                    cross strength), bukan saling membatalkan profit + rugi spread.
                  </span>
                </div>
              )}

              {!analysis.usdWarning && !analysis.cryptoWarning && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3 text-xs text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>
                    Eksposur korelasi aman! Tidak ada penumpukan risiko berlebihan pada mata uang
                    atau sektor yang sama.
                  </span>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Reference Matrix */}
      <div className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-5">
        <h3 className="mb-3 text-sm font-bold text-slate-100">
          Peta Korelasi Kunci Forex & Crypto (Wajib Hafal)
        </h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {KEY_CORRELATIONS.map((c) => (
            <div
              key={`${c.pairA}-${c.pairB}`}
              className="rounded-xl border border-slate-800/80 bg-[#090d14] p-3.5"
            >
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-slate-100">
                  {c.pairA} ↔ {c.pairB}
                </span>
                <span
                  className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-bold ${
                    c.positive
                      ? "bg-emerald-500/15 text-emerald-400"
                      : "bg-rose-500/15 text-rose-400"
                  }`}
                >
                  {c.score}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-400">{c.note}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
