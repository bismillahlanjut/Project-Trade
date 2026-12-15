import { BiasType, CandlePoint, MarketType, PatternGroup } from "@/types/trading";

export interface PatternMarker {
  candleIndex: number;
  position: "aboveBar" | "belowBar";
  shape: "arrowUp" | "arrowDown" | "circle";
  color: string;
  text: string;
}

export interface ProMarketPattern {
  id: string;
  name: string;
  shortName: string;
  group: PatternGroup;
  signal: BiasType;
  role: "Reversal" | "Continuation" | "Trap / Reversal";
  reliability: "Sangat Tinggi" | "Tinggi" | "Menengah-Tinggi";
  market: MarketType;
  timeframeHint: string;
  bestFor: string;
  rrTarget: string;
  // Textual & Pro-field breakdown
  anatomy: string;
  psychology: string;
  proFieldPractice: string; // Praktek nyata di lapangan vs buku teks
  // Execution Blueprint
  entryConservative: string;
  entrySniper: string;
  stopLossRule: string;
  tp1Rule: string;
  tp2Rule: string;
  invalidationRule: string;
  // Validation vs Traps
  validChecklist: string[];
  fakeoutTraps: string[];
  // Chart Simulation Coordinates
  keyLevel: number;
  keyLevelLabel: string;
  entryPrice: number;
  stopLossPrice: number;
  tp1Price: number;
  tp2Price: number;
  revealSplitIndex: number;
  markers: PatternMarker[];
  candles: CandlePoint[];
}

function makeDates(count: number, monthOffset = 0): string[] {
  const out: string[] = [];
  const base = new Date(Date.UTC(2026, monthOffset, 1));
  for (let i = 0; i < count; i++) {
    out.push(new Date(base.getTime() + i * 86400000).toISOString().slice(0, 10));
  }
  return out;
}

function ohlc(rows: [number, number, number, number][], monthOffset = 0): CandlePoint[] {
  const dates = makeDates(rows.length, monthOffset);
  return rows.map(([open, high, low, close], i) => ({
    time: dates[i],
    open,
    high,
    low,
    close,
  }));
}

