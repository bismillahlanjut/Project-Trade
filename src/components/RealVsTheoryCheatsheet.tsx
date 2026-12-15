"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Compass,
  RotateCcw,
  Sparkles,
  BookOpen,
  Zap,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

interface ComparisonRow {
  topic: string;
  theory: string;
  realMarket: string;
  proRule: string;
}

const REAL_VS_THEORY: ComparisonRow[] = [
  {
    topic: "Support & Resistance",
    theory: "Digambar sebagai 1 garis tipis persis; harga selalu memantul tepat menyentuh garis.",
    realMarket:
      "Berupa ZONA/AREA tebal. Harga sering menusuk keluar 5–25 pips dengan wick (stop-hunt) sebelum akhirnya memantul.",
    proRule:
      "Gambar SnR sebagai kotak/zona, bukan garis tipis. Jangan taruh SL tepat di ujung garis — beri ruang buffer di luar zona.",
  },
  {
    topic: "Candlestick (Engulfing / Pin Bar)",
    theory: "Asal muncul Pin Bar atau Engulfing bagus, langsung Buy/Sell di mana saja.",
    realMarket:
      "Pin Bar atau Engulfing yang muncul di tengah ruang kosong (no-man's land) atau melawan tren impulsif sangat sering gagal.",
    proRule:
      "LOKASI > POLA. Hanya ambil konfirmasi candle jika muncul tepat di Demand/Supply HTF, SBR/RBS, atau zona Premium/Discount.",
  },
  {
    topic: "Breakout & Retest",
    theory: "Begitu resistance pecah, harga langsung melesat mulus tanpa pernah kembali.",
    realMarket:
      "Mayoritas breakout pertama adalah Fakeout / Stop-Hunt (terutama di XAUUSD & Crypto) yang langsung ditarik balik tajam.",
    proRule:
      "Jangan kejar candle vertikal! Tunggu body candle close tegas menembus level, lalu masuk sabar saat pullback/retest.",
  },
  {
    topic: "Double Top / Double Bottom",
    theory: "Dua puncak atau dua dasar yang tingginya persis sejajar seperti huruf M/W rapi.",
    realMarket:
      "Puncak/dasar yang terlalu rapi (Equal Highs / Equal Lows) justru jadi magnet Stop Loss yang akan disapu dulu oleh institusi.",
    proRule:
      "Versi terkuat di lapangan adalah 'Stop-Hunt W/M': dasar ke-2 sedikit menusuk di bawah dasar ke-1 lalu cepat ditarik balik!",
  },
  {
    topic: "Kepastian vs Probabilitas",
    theory: "Mencari pola atau indikator ajaib yang akurasinya 100% tidak pernah kena Stop Loss.",
    realMarket:
      "Di chart asli, setup A+ sekalipun tetap bisa kena SL karena arus order institusi atau berita mendadak.",
    proRule:
      "Pola adalah alat probabilitas. Kunci profit konsisten = Konteks Lokasi + SL Logis + R:R minimal 1:2–1:3 + Risiko maksimal 1%.",
  },
];

const THREE_GOLDEN_QUESTIONS = [
  {
    num: "01",
    title: "Di Mana Lokasinya? (Context)",
    desc: "Apakah pola ini muncul di area penting HTF (Demand/Supply H4, SBR/RBS, atau Premium/Discount), atau cuma di tengah-tengah ruang kosong?",
  },
  {
    num: "02",
    title: "Likuiditas Mana yang Baru Disapu?",
    desc: "Apakah sebelum pola muncul, harga baru saja menyapu Stop Loss retail (Asia High/Low, Equal Highs/Lows, atau swing lama)?",
  },
  {
    num: "03",
    title: "Siapa yang Menang saat Candle Close?",
    desc: "Jangan terkecoh candle yang masih berjalan! Apakah body close menunjukkan penolakan nyata atau patah struktur (MSS/CHoCH) yang tegas?",
  },
];

interface SessionScenario {
  id: "asia" | "london" | "ny" | "crypto";
  name: string;
  timeWib: string;
  phase: string;
  badgeColor: string;
  summary: string;
  checklist: string[];
  scenarioA: string;
  scenarioB: string;
  warning: string;
}