export const PRO_PATTERNS: ProMarketPattern[] = [
  // ========================
  // A. CANDLESTICK PRICE ACTION (5)
  // ========================
  {
    id: "pat-bull-engulfing",
    name: "Bullish Engulfing di Area Demand",
    shortName: "Bullish Engulfing",
    group: "candlestick",
    signal: "bullish",
    role: "Reversal",
    reliability: "Sangat Tinggi",
    market: "both",
    timeframeHint: "D1 / H4 / H1 / M15",
    bestFor: "XAUUSD Demand H4 · BTC/ETH Support H4",
    rrTarget: "1 : 2.5 – 1 : 3.5",
    anatomy:
      "Terdiri dari 2 candle: candle pertama bearish (merah), diikuti candle kedua bullish (hijau) berukuran besar yang body-nya menelan penuh 100% body candle merah sebelumnya (lebih kuat jika menelan sampai wick atasnya).",
    psychology:
      "Seller masih memegang kendali di awal sesi, namun tepat saat menyentuh zona permintaan (Demand), order beli institusi masuk masif, menyerap seluruh pasokan jual, dan menutup harga jauh di atas pembukaan candle sebelumnya.",
    proFieldPractice:
      "Di buku teks, Bullish Engulfing diajarkan bisa dibeli di mana saja. DI LAPANGAN, trader profesional TIDAK PERNAH membeli Engulfing yang muncul di tengah ruang kosong (no-man's land). Engulfing hanya valid jika: (1) terbentuk tepat di Support/Demand HTF, (2) menyapu swing low terdekat, dan (3) punya ruang gerak bersih ke resistance berikutnya minimal 2x jarak SL.",
    entryConservative:
      "Market BUY tepat saat candle Engulfing close (jika ukuran candle wajar dan jarak SL masih ekonomis).",
    entrySniper:
      "Pasang BUY LIMIT di 50% retracement body candle Engulfing (atau di area Open candle merah sebelumnya). Memberi SL 2x lebih tipis & R:R jauh lebih besar.",
    stopLossRule:
      "Letakkan SL tepat di bawah ujung wick terendah candle Engulfing + buffer spread/ATR (misal +3–5 pips Forex atau +0.3% Crypto).",
    tp1Rule: "1:1.5 R atau swing high internal terdekat → ambil partial 40–50% dan geser SL ke Breakeven.",
    tp2Rule: "1:3.0 R atau zona Supply / Equal Highs HTF terdekat.",
    invalidationRule:
      "Candle berikutnya langsung menutup (body close) di bawah low candle Engulfing — menandakan buyer gagal bertahan.",
    validChecklist: [
      "Terbentuk tepat di Support Mayor, Demand H4, atau area Discount (<50% Fib).",
      "Candle hijau memiliki body tebal (bukan ekor atas panjang yang menunjukkan penolakan).",
      "Volume transaksi meningkat dibanding 3–5 candle koreksi sebelumnya.",
    ],
    fakeoutTraps: [
      "Engulfing muncul tepat di bawah Resistance besar (ruang gerak sempit, langsung mentok tembok).",
      "Candle Engulfing terlalu raksasa akibat rilis news (CPI/NFP) sehingga jarak SL tidak masuk akal.",
    ],
    keyLevel: 100.5,
    keyLevelLabel: "Zona Demand HTF",
    entryPrice: 101.2,
    stopLossPrice: 99.4,
    tp1Price: 103.9,
    tp2Price: 106.6,
    revealSplitIndex: 15,
    markers: [
      { candleIndex: 14, position: "belowBar", shape: "arrowUp", color: "#10b981", text: "ENGULFING" },
      { candleIndex: 15, position: "belowBar", shape: "circle", color: "#38bdf8", text: "RETEST ENTRY" },
      { candleIndex: 20, position: "aboveBar", shape: "arrowDown", color: "#10b981", text: "TP2 HIT" },
    ],
    candles: ohlc(
      [
        [108.0, 108.6, 106.9, 107.2],
        [107.2, 107.8, 106.0, 106.3],
        [106.3, 106.9, 105.4, 105.7],
        [105.7, 106.4, 105.1, 106.0],
        [106.0, 106.2, 104.5, 104.8],
        [104.8, 105.2, 103.6, 103.9],
        [103.9, 104.4, 103.0, 103.2],
        [103.2, 103.8, 102.3, 102.6],
        [102.6, 103.0, 101.6, 101.9],
        [101.9, 102.4, 101.1, 101.4],
        [101.4, 101.8, 100.8, 101.0],
        [101.0, 101.4, 100.4, 100.6],
        [100.6, 101.1, 100.2, 100.3],
        [100.3, 100.5, 99.7, 99.9],
        [99.8, 102.4, 99.6, 102.2],
        [102.2, 102.4, 101.0, 101.8],
        [101.8, 103.6, 101.5, 103.4],
        [103.4, 104.6, 103.0, 104.3],
        [104.3, 105.5, 103.9, 105.2],
        [105.2, 106.5, 104.8, 106.2],
        [106.2, 107.4, 105.9, 107.0],
      ],
      0
    ),
  },
  {
    id: "pat-bear-pinbar",
    name: "Bearish Pin Bar / Shooting Star Rejection",
    shortName: "Bearish Pin Bar",
    group: "candlestick",
    signal: "bearish",
    role: "Reversal",
    reliability: "Sangat Tinggi",
    market: "both",
    timeframeHint: "H4 / H1 / M15",
    bestFor: "XAUUSD & EURUSD Supply · Sweep Asia High",
    rrTarget: "1 : 2.5 – 1 : 4.0",
    anatomy:
      "Candle tunggal dengan ekor atas (upper wick) minimal 2x hingga 3x panjang body kecilnya, dan hampir tidak memiliki ekor bawah. Body ditutup di sepertiga terbawah candle (merah lebih kuat dari hijau).",
    psychology:
      "Buyer mendorong harga menembus Resistance untuk memicu breakout trader & Stop Loss seller. Begitu likuiditas terkumpul, big player melepas order jual masif hingga harga jatuh kembali ke bawah Resistance sebelum candle ditutup.",
    proFieldPractice:
      "Di lapangan, trader pro menyebut ekor panjang Pin Bar sebagai 'jejak kaki Stop Hunt'. Pin Bar paling mematikan adalah yang ekor atasnya MENUSUK keluar di atas Resistance/Equal Highs lalu body-nya CLOSE KEMBALI di bawah Resistance. Hindari Pin Bar yang muncul di pasar sideways tipis.",
    entryConservative:
      "SELL STOP sedikit di bawah low candle Pin Bar (masuk hanya jika harga benar-benar breakdown low candle tersebut).",
    entrySniper:
      "SELL LIMIT di 38% – 50% panjang ekor atas Pin Bar (sering sekali candle berikutnya menguji ulang setengah ekor sebelum jatuh deras).",
    stopLossRule:
      "Wajib di atas ujung ekor atas Pin Bar + buffer spread (jangan pernah taruh SL di tengah ekor!).",
    tp1Rule: "1:1.5 R atau swing low terdekat → partial 50% + geser SL ke Breakeven.",
    tp2Rule: "1:3.0 R atau area Demand / Support mayor di bawah.",
    invalidationRule:
      "Harga menembus dan close di atas ujung tertinggi ekor Pin Bar (rejection gagal, buyer menyerap suplai).",
    validChecklist: [
      "Ekor atas minimal 2x–3x panjang body dan menonjol keluar dari candle-candle sekitar.",
      "Terjadi setelah reli naik yang cukup panjang (overextended) menuju Supply/Resistance.",
      "Menyapu swing high sebelumnya (liquidity sweep).",
    ],
    fakeoutTraps: [
      "Pin Bar berukuran kecil di dalam area konsolidasi sempit (tidak punya arti apa-apa).",
      "Melawan tren impulsif sangat kuat tanpa menyentuh Supply/Resistance HTF.",
    ],
    keyLevel: 112.0,
    keyLevelLabel: "Resistance / Supply HTF",
    entryPrice: 111.3,
    stopLossPrice: 114.9,
    tp1Price: 105.9,
    tp2Price: 102.3,
    revealSplitIndex: 13,
    markers: [
      { candleIndex: 12, position: "aboveBar", shape: "arrowDown", color: "#f43f5e", text: "PIN BAR SWEEP" },
      { candleIndex: 13, position: "aboveBar", shape: "circle", color: "#38bdf8", text: "SELL ENTRY" },
      { candleIndex: 19, position: "belowBar", shape: "arrowUp", color: "#10b981", text: "TP2 HIT" },
    ],
    candles: ohlc(
      [
        [102.0, 103.2, 101.6, 102.9],
        [102.9, 104.1, 102.5, 103.8],
        [103.8, 104.9, 103.4, 104.6],
        [104.6, 105.3, 103.9, 104.2],
        [104.2, 106.0, 104.0, 105.8],
        [105.8, 107.2, 105.5, 106.9],
        [106.9, 108.1, 106.6, 107.8],
        [107.8, 109.2, 107.5, 108.9],
        [108.9, 109.7, 108.2, 108.6],
        [108.6, 110.3, 108.4, 110.0],
        [110.0, 111.4, 109.7, 111.1],
        [111.1, 112.1, 110.8, 111.8],
        [111.8, 114.6, 111.0, 111.3],
        [111.3, 112.8, 109.5, 109.8],
        [109.8, 110.3, 107.9, 108.2],
        [108.2, 108.8, 106.5, 106.8],
        [106.8, 107.3, 105.2, 105.6],
        [105.6, 106.1, 103.8, 104.1],
        [104.1, 104.7, 102.6, 102.9],
        [102.9, 103.4, 101.6, 101.9],
      ],
      1
    ),
  },
  {
    id: "pat-morning-star",
    name: "Morning Star Reversal (3-Candle Exhaustion)",
    shortName: "Morning Star",
    group: "candlestick",
    signal: "bullish",
    role: "Reversal",
    reliability: "Tinggi",
    market: "both",
    timeframeHint: "D1 / H4 / H1",
    bestFor: "Swing Crypto (BTC/ETH/SOL) & Swing Forex D1",
    rrTarget: "1 : 2.5 – 1 : 3.0",
    anatomy:
      "Formasi 3 candle di dasar tren turun: (1) Candle merah panjang, (2) Candle kecil ragu-ragu (Doji/Spinning Top) sebagai titik kelelahan seller, (3) Candle hijau besar yang menutup minimal di atas 50% body candle pertama.",
    psychology:
      "Candle ke-1 menunjukkan kapitulasi jual terakhir. Candle ke-2 menandakan seller kehabisan tenaga (keseimbangan). Candle ke-3 adalah konfirmasi perpindahan kendali penuh ke tangan buyer.",
    proFieldPractice:
      "Trader pro menyukai Morning Star pada Timeframe H4 dan Daily karena ia merupakan versi 'zoom-out' dari struktur CHoCH di Timeframe M15/H1! Jika kamu melihat Morning Star di H4, hampir pasti di M15 sudah terbentuk pembalikan struktur yang rapi.",
    entryConservative: "BUY tepat setelah candle ke-3 close di atas 50% candle ke-1.",
    entrySniper: "BUY LIMIT di area high candle ke-2 (star) saat terjadi pullback minor 1–2 candle setelahnya.",
    stopLossRule: "Di bawah titik terendah candle ke-2 (bintang/star) + buffer aman.",
    tp1Rule: "1:1.5 R atau resistance terdekat → amankan partial 40% & geser SL ke BE.",
    tp2Rule: "1:3.0 R atau swing high struktur turun sebelumnya.",
    invalidationRule: "Low candle tengah (star) ditembus dan ditutup body candle di bawahnya.",
    validChecklist: [
      "Candle ke-3 wajib close minimal melewati titik tengah (50%) body candle ke-1.",
      "Terjadi di Support/Demand HTF atau setelah penurunan tajam (oversold/bullish divergence).",
      "Kebalikannya di puncak Resistance disebut Evening Star (sinyal SHORT kuat).",
    ],
    fakeoutTraps: [
      "Masuk terlalu cepat di candle ke-2 (Doji) sebelum candle ke-3 benar-benar terbentuk — sering sekali Doji hanya jeda sebelum lanjut jatuh!",
    ],
    keyLevel: 96.2,
    keyLevelLabel: "Support Mayor HTF",
    entryPrice: 98.1,
    stopLossPrice: 95.2,
    tp1Price: 102.45,
    tp2Price: 106.8,
    revealSplitIndex: 13,
    markers: [
      { candleIndex: 11, position: "belowBar", shape: "circle", color: "#f59e0b", text: "STAR (DOJI)" },
      { candleIndex: 12, position: "belowBar", shape: "arrowUp", color: "#10b981", text: "MORNING STAR" },
      { candleIndex: 19, position: "aboveBar", shape: "arrowDown", color: "#10b981", text: "TP2 HIT" },
    ],
    candles: ohlc(
      [
        [106.5, 107.0, 105.2, 105.5],
        [105.5, 106.0, 104.1, 104.4],
        [104.4, 105.0, 103.3, 103.6],
        [103.6, 104.2, 102.5, 102.8],
        [102.8, 103.3, 101.6, 101.9],
        [101.9, 102.5, 100.8, 101.1],
        [101.1, 101.5, 99.6, 99.9],
        [99.9, 100.3, 98.8, 99.1],
        [99.1, 99.6, 98.0, 98.3],
        [98.3, 98.7, 97.4, 97.6],
        [97.6, 97.9, 95.8, 96.0],
        [96.0, 96.4, 95.4, 95.9],
        [95.9, 98.4, 95.8, 98.1],
        [98.1, 98.6, 97.1, 98.4],
        [98.4, 100.5, 98.2, 100.2],
        [100.2, 102.2, 99.9, 101.9],
        [101.9, 103.6, 101.5, 103.3],
        [103.3, 105.1, 102.9, 104.8],
        [104.8, 106.2, 104.4, 105.9],
        [105.9, 107.4, 105.5, 107.1],
      ],
      2
    ),
  },
  {
    id: "pat-inside-bar-fakey",
    name: "Inside Bar + Fakey (False Breakout Trap)",
    shortName: "Inside Bar Fakey",
    group: "candlestick",
    signal: "bullish",
    role: "Trap / Reversal",
    reliability: "Sangat Tinggi",
    market: "both",
    timeframeHint: "D1 / H4 / H1",
    bestFor: "XAUUSD & BTCUSDT — Lanjutan Tren Kuat",
    rrTarget: "1 : 3.0+",
    anatomy:
      "Candle kecil (Inside Bar) yang seluruh High dan Low-nya berada di dalam rentang candle induk (Mother Bar), lalu candle berikutnya menembus palsu ke bawah Mother Bar (Fakey/Sweep) sebelum melesat naik menembus High Mother Bar.",
    psychology:
      "Inside Bar adalah fase kompresi energi (konsolidasi singkat). Saat terjadi false break ke bawah, trader breakout prematur terjebak jual dan terpaksa menutup posisi ketika harga berbalik — menciptakan bahan bakar roket ke arah tren utama.",
    proFieldPractice:
      "Trader pro (gaya Nial Fuller & institutional price action) jauh lebih memilih Inside Bar + Fakey searah tren besar dibanding Inside Bar polos. Karena Fakey sudah membersihkan Stop Loss di sisi berlawanan sebelum harga lari jauh.",
    entryConservative: "BUY STOP saat harga menembus High Mother Bar setelah sinyal Fakey terbentuk.",
    entrySniper: "BUY segera setelah candle Fakey close kembali masuk ke dalam body Mother Bar.",
    stopLossRule: "Di bawah ujung ekor false breakout (Fakey Low) + buffer spread.",
    tp1Rule: "1:1.5 R → partial profit 40% & geser SL ke Breakeven.",
    tp2Rule: "1:3.0 R atau ekstensi 2x tinggi Mother Bar searah tren.",
    invalidationRule: "Candle close penuh di bawah ujung low Fakey.",
    validChecklist: [
      "Terbentuk searah tren utama (misal sedang uptrend kuat di H4/D1).",
      "Ekor false breakout jelas menyapu low Inside Bar & Mother Bar.",
      "Candle penolakan kembali ditutup bullish kuat.",
    ],
    fakeoutTraps: [
      "Trading Inside Bar saat pasar sedang choppy/sideways tanpa arah tren.",
      "Mother Bar terlalu kecil sehingga rentangnya tidak mewakili struktur signifikan.",
    ],
    keyLevel: 103.0,
    keyLevelLabel: "Low Mother Bar (Area Fakey)",
    entryPrice: 104.6,
    stopLossPrice: 101.6,
    tp1Price: 109.1,
    tp2Price: 113.6,
    revealSplitIndex: 12,
    markers: [
      { candleIndex: 9, position: "aboveBar", shape: "circle", color: "#38bdf8", text: "MOTHER BAR" },
      { candleIndex: 10, position: "belowBar", shape: "circle", color: "#f59e0b", text: "INSIDE BAR" },
      { candleIndex: 11, position: "belowBar", shape: "arrowUp", color: "#10b981", text: "FAKEY TRAP!" },
      { candleIndex: 18, position: "aboveBar", shape: "arrowDown", color: "#10b981", text: "TP2 HIT" },
    ],
    candles: ohlc(
      [
        [97.0, 98.4, 96.6, 98.1],
        [98.1, 99.5, 97.8, 99.2],
        [99.2, 100.8, 98.9, 100.4],
        [100.4, 101.2, 99.6, 100.0],
        [100.0, 101.8, 99.8, 101.5],
        [101.5, 102.9, 101.1, 102.6],
        [102.6, 103.5, 102.0, 102.3],
        [102.3, 104.0, 102.1, 103.7],
        [103.7, 104.6, 103.0, 103.4],
        [103.4, 106.2, 103.0, 105.8], // Mother Bar (103.0 - 106.2)
        [105.8, 105.9, 103.8, 104.2], // Inside Bar
        [104.2, 105.0, 101.9, 104.7], // Fakey Sweep below 103.0 then closes back inside!
        [104.7, 107.1, 104.4, 106.8],
        [106.8, 108.4, 106.3, 108.0],
        [108.0, 109.6, 107.6, 109.2],
        [109.2, 110.8, 108.7, 110.4],
        [110.4, 112.0, 110.0, 111.7],
        [111.7, 113.2, 111.2, 112.9],
        [112.9, 114.3, 112.4, 113.9],
      ],
      3
    ),
  },
  {
    id: "pat-marubozu-pullback",
    name: "Momentum Marubozu + 50% Pullback Continuation",
    shortName: "Marubozu Pullback",
    group: "candlestick",
    signal: "bullish",
    role: "Continuation",
    reliability: "Tinggi",
    market: "both",
    timeframeHint: "H4 / H1 / M15",
    bestFor: "Crypto Breakout (BTC/SOL) & Gold Trending",
    rrTarget: "1 : 2.5 – 1 : 3.0",
    anatomy:
      "Candle bullish raksasa dengan body penuh hampir tanpa ekor atas/bawah (Marubozu) yang memecah resistance konsolidasi, diikuti 1–2 candle koreksi kecil menuju area 38%–50% body Marubozu.",
    psychology:
      "Marubozu membuktikan ketidakseimbangan order beli ekstrem (institusi masuk agresif). Sebagian profit taking jangka pendek memicu retracement tipis ke titik tengah Marubozu sebelum gelombang beli kedua melanjutkan tren.",
    proFieldPractice:
      "Kesalahan terbesar retail saat melihat candle Marubozu hijau panjang adalah langsung klik BUY di puncak penutupannya (sehingga langsung floating minus saat koreksi). Trader pro memasang order sabar di 50% body Marubozu + SL di bawah low Marubozu.",
    entryConservative: "Tunggu 1–2 candle merah kecil koreksi ke 50% Marubozu lalu entry saat muncul candle hijau pemantulan.",
    entrySniper: "BUY LIMIT langsung di 50% body Marubozu (titik Equilibrium candle impulsif).",
    stopLossRule: "Di bawah Low candle Marubozu (jika Low Marubozu tembus, momentum dianggap gagal total).",
    tp1Rule: "High candle Marubozu / 1:1.5 R → partial 40% & geser BE.",
    tp2Rule: "1:2.5 – 1:3.0 R searah tren utama.",
    invalidationRule: "Harga jatuh menembus dan close di bawah pangkal (Open/Low) candle Marubozu.",
    validChecklist: [
      "Marubozu memecah level penting (Resistance/Range) dengan volume besar.",
      "Candle koreksi setelahnya ber-body kecil (bukan langsung dibalas candle merah sama besar).",
    ],
    fakeoutTraps: [
      "Marubozu muncul di ujung tren yang sudah naik terlalu jauh (Exhaustion Climax) — justru pertanda akhir tren!",
    ],
    keyLevel: 104.5,
    keyLevelLabel: "50% Body Marubozu (EQ)",
    entryPrice: 104.6,
    stopLossPrice: 101.6,
    tp1Price: 109.1,
    tp2Price: 113.6,
    revealSplitIndex: 11,
    markers: [
      { candleIndex: 8, position: "belowBar", shape: "arrowUp", color: "#10b981", text: "MARUBOZU" },
      { candleIndex: 10, position: "belowBar", shape: "circle", color: "#38bdf8", text: "50% EQ ENTRY" },
      { candleIndex: 17, position: "aboveBar", shape: "arrowDown", color: "#10b981", text: "TP2 HIT" },
    ],
    candles: ohlc(
      [
        [100.5, 101.8, 100.1, 101.4],
        [101.4, 102.0, 100.6, 100.9],
        [100.9, 102.2, 100.5, 101.9],
        [101.9, 102.4, 101.0, 101.3],
        [101.3, 102.3, 100.8, 102.0],
        [102.0, 102.5, 101.2, 101.5],
        [101.5, 102.4, 101.1, 102.1],
        [102.1, 102.5, 101.6, 102.0],
        [102.0, 107.2, 101.9, 107.1], // Marubozu! (50% = 104.55)
        [107.1, 107.3, 105.4, 105.6],
        [105.6, 105.9, 104.3, 105.1], // Pullback to 50% EQ -> Entry!
        [105.1, 107.8, 104.9, 107.5],
        [107.5, 109.4, 107.1, 109.0],
        [109.0, 110.5, 108.4, 110.1],
        [110.1, 111.8, 109.6, 111.4],
        [111.4, 112.9, 110.9, 112.5],
        [112.5, 113.8, 112.0, 113.4],
        [113.4, 114.6, 112.9, 114.1],
      ],
      4
    ),
  },

  // ========================
  // B. MARKET STRUCTURE & SMC INSTITUSI (4)
  // ========================
  {
    id: "pat-smc-choch-ob",
    name: "Bullish CHoCH + Fresh Order Block Retest (SMC)",
    shortName: "CHoCH + Order Block",
    group: "structure",
    signal: "bullish",
    role: "Reversal",
    reliability: "Sangat Tinggi",
    market: "both",
    timeframeHint: "H4 POI → M15/M5 Trigger",
    bestFor: "XAUUSD · EURUSD · BTCUSDT Sniper Entry",
    rrTarget: "1 : 3.0 – 1 : 5.0",
    anatomy:
      "Setelah tren turun (LH/LL) menyentuh zona Demand HTF, harga tiba-tiba melonjak menembus Lower High terakhir dengan body close tegas (Change of Character / CHoCH), meninggalkan Order Block + FVG, lalu kembali turun me-retest OB tersebut.",
    psychology:
      "Institusi tidak bisa mengisi seluruh posisi beli mereka sekaligus tanpa menggeser harga terlalu jauh. Setelah mematahkan struktur seller (CHoCH), mereka membiarkan harga turun kembali ke Order Block untuk menjemput sisa order beli sebelum ekspansi besar.",
    proFieldPractice:
      "Ini pola favorit trader Smart Money modern. Syarat WAJIB di lapangan: (1) CHoCH harus terjadi SETELAH menyentuh Demand/Support HTF, (2) Order Block harus masih 'fresh' (belum pernah disentuh) dan meninggalkan celah Fair Value Gap (FVG) di depannya.",
    entryConservative: "Tunggu harga masuk ke zona Order Block + muncul konfirmasi candle rejection kecil di LTF.",
    entrySniper: "BUY LIMIT langsung di garis Open Order Block (atau 50% Mean Threshold OB) setelah CHoCH terkonfirmasi.",
    stopLossRule: "Tepat di bawah ujung Low ekstrem pembentuk Order Block (+ buffer spread).",
    tp1Rule: "High pembentuk CHoCH / 1:2.0 R → partial 50% & pindahkan SL ke BE.",
    tp2Rule: "External Range Liquidity / Supply HTF berikutnya (1:3.5 – 1:5.0 R).",
    invalidationRule: "Body candle close menembus penuh di bawah Low Order Block.",
    validChecklist: [
      "Tembusan CHoCH berupa body close tegas di atas Lower High terakhir (bukan sekadar wick).",
      "Order Block menciptakan FVG (imbalance) yang jelas.",
      "Terjadi di area POI Higher Timeframe (H4/D1).",
    ],
    fakeoutTraps: [
      "Mencari CHoCH M5 di tengah ruang kosong tanpa dukungan Demand H4 → 80% akan ditembus lanjut turun.",
      "Memilih Order Block yang tidak menyebabkan break struktur apa pun.",
    ],
    keyLevel: 103.5,
    keyLevelLabel: "Level CHoCH (LH Terakhir)",
    entryPrice: 100.8,
    stopLossPrice: 98.9,
    tp1Price: 104.6,
    tp2Price: 108.4,
    revealSplitIndex: 16,
    markers: [
      { candleIndex: 10, position: "belowBar", shape: "circle", color: "#f59e0b", text: "ORDER BLOCK" },
      { candleIndex: 12, position: "aboveBar", shape: "circle", color: "#38bdf8", text: "CHoCH!" },
      { candleIndex: 15, position: "belowBar", shape: "arrowUp", color: "#10b981", text: "OB RETEST BUY" },
      { candleIndex: 20, position: "aboveBar", shape: "arrowDown", color: "#10b981", text: "TP2 HIT" },
    ],
    candles: ohlc(
      [
        [110.0, 110.5, 108.6, 108.9],
        [108.9, 109.4, 107.4, 107.7],
        [107.7, 108.3, 106.5, 106.8],
        [106.8, 107.6, 106.2, 107.2],
        [107.2, 107.5, 105.2, 105.5],
        [105.5, 105.9, 103.8, 104.1],
        [104.1, 104.6, 102.7, 103.0],
        [103.0, 103.7, 102.4, 103.4],
        [103.4, 103.6, 101.5, 101.8],
        [101.8, 102.1, 99.9, 100.2],
        [100.2, 100.6, 99.1, 99.4], // Order Block
        [99.4, 101.9, 99.3, 101.6],
        [101.6, 104.5, 101.4, 104.2], // CHoCH above 103.5!
        [104.2, 105.2, 103.5, 103.9],
        [103.9, 104.1, 102.0, 102.2],
        [102.2, 102.5, 100.3, 100.9], // Retest OB -> Entry!
        [100.9, 103.2, 100.7, 102.9],
        [102.9, 105.3, 102.6, 105.0],
        [105.0, 106.8, 104.6, 106.4],
        [106.4, 108.2, 106.0, 107.9],
        [107.9, 109.6, 107.5, 109.2],
      ],
      5
    ),
  },
  {
    id: "pat-liq-sweep",
    name: "Bearish Liquidity Sweep (Stop Hunt Equal Highs) + MSS",
    shortName: "Liquidity Sweep + MSS",
    group: "structure",
    signal: "bearish",
    role: "Trap / Reversal",
    reliability: "Sangat Tinggi",
    market: "both",
    timeframeHint: "M15 / M5 (Killzone) · H1 Crypto",
    bestFor: "XAUUSD London/NY Open · BTC Futures Stop-Hunt",
    rrTarget: "1 : 3.0 – 1 : 4.0",
    anatomy:
      "Harga membentuk 2–3 puncak sejajar yang rapi (Equal Highs / EQH), lalu tiba-tiba menusuk ke atas menyapu EQH tersebut, langsung berbalik tajam mematahkan swing low internal (Market Structure Shift / MSS) disertai FVG bearish.",
    psychology:
      "Di atas Equal Highs tersimpan ribuan order Stop Loss seller + Buy Stop breakout trader. Institusi mendorong harga menyentuh area itu hanya untuk mengambil likuiditas beli sebagai lawan posisi jual besar mereka, lalu membanting harga turun.",
    proFieldPractice:
      "Di XAUUSD dan BTCUSDT Futures, pola ini terjadi HAMPIR SETIAP HARI di sesi London & New York! Jika kamu melihat garis Resistance terlalu rapi dan sejajar, jangan taruh SL tepat di atasnya — justru tunggu garis itu disapu dulu, baru cari entry SELL pasca MSS.",
    entryConservative: "Tunggu MSS terbentuk + retest FVG bearish pertama lalu SELL saat muncul candle penolakan.",
    entrySniper: "SELL LIMIT di batas bawah Fair Value Gap (FVG) bearish yang terbentuk saat displacement pasca sweep.",
    stopLossRule: "Di atas puncak tertinggi wick sapuan likuiditas (Sweep High).",
    tp1Rule: "Low struktur terdekat / 1:1.5 R → partial 50% + geser SL ke Breakeven.",
    tp2Rule: "Sell-Side Liquidity (Equal Lows / Asia Low) di bawah (1:3.0+ R).",
    invalidationRule: "Harga kembali naik dan close body penuh di atas puncak wick sweep.",
    validChecklist: [
      "Terdapat kolam likuiditas jelas (Equal Highs, Previous Day High, atau Asia High).",
      "Sapuan diikuti displacement bearish cepat (candle merah tebal).",
      "Terjadi di jam likuiditas tinggi (London/NY Killzone untuk Forex).",
    ],
    fakeoutTraps: [
      "Langsung klik SELL begitu harga menyentuh atas EQH tanpa menunggu MSS — padahal itu breakout sungguhan karena rilis berita besar!",
    ],
    keyLevel: 108.0,
    keyLevelLabel: "Equal Highs (Pool Likuiditas)",
    entryPrice: 106.2,
    stopLossPrice: 110.1,
    tp1Price: 102.3,
    tp2Price: 99.6,
    revealSplitIndex: 14,
    markers: [
      { candleIndex: 11, position: "aboveBar", shape: "arrowDown", color: "#f59e0b", text: "STOP HUNT!" },
      { candleIndex: 12, position: "belowBar", shape: "circle", color: "#f43f5e", text: "MSS" },
      { candleIndex: 13, position: "aboveBar", shape: "arrowDown", color: "#38bdf8", text: "FVG SELL" },
      { candleIndex: 18, position: "belowBar", shape: "arrowUp", color: "#10b981", text: "TP2 HIT" },
    ],
    candles: ohlc(
      [
        [103.5, 105.1, 103.2, 104.8],
        [104.8, 106.7, 104.6, 106.4],
        [106.4, 108.1, 106.2, 107.8],
        [107.8, 108.0, 106.5, 106.7],
        [106.7, 107.2, 105.6, 105.9],
        [105.9, 106.8, 105.5, 106.5],
        [106.5, 108.0, 106.3, 107.7],
        [107.7, 108.1, 106.8, 107.0],
        [107.0, 107.4, 106.1, 106.4],
        [106.4, 107.5, 106.2, 107.2],
        [107.2, 108.0, 106.9, 107.8],
        [107.8, 109.9, 107.3, 107.5], // Stop Hunt above 108.0!
        [107.5, 107.7, 105.0, 105.2], // Displacement MSS
        [105.2, 106.5, 105.0, 106.2], // Retest FVG -> Sell Entry
        [106.2, 106.4, 103.8, 104.1],
        [104.1, 104.5, 102.4, 102.7],
        [102.7, 103.2, 101.2, 101.5],
        [101.5, 102.0, 100.1, 100.4],
        [100.4, 100.9, 99.2, 99.5],
      ],
      6
    ),
  },
  {
    id: "pat-fvg-mitigation",
    name: "Fair Value Gap (FVG / Imbalance) Mitigation Entry",
    shortName: "Fair Value Gap (FVG)",
    group: "structure",
    signal: "bullish",
    role: "Continuation",
    reliability: "Tinggi",
    market: "both",
    timeframeHint: "H4 / H1 / M15",
    bestFor: "Tren Kuat XAUUSD · BTCUSDT · SOLUSDT",
    rrTarget: "1 : 2.5 – 1 : 3.5",
    anatomy:
      "Formasi 3 candle impulsif di mana wick atas Candle ke-1 dan wick bawah Candle ke-3 tidak saling bersentuhan, menyisakan celah kosong (Imbalance) di tengah body Candle ke-2.",
    psychology:
      "Pergerakan terlalu cepat satu arah membuat order di dalam celah tersebut tidak seimbang. Pasar secara alami cenderung kembali mengisi (mitigasi) sebagian atau seluruh FVG sebelum melanjutkan tren utama.",
    proFieldPractice:
      "Jangan tandai semua FVG kecil! Di lapangan, trader pro hanya memakai FVG yang: (1) searah tren HTF, (2) terbentuk bersama Break of Structure (BOS), dan (3) berada di area Discount (<50% leg impulsif). Titik 50% FVG disebut 'Consequent Encroachment (CE)' — sering jadi titik pantul super presisi!",
    entryConservative: "Tunggu harga masuk ke zona FVG dan cetak 1 candle bullish penolakan di LTF.",
    entrySniper: "BUY LIMIT di batas atas FVG atau di 50% tengah FVG (Consequent Encroachment).",
    stopLossRule: "Di bawah Low Candle ke-1 pembentuk FVG (atau di bawah Order Block tepat di bawah FVG).",
    tp1Rule: "Swing High sebelumnya (1:1.5 R) → partial 40% & geser BE.",
    tp2Rule: "Ekstensi tren berikutnya / Resistance HTF (1:3.0 R).",
    invalidationRule: "Candle close penuh menembus ke bawah seluruh celah FVG (berubah menjadi Inverse FVG / IFVG bearish!).",
    validChecklist: [
      "Tren utama jelas Bullish (HH/HL) dan FVG terbentuk saat BOS.",
      "FVG masih fresh (belum pernah diisi harga sebelumnya).",
      "Lebih kuat jika FVG bertumpuk dengan level eks-Resistance (RBS).",
    ],
    fakeoutTraps: [
      "Membeli FVG melawan tren turun besar — FVG counter-trend sangat sering langsung ditembus.",
    ],
    keyLevel: 104.2,
    keyLevelLabel: "Zona FVG (50% CE)",
    entryPrice: 104.3,
    stopLossPrice: 102.3,
    tp1Price: 107.3,
    tp2Price: 110.3,
    revealSplitIndex: 13,
    markers: [
      { candleIndex: 8, position: "belowBar", shape: "circle", color: "#f59e0b", text: "FVG TERBENTUK" },
      { candleIndex: 12, position: "belowBar", shape: "arrowUp", color: "#10b981", text: "MITIGASI FVG" },
      { candleIndex: 18, position: "aboveBar", shape: "arrowDown", color: "#10b981", text: "TP2 HIT" },
    ],
    candles: ohlc(
      [
        [99.0, 100.1, 98.7, 99.8],
        [99.8, 101.0, 99.5, 100.7],
        [100.7, 101.4, 100.0, 100.3],
        [100.3, 101.8, 100.1, 101.5],
        [101.5, 102.6, 101.2, 102.2],
        [102.2, 102.8, 101.5, 101.9],
        [101.9, 103.0, 101.7, 102.7],
        [102.7, 103.5, 102.4, 103.2], // Candle 1 (High = 103.5)
        [103.2, 106.5, 103.1, 106.2], // Candle 2 Impulsive!
        [106.2, 107.6, 105.0, 107.2], // Candle 3 (Low = 105.0 -> FVG 103.5 - 105.0!)
        [107.2, 107.8, 106.1, 106.4],
        [106.4, 106.7, 105.1, 105.3],
        [105.3, 105.5, 104.0, 104.8], // Clean FVG mitigation at 104.2!
        [104.8, 106.6, 104.6, 106.3],
        [106.3, 107.9, 106.0, 107.6],
        [107.6, 108.9, 107.1, 108.5],
        [108.5, 109.8, 108.1, 109.4],
        [109.4, 110.6, 109.0, 110.2],
        [110.2, 111.4, 109.8, 111.0],
      ],
      7
    ),
  },
  {
    id: "pat-bos-premium",
    name: "Bearish BOS + Premium Zone Supply Continuation",
    shortName: "BOS + Premium Supply",
    group: "structure",
    signal: "bearish",
    role: "Continuation",
    reliability: "Sangat Tinggi",
    market: "both",
    timeframeHint: "H4 / H1",
    bestFor: "EURUSD · GBPUSD · Altcoin Downtrend",
    rrTarget: "1 : 3.0",
    anatomy:
      "Dalam tren turun, harga memecah Swing Low lama dengan candle close penuh (Break of Structure / BOS), lalu melakukan pullback ke zona Premium (>50% Fibonacci, ideal di 61.8%–78.6% / Optimal Trade Entry) tempat Supply berada.",
    psychology:
      "Prinsip dasar pasar: 'Sell High in a Downtrend'. Institusi tidak menjual di harga murah (bawah); mereka membiarkan harga memantul naik ke area mahal (Premium >50%) untuk menjual kembali ke buyer yang salah mengira tren sudah berbalik.",
    proFieldPractice:
      "Tarik Fibonacci dari Swing High ke Swing Low leg BOS terakhir. Trader pro disiplin TIDAK PERNAH menekan SELL di bawah level 50% (Discount). Sabar menunggu pullback ke 61.8%–78.6% (OTE) menggandakan rasio Risk:Reward secara instan.",
    entryConservative: "Tunggu harga masuk zona 61.8%–78.6% + muncul Bearish Engulfing / CHoCH LTF.",
    entrySniper: "SELL LIMIT di 61.8%–70.5% Fib (OTE) yang berimpitan dengan Supply/FVG.",
    stopLossRule: "Di atas Swing High pembentuk leg BOS (100% Fib) atau di atas batas atas Supply.",
    tp1Rule: "Weak Low (Swing Low BOS sebelumnya) → partial 50% + geser SL ke BE.",
    tp2Rule: "Ekstensi Fib -0.272 / Support HTF berikutnya (1:3.0 R).",
    invalidationRule: "Swing High pembentuk BOS ditembus candle close → struktur tren turun resmi patah (CHoCH Bullish).",
    validChecklist: [
      "BOS terkonfirmasi oleh body candle close di bawah Swing Low lama.",
      "Pullback naik masuk di atas 50% (zona Premium / 61.8%–78.6% OTE).",
      "Ada Supply atau FVG searah di zona Premium tersebut.",
    ],
    fakeoutTraps: [
      "Menjual terlalu rendah di zona Discount (bawah 50%) — sering kena Stop Loss oleh pullback sehat sebelum akhirnya turun beneran.",
    ],
    keyLevel: 106.8,
    keyLevelLabel: "Zona Premium 61.8%–70.5% OTE",
    entryPrice: 106.8,
    stopLossPrice: 108.9,
    tp1Price: 102.6,
    tp2Price: 100.5,
    revealSplitIndex: 13,
    markers: [
      { candleIndex: 7, position: "belowBar", shape: "circle", color: "#f43f5e", text: "BOS BEARISH" },
      { candleIndex: 12, position: "aboveBar", shape: "arrowDown", color: "#f59e0b", text: "PREMIUM OTE SELL" },
      { candleIndex: 18, position: "belowBar", shape: "arrowUp", color: "#10b981", text: "TP2 HIT" },
    ],
    candles: ohlc(
      [
        [109.5, 110.2, 108.4, 108.7],
        [108.7, 109.1, 106.9, 107.2],
        [107.2, 107.8, 105.6, 105.9],
        [105.9, 107.1, 105.7, 106.8],
        [106.8, 108.6, 106.6, 108.3], // Swing High (108.6)
        [108.3, 108.5, 106.2, 106.5],
        [106.5, 106.8, 104.3, 104.6],
        [104.6, 104.9, 102.6, 102.9], // BOS below 105.6!
        [102.9, 103.4, 102.1, 102.5], // Swing Low (102.1) -> 70% retrace = 106.7
        [102.5, 104.1, 102.4, 103.9],
        [103.9, 105.4, 103.7, 105.1],
        [105.1, 106.6, 104.9, 106.3],
        [106.3, 107.3, 105.9, 106.1], // Rejection at Premium OTE Supply!
        [106.1, 106.4, 104.4, 104.7],
        [104.7, 105.1, 103.2, 103.5],
        [103.5, 104.0, 102.2, 102.5],
        [102.5, 102.9, 101.1, 101.4],
        [101.4, 101.8, 100.3, 100.6],
        [100.6, 101.0, 99.6, 99.9],
      ],
      8
    ),
  },

  // ========================
  // C. CLASSICAL CHART PATTERNS — VERSI PRO DI LAPANGAN (3)
  // ========================
  {
    id: "pat-double-bottom",
    name: "Double Bottom (W-Pattern Pro dengan Sweep Bottom ke-2)",
    shortName: "Double Bottom (W Pro)",
    group: "chart-pattern",
    signal: "bullish",
    role: "Reversal",
    reliability: "Tinggi",
    market: "both",
    timeframeHint: "D1 / H4 / H1",
    bestFor: "BTCUSDT · ETHUSDT · EURUSD Major Reversal",
    rrTarget: "1 : 2.5 – 1 : 3.5",
    anatomy:
      "Harga mencetak dasar pertama (Bottom 1), memantul ke Neckline, lalu turun kembali membentuk dasar kedua (Bottom 2) yang sedikit menyapu bawah Bottom 1 sebelum menembus dan me-retest Neckline.",
    psychology:
      "Dua kali penolakan di zona harga yang sama membuktikan dinding buyer kuat. Sapuan tipis di Bottom ke-2 membuang trader lemah sebelum reli penembusan Neckline dimulai.",
    proFieldPractice:
      "RAHASIA LAPANGAN: Double Bottom yang kedua dasarnya sama persis sejajar (Equal Lows) justru sering jadi target Stop Hunt! Trader profesional jauh lebih menyukai 'Stop-Hunt W' di mana Bottom ke-2 sedikit menusuk di bawah Bottom ke-1 (disertai Bullish Divergence RSI) lalu langsung naik menembus Neckline.",
    entryConservative: "Tunggu breakout candle close di atas Neckline, lalu BUY saat harga me-retest Neckline (RBS).",
    entrySniper: "BUY lebih awal saat Bottom ke-2 menyapu Bottom ke-1 dan muncul Bullish Engulfing / CHoCH di LTF.",
    stopLossRule: "Entry Retest Neckline: di bawah swing retest Neckline. Entry Sniper: di bawah ujung wick Bottom ke-2.",
    tp1Rule: "1:1.5 R atau setengah tinggi pola W → partial 50% & geser BE.",
    tp2Rule: "Measured Move = 100% tinggi antara Bottom ke Neckline diproyeksikan ke atas.",
    invalidationRule: "Harga gagal bertahan di atas Neckline dan jatuh kembali jauh ke dalam rentang pola.",
    validChecklist: [
      "Bottom ke-2 menunjukkan pelemahan momentum jual (Bullish Divergence atau sapuan wick cepat).",
      "Breakout Neckline disertai candle penuh & peningkatan volume.",
      "Terjadi di area Support/Demand HTF.",
    ],
    fakeoutTraps: [
      "Langsung klik BUY saat breakout Neckline tanpa menunggu retest padahal harga sudah terlalu tinggi (overextended).",
    ],
    keyLevel: 105.0,
    keyLevelLabel: "Neckline Breakout (RBS)",
    entryPrice: 105.3,
    stopLossPrice: 103.4,
    tp1Price: 108.2,
    tp2Price: 110.5,
    revealSplitIndex: 15,
    markers: [
      { candleIndex: 4, position: "belowBar", shape: "circle", color: "#38bdf8", text: "BOTTOM 1" },
      { candleIndex: 10, position: "belowBar", shape: "arrowUp", color: "#f59e0b", text: "BOTTOM 2 (SWEEP)" },
      { candleIndex: 14, position: "belowBar", shape: "arrowUp", color: "#10b981", text: "NECKLINE RETEST" },
      { candleIndex: 18, position: "aboveBar", shape: "arrowDown", color: "#10b981", text: "TP2 HIT" },
    ],
    candles: ohlc(
      [
        [109.0, 109.4, 107.2, 107.5],
        [107.5, 107.8, 105.3, 105.6],
        [105.6, 106.0, 103.2, 103.5],
        [103.5, 103.8, 101.0, 101.4],
        [101.4, 102.1, 100.3, 101.8], // Bottom 1 (100.3)
        [101.8, 103.6, 101.5, 103.3],
        [103.3, 105.1, 103.0, 104.8], // Neckline 105.0
        [104.8, 105.2, 103.6, 103.9],
        [103.9, 104.2, 102.1, 102.4],
        [102.4, 102.7, 100.6, 100.9],
        [100.9, 102.5, 99.8, 102.2], // Bottom 2 sweeps 100.3 -> 99.8 & rebounds!
        [102.2, 103.9, 101.9, 103.6],
        [103.6, 105.1, 103.3, 104.8],
        [104.8, 106.7, 104.6, 106.4], // Neckline breakout!
        [106.4, 106.8, 104.9, 105.4], // Clean Neckline retest -> Entry!
        [105.4, 107.3, 105.1, 107.0],
        [107.0, 108.6, 106.7, 108.3],
        [108.3, 109.9, 107.9, 109.5],
        [109.5, 111.0, 109.1, 110.6],
      ],
      9
    ),
  },
  {
    id: "pat-bear-flag",
    name: "Bearish Flag Continuation (Impuls + Channel Koreksi)",
    shortName: "Bearish Flag",
    group: "chart-pattern",
    signal: "bearish",
    role: "Continuation",
    reliability: "Tinggi",
    market: "both",
    timeframeHint: "H4 / H1 / M15",
    bestFor: "Crypto Futures Downtrend · Forex News Continuation",
    rrTarget: "1 : 2.5 – 1 : 3.5",
    anatomy:
      "Penurunan vertikal tajam (Tiang Bendera / Flagpole) diikuti konsolidasi miring naik perlahan dalam channel paralel sempit (Bendera / Flag) dengan volume menyusut, lalu breakdown tajam ke bawah.",
    psychology:
      "Seller mengambil profit sebagian setelah drop besar, sementara retail mengira harga sudah murah dan mulai membeli pelan. Begitu channel bawah jebol, seluruh buyer yang terjebak cut loss bersamaan dan mempercepat penurunan gelombang ke-2.",
    proFieldPractice:
      "Di Crypto dan Gold, Bear Flag (dan kebalikannya Bull Flag) adalah pola kelanjutan tren dengan probabilitas tertinggi! Aturan pro: retracement bendera tidak boleh melebihi 50%–61.8% panjang tiang. Jika naik lebih dari 61.8%, pola melemah.",
    entryConservative: "SELL saat candle H1/M15 close tegas menembus garis bawah channel Flag (atau saat retest garis bawah).",
    entrySniper: "SELL di garis atas channel Flag jika bertepatan dengan zona Supply / 50% Fib + muncul Pin Bar bearish.",
    stopLossRule: "Di atas puncak swing terakhir di dalam channel Flag.",
    tp1Rule: "Low pangkal bendera (1:1.5 R) → partial 50% + geser BE.",
    tp2Rule: "Measured Move = 75%–100% panjang tiang penurunan sebelumnya.",
    invalidationRule: "Harga breakout naik keluar dari garis atas channel Flag dengan volume besar.",
    validChecklist: [
      "Tiang penurunan awal sangat impulsif (sedikit koreksi, body merah dominan).",
      "Channel naik koreksi berlangsung pelan dengan candle-candle kecil & volume menurun.",
      "Breakdown garis bawah disertai candle bearish solid.",
    ],
    fakeoutTraps: [
      "Channel koreksi terlalu curam/impulsif ke atas (itu bukan flag, melainkan V-shape reversal!).",
    ],
    keyLevel: 102.2,
    keyLevelLabel: "Batas Bawah Channel Flag",
    entryPrice: 102.1,
    stopLossPrice: 105.1,
    tp1Price: 97.6,
    tp2Price: 94.6,
    revealSplitIndex: 13,
    markers: [
      { candleIndex: 4, position: "belowBar", shape: "circle", color: "#f43f5e", text: "FLAGPOLE" },
      { candleIndex: 12, position: "aboveBar", shape: "arrowDown", color: "#f59e0b", text: "BREAKDOWN SELL" },
      { candleIndex: 17, position: "belowBar", shape: "arrowUp", color: "#10b981", text: "TP2 HIT" },
    ],
    candles: ohlc(
      [
        [112.0, 112.4, 110.1, 110.4],
        [110.4, 110.7, 107.8, 108.0],
        [108.0, 108.3, 105.2, 105.5],
        [105.5, 105.9, 103.0, 103.3],
        [103.3, 103.6, 101.5, 101.8], // End of flagpole
        [101.8, 102.9, 101.6, 102.6],
        [102.6, 103.4, 102.1, 102.4],
        [102.4, 103.8, 102.3, 103.5],
        [103.5, 104.2, 102.9, 103.2],
        [103.2, 104.6, 103.0, 104.3],
        [104.3, 104.9, 103.6, 103.8],
        [103.8, 105.0, 103.5, 104.5],
        [104.5, 104.7, 101.9, 102.1], // Breakdown!
        [102.1, 102.6, 100.0, 100.3],
        [100.3, 100.9, 98.3, 98.6],
        [98.6, 99.1, 97.0, 97.3],
        [97.3, 97.9, 95.6, 95.9],
        [95.9, 96.5, 94.3, 94.6],
      ],
      10
    ),
  },
  {
    id: "pat-head-shoulders",
    name: "Head & Shoulders (H&S) — Cara Entry Bahu Kanan vs Neckline",
    shortName: "Head & Shoulders",
    group: "chart-pattern",
    signal: "bearish",
    role: "Reversal",
    reliability: "Tinggi",
    market: "both",
    timeframeHint: "D1 / H4 / H1",
    bestFor: "Puncak Tren XAUUSD · BTC · Major Pairs",
    rrTarget: "1 : 2.5 – 1 : 4.0",
    anatomy:
      "Tiga puncak berurutan di akhir tren naik: Bahu Kiri (Left Shoulder), Kepala yang lebih tinggi (Head), dan Bahu Kanan yang gagal menembus Kepala (Lower High / Right Shoulder), dihubungkan oleh garis Neckline di bawahnya.",
    psychology:
      "Kepala (Head) adalah dorongan beli terakhir yang menyapu likuiditas atas. Bahu Kanan yang lebih rendah (Lower High) membuktikan buyer sudah kehabisan daya beli dan distribusi institusi selesai.",
    proFieldPractice:
      "BEDA PRO VS PEMULA: Pemula selalu menunggu Neckline pecah (padahal sering terlambat & SL lebar). Trader pro justru memantau BAHU KANAN saat sejajar dengan Supply Bahu Kiri (jika ada CHoCH LTF/Pin Bar di Bahu Kanan → SL sangat tipis & R:R bisa 1:4!), lalu menambah/konfirmasi saat Neckline breakdown + retest.",
    entryConservative: "Tunggu Neckline pecah tegas lalu SELL pada retest Neckline (SBR).",
    entrySniper: "SELL di puncak Bahu Kanan (sejajar Supply Bahu Kiri) setelah muncul konfirmasi bearish candle/CHoCH LTF.",
    stopLossRule: "Entry Bahu Kanan: tepat di atas puncak Head (atau sedikit di atas Supply Bahu Kanan). Entry Neckline: di atas Bahu Kanan.",
    tp1Rule: "Neckline (untuk Sniper Bahu Kanan) atau 1:1.5 R → partial 50% & geser BE.",
    tp2Rule: "Measured Move = jarak Head ke Neckline diproyeksikan ke bawah Neckline.",
    invalidationRule: "Harga naik menembus puncak Head (membatalkan seluruh struktur distribusi).",
    validChecklist: [
      "Terbentuk di puncak tren naik yang sudah matang (bukan di dasar tren turun!).",
      "Bahu Kanan lebih rendah dari Head (konfirmasi Lower High).",
      "Volume menyusut di Head dan Bahu Kanan, lalu meledak saat breakdown Neckline.",
    ],
    fakeoutTraps: [
      "Memaksakan pola H&S di tengah tren sideways sempit atau saat tren D1 masih sangat impulsif tanpa tanda distribusi.",
    ],
    keyLevel: 104.5,
    keyLevelLabel: "Neckline H&S",
    entryPrice: 104.4,
    stopLossPrice: 107.6,
    tp1Price: 100.8,
    tp2Price: 98.2,
    revealSplitIndex: 14,
    markers: [
      { candleIndex: 2, position: "aboveBar", shape: "circle", color: "#38bdf8", text: "BAHU KIRI" },
      { candleIndex: 6, position: "aboveBar", shape: "circle", color: "#f59e0b", text: "HEAD" },
      { candleIndex: 10, position: "aboveBar", shape: "arrowDown", color: "#f43f5e", text: "BAHU KANAN (SNIPER)" },
      { candleIndex: 13, position: "aboveBar", shape: "arrowDown", color: "#38bdf8", text: "NECKLINE RETEST" },
      { candleIndex: 18, position: "belowBar", shape: "arrowUp", color: "#10b981", text: "TP2 HIT" },
    ],
    candles: ohlc(
      [
        [102.0, 104.2, 101.8, 104.0],
        [104.0, 106.2, 103.8, 105.9],
        [105.9, 107.4, 105.5, 106.8], // Left Shoulder (107.4)
        [106.8, 107.0, 104.6, 104.9], // Neckline touch 1
        [104.9, 107.1, 104.7, 106.9],
        [106.9, 109.2, 106.7, 108.9],
        [108.9, 110.4, 108.3, 108.6], // Head (110.4)
        [108.6, 108.8, 106.2, 106.5],
        [106.5, 106.8, 104.5, 104.8], // Neckline touch 2 (104.5)
        [104.8, 106.8, 104.6, 106.5],
        [106.5, 107.5, 105.9, 106.1], // Right Shoulder (107.5)
        [106.1, 106.3, 104.2, 104.4],
        [104.4, 104.6, 102.9, 103.2], // Neckline break!
        [103.2, 104.7, 103.0, 104.4], // Neckline retest -> Conservative Entry!
        [104.4, 104.6, 102.1, 102.4],
        [102.4, 102.8, 100.7, 101.0],
        [101.0, 101.5, 99.4, 99.7],
        [99.7, 100.2, 98.4, 98.7],
        [98.7, 99.1, 97.6, 97.9],
      ],
      11
    ),
  },
];