const SESSION_SCENARIOS: SessionScenario[] = [
  {
    id: "asia",
    name: "Sesi Asia",
    timeWib: "06:00 – 13:30 WIB",
    phase: "Akumulasi & Mapping",
    badgeColor: "text-sky-300 border-sky-500/30 bg-sky-500/10",
    summary:
      "Volatilitas Forex & XAUUSD cenderung melambat dan membentuk rentang sempit (Asia Range). Tugas utama di sesi ini adalah pemetaan, bukan memaksakan entry.",
    checklist: [
      "Cek arah tren & struktur utama di Daily (D1) dan H4.",
      "Tandai Previous Day High (PDH) & Previous Day Low (PDL).",
      "Tandai kotak Asia High & Asia Low sebagai kolam likuiditas untuk sesi London.",
      "Cek kalender ekonomi hari ini: jam berapa ada berita Red Folder (CPI/NFP/FOMC)?",
      "Hindari overtrading di tengah range Asia yang sempit dan choppy.",
    ],
    scenarioA: "Jika sedang ada pergerakan tren kuat sejak pagi di JPY/AUD/XAU, tunggu pullback sehat ke POI H1/M15.",
    scenarioB: "Jika harga bergerak datar sempit → tandai batas atas & bawah, lalu WAIT sampai London Open (14:00 WIB).",
    warning: "Kesalahan paling umum pukul 10:00–13:30 WIB: bosan menunggu lalu entry asal di tengah range dan terkena whipsaw saat London buka.",
  },
  {
    id: "london",
    name: "London Open & Killzone",
    timeWib: "14:00 – 17:30 WIB",
    phase: "Manipulasi (Judas Swing) & Ekspansi",
    badgeColor: "text-emerald-300 border-emerald-500/30 bg-emerald-500/10",
    summary:
      "Likuiditas Eropa masuk deras. Sering terjadi sapuan palsu (Judas Swing) ke Asia High atau Asia Low sebelum harga bergerak ke arah tren sebenarnya.",
    checklist: [
      "Pantau apakah harga menyapu Asia High atau Asia Low pada pukul 14:00–15:30 WIB.",
      "Jangan langsung lawan arus saat sweep — tunggu konfirmasi MSS/CHoCH di M5 atau M15.",
      "Pastikan ada Displacement + Fair Value Gap (FVG) atau Order Block pasca sapuan.",
      "Hitung Lot di Kalkulator Risiko (maksimal 1% equity) dengan SL di luar ujung wick sweep.",
      "Pasang target realistis di sisi berlawanan Asia Range atau PDH/PDL (min R:R 1:2).",
    ],
    scenarioA: "Searah Tren HTF: Sweep sisi berlawanan Asia Range + MSS → Entry retest FVG dengan keyakinan Grade A+.",
    scenarioB: "Jika Asia Range sudah terlalu lebar (>150 pips Gold) → kurangi risiko 0.5% atau tunggu sesi New York.",
    warning: "Jangan langsung klik Buy/Sell di detik pertama candle menyapu Asia High/Low tanpa konfirmasi patah struktur!",
  },
  {
    id: "ny",
    name: "New York & Overlap",
    timeWib: "19:00 – 22:30 WIB",
    phase: "Volatilitas Puncak & Rilis Data AS",
    badgeColor: "text-amber-300 border-amber-500/30 bg-amber-500/10",
    summary:
      "Overlap London–New York adalah jam dengan volume terbesar harian. Sangat ideal untuk kelanjutan tren London (Continuation) atau pembalikan di POI HTF.",
    checklist: [
      "WAJIB cek jadwal data ekonomi AS (biasanya pukul 19:30 / 20:30 / 21:00 WIB).",
      "Jangan buka posisi baru 15–30 menit sebelum rilis Red Folder (CPI/NFP/FOMC).",
      "Jika sudah profit dari sesi London, amankan partial atau pindahkan SL ke Breakeven.",
      "Untuk entry baru di NY: cari pullback ke zona FVG/OB yang ditinggalkan sesi London.",
      "Berhenti membuka posisi baru jika sudah menyentuh target harian atau batas Max Daily Loss 2%.",
    ],
    scenarioA: "NY Continuation: Harga pullback ke zona Discount/Premium dari ekspansi London → lanjut searah tren.",
    scenarioB: "NY Reversal: Tren London mentok di Supply/Demand D1/H4 + muncul sapuan berita AS & CHoCH M15 → peluang reversal tajam.",
    warning: "Pasca berita Red Folder, tunggu 15–30 menit sampai spread normal & struktur candle M15 jelas arahnya.",
  },
  {
    id: "crypto",
    name: "Crypto 24/7 & Daily Close",
    timeWib: "Daily Close 07:00 WIB · NY Stock Open 20:30 WIB",
    phase: "Rotasi Modal BTC, BTC.D & Altcoins",
    badgeColor: "text-violet-300 border-violet-500/30 bg-violet-500/10",
    summary:
      "Pasar Crypto buka 24/7, namun keputusan struktur terbesar terjadi saat penutupan candle Daily (07:00 WIB) dan pembukaan bursa saham AS (20:30–21:30 WIB).",
    checklist: [
      "Evaluasi close candle Daily (07:00 WIB) & H4 pada BTCUSDT terlebih dahulu.",
      "Cek arah USDT.D (jika USDT.D breakdown → Risk-On bagus untuk LONG; jika breakout → waspada!).",
      "Cek BTC.D sebelum trading altcoin (SOL/ETH): altcoin paling kencang saat BTC stabil & BTC.D turun.",
      "Cek Funding Rate & Open Interest: hindari mengejar LONG saat funding ekstrem positif.",
      "Wajib pasang Hard Stop Loss di Exchange dan pastikan jarak SL jauh di atas harga likuidasi.",
    ],
    scenarioA: "BTC Bullish di atas Support H4 + USDT.D reject Resistance → fokus LONG pullback FVG/OB di BTC atau Altcoin leader.",
    scenarioB: "Akhir pekan (Sabtu–Minggu) likuiditas tipis → hindari leverage tinggi karena rawan fakeout sebelum Senin pagi.",
    warning: "Jangan pernah trading altcoin tanpa melihat chart BTC! Jika BTC mendadak dump 3%, hampir semua altcoin ikut jatuh lebih dalam.",
  },
];

function detectCurrentSessionId(now: Date): SessionScenario["id"] {
  const wibHour = (now.getUTCHours() + 7) % 24;
  const day = now.getUTCDay();
  if (day === 0 || day === 6) return "crypto";
  if (wibHour >= 14 && wibHour < 18) return "london";
  if (wibHour >= 18 && wibHour < 23) return "ny";
  if (wibHour >= 6 && wibHour < 14) return "asia";
  return "crypto";
}

export function RealVsTheoryCheatsheet() {
  const [activeSessionId, setActiveSessionId] = useState<SessionScenario["id"]>("london");
  const [liveSessionId, setLiveSessionId] = useState<SessionScenario["id"] | null>(null);
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const detected = detectCurrentSessionId(new Date());
    setLiveSessionId(detected);
    setActiveSessionId(detected);
  }, []);

  const currentSession =
    SESSION_SCENARIOS.find((s) => s.id === activeSessionId) ?? SESSION_SCENARIOS[0];

  const completedCount = currentSession.checklist.filter(
    (_, idx) => checkedMap[`${currentSession.id}-${idx}`]
  ).length;
  const pct = Math.round((completedCount / currentSession.checklist.length) * 100);

  return (
    <div className="space-y-6">
      {/* Golden Core Mindset Banner */}
      <div className="rounded-2xl border border-amber-500/35 bg-gradient-to-br from-amber-500/12 via-[#0e131c] to-[#0e131c] p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/15 text-amber-400">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-amber-400">
              Prinsip Emas Membaca Market Asli
            </p>
            <h2 className="mt-1 text-base font-bold text-slate-100 sm:text-lg">
              Bentuk aslinya tidak pernah sehalus gambar teori — yang kamu baca adalah logika di
              baliknya (sapuan likuiditas, penolakan ekor, patah struktur), bukan menghafal bentuk
              sempurna.
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              Gunakan cheatsheet di bawah ini sebagai filter realitas setiap kali kamu memindahkan
              ilmu pola ke chart live XAUUSD, EURUSD, atau BTCUSDT.
            </p>
          </div>
        </div>
      </div>

      {/* 3 Pertanyaan Wajib Sebelum Percaya Pola */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {THREE_GOLDEN_QUESTIONS.map((q) => (
          <div
            key={q.num}
            className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-4"
          >
            <div className="mb-2 flex items-center gap-2">
              <span className="rounded-lg bg-emerald-500/15 px-2 py-0.5 font-mono text-xs font-bold text-emerald-400">
                {q.num}
              </span>
              <h3 className="text-xs font-bold text-slate-100">{q.title}</h3>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">{q.desc}</p>
          </div>
        ))}
      </div>

      {/* Cheatsheet Table / Cards: Chart Real vs Teori */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-sky-400" />
            <div>
              <h2 className="text-sm font-bold text-slate-100">
                Cheatsheet: Cara Baca Chart Real vs Teori Buku Teks
              </h2>
              <p className="text-xs text-slate-400">
                Perbedaan paling krusial antara ilustrasi mulus dan pergerakan harga nyata di broker.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {REAL_VS_THEORY.map((row) => (
            <div
              key={row.topic}
              className="grid grid-cols-1 gap-3 rounded-xl border border-slate-800/90 bg-[#090d14] p-4 lg:grid-cols-12"
            >
              <div className="lg:col-span-2">
                <span className="inline-block rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-bold text-slate-100">
                  {row.topic}
                </span>
              </div>

              <div className="rounded-xl border border-slate-800/80 bg-[#0e131c] p-3 lg:col-span-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Di Teori / Buku Teks
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">{row.theory}</p>
              </div>

              <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 lg:col-span-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                  Realita di Chart Asli
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">{row.realMarket}</p>
              </div>

              <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3 lg:col-span-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                  Aturan Eksekusi Pro
                </p>
                <p className="mt-1 text-xs leading-relaxed text-emerald-100">{row.proRule}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* INTERACTIVE SESSION SCENARIO CHECKLIST (WIB) */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#0e131c] p-5">
        <div className="mb-4 flex flex-col justify-between gap-3 border-b border-slate-800 pb-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <Clock className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-100">
                Checklist Skenario Sesi Trading (WIB) — Forex & Crypto
              </h2>
              <p className="text-xs text-slate-400">
                Pilih sesi yang sedang berjalan untuk panduan aksi langkah demi langkah sebelum buka
                posisi.
              </p>
            </div>
          </div>

          <button
            onClick={() => setCheckedMap({})}
            className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-800 bg-[#090d14] px-3 py-1.5 text-xs text-slate-400 hover:text-slate-200 sm:self-auto"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Centang
          </button>
        </div>

        {/* Session Tabs */}
        <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {SESSION_SCENARIOS.map((s) => {
            const active = s.id === activeSessionId;
            const isNow = s.id === liveSessionId;
            return (
              <button
                key={s.id}
                onClick={() => setActiveSessionId(s.id)}
                className={`rounded-xl border p-3 text-left transition ${
                  active
                    ? "border-emerald-500/60 bg-emerald-500/10"
                    : "border-slate-800/80 bg-[#090d14] hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-100">{s.name}</span>
                  {isNow && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 font-mono text-[9px] font-bold text-emerald-300">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                      SEKARANG
                    </span>
                  )}
                </div>
                <p className="mt-1 font-mono text-[10px] text-slate-400">{s.timeWib}</p>
                <p className="mt-0.5 text-[11px] text-emerald-300/90">{s.phase}</p>
              </button>
            );
          })}
        </div>

        {/* Selected Session Interactive Checklist + Scenarios */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Checklist Column */}
          <div className="space-y-3 rounded-xl border border-slate-800/90 bg-[#090d14] p-4 lg:col-span-7">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span
                  className={`inline-block rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold ${currentSession.badgeColor}`}
                >
                  {currentSession.name} · {currentSession.timeWib}
                </span>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {currentSession.summary}
                </p>
              </div>
              <div className="shrink-0 text-right font-mono">
                <p className="text-lg font-bold text-emerald-400">{pct}%</p>
                <p className="text-[10px] text-slate-500">
                  {completedCount}/{currentSession.checklist.length} siap
                </p>
              </div>
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                style={{ width: `${pct}%` }}
                className="h-full bg-emerald-500 transition-all duration-300"
              />
            </div>

            <div className="space-y-2 pt-1">
              {currentSession.checklist.map((item, idx) => {
                const key = `${currentSession.id}-${idx}`;
                const checked = Boolean(checkedMap[key]);
                return (
                  <label
                    key={key}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                      checked
                        ? "border-emerald-500/40 bg-emerald-500/10"
                        : "border-slate-800 bg-[#0e131c] hover:border-slate-700"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setCheckedMap((prev) => ({ ...prev, [key]: !prev[key] }))
                      }
                      className="mt-0.5 h-4 w-4 rounded accent-emerald-500"
                    />
                    <span
                      className={`text-xs leading-relaxed ${
                        checked ? "font-medium text-emerald-100" : "text-slate-300"
                      }`}
                    >
                      {item}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Scenarios A vs B + Warning Column */}
          <div className="flex flex-col justify-between gap-3 lg:col-span-5">
            <div className="space-y-3">
              <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3.5">
                <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                  <Compass className="h-3.5 w-3.5" /> Skenario A (Prioritas Utama)
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">
                  {currentSession.scenarioA}
                </p>
              </div>

              <div className="rounded-xl border border-sky-500/25 bg-sky-500/5 p-3.5">
                <p className="flex items-center gap-1.5 text-xs font-bold text-sky-400">
                  <Zap className="h-3.5 w-3.5" /> Skenario B (Alternatif / Reversal)
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">
                  {currentSession.scenarioB}
                </p>
              </div>

              <div className="rounded-xl border border-rose-500/25 bg-rose-500/5 p-3.5">
                <p className="flex items-center gap-1.5 text-xs font-bold text-rose-400">
                  <AlertTriangle className="h-3.5 w-3.5" /> Jebakan Khas Sesi Ini
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">
                  {currentSession.warning}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#090d14] p-3">
              <span className="flex items-center gap-1.5 text-xs text-slate-300">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                Siap eksekusi terukur?
              </span>
              <div className="flex gap-2">
                <Link
                  href="/charts"
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                >
                  Buka Live Chart <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/tools?tab=checklist"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-amber-400" /> Setup Grader
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
