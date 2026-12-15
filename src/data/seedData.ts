import { TradeVaultState, CandlePoint } from "@/types/trading";

function makeDates(count: number, startMonth = 1): string[] {
  const dates: string[] = [];
  const base = new Date(Date.UTC(2026, startMonth - 1, 1));
  for (let i = 0; i < count; i++) {
    const d = new Date(base.getTime() + i * 86400000);
    dates.push(d.toISOString().slice(0, 10));
  }
  return dates;
}

function buildCandles(
  ohlc: [number, number, number, number][],
  startMonth = 1
): CandlePoint[] {
  const dates = makeDates(ohlc.length, startMonth);
  return ohlc.map(([open, high, low, close], idx) => ({
    time: dates[idx],
    open,
    high,
    low,
    close,
  }));
}

export const SEED_STATE: TradeVaultState = {
  version: 1,
  settings: {
    traderName: "Ilham",
    forexBalance: 5000,
    cryptoBalance: 3000,
    defaultRiskPct: 1,
  },
  articles: [
    {
      id: "art-mtf-analysis",
      title: "Multi-Timeframe Analysis (Top-Down HTF ke LTF)",
      category: "analisis",
      market: "both",
      timeframe: "D1 → H4 → M15",
      session: "Semua Sesi",
      summary:
        "Menyelaraskan arah tren besar (Daily/H4) dengan area POI dan eksekusi presisi di M15/M5 agar tidak melawan arus institusi.",
      content: `## Prinsip Utama Top-Down Analysis
Jangan pernah mencari entry di M5/M15 sebelum tahu di mana posisi harga pada struktur Daily dan H4.

### 1. Daily (D1) — Menentukan Bias Utama
- Tandai **Previous Day High (PDH)** dan **Previous Day Low (PDL)**.
- Cek struktur swing: apakah membentuk Higher High / Higher Low (Bullish) atau Lower High / Lower Low (Bearish).
- Identifikasi area Supply/Demand mayor yang belum termitigasi.

### 2. H4 / H1 — Peta Likuiditas & POI (Point of Interest)
- Cari zona **Order Block (OB)**, **Fair Value Gap (FVG)**, atau **Support-Resistance Flip** searah bias D1.
- Tandai Equal Highs (EQH) / Equal Lows (EQL) sebagai target likuiditas (magnet harga).

### 3. M15 / M5 — Konfirmasi & Eksekusi
- Tunggu harga benar-benar masuk ke area POI H4/H1.
- Jangan pakai limit order buta jika volatilitas tinggi; tunggu konfirmasi **CHoCH (Change of Character)** atau candle rejection kuat (Engulfing / Pin Bar).`,
      entryRule: "Harga masuk POI H4 searah tren D1 + muncul CHoCH/Engulfing di M15.",
      stopLossRule: "Di luar swing high/low valid terdekat (+ buffer spread 2-5 pips).",
      takeProfitRule: "TP1 di likuiditas terdekat (1:2 R), sisanya trailing ke swing HTF.",
      invalidationRule: "Body candle H4 close menembus area POI dengan momentum penuh.",
      tags: ["MTF", "HTF Bias", "Price Action", "Struktur"],
      grade: "A+",
      pinned: true,
      updatedAt: "2026-12-10",
    },
    {
      id: "art-killzone-forex",
      title: "Peta Sesi Forex & Killzone (WIB) untuk XAUUSD & Major Pairs",
      category: "analisis",
      market: "forex",
      timeframe: "H1 / M15",
      session: "London & New York",
      summary:
        "Memahami siklus AMD (Accumulation, Manipulation, Distribution) berdasarkan jam buka sesi Asia, London, dan New York dalam waktu WIB.",
      content: `## Siklus Harian Pasar Forex (Power of 3 / AMD)
Mayoritas pergerakan valid Forex & Gold terjadi pada jendela likuiditas tinggi (**Killzone**).

### Jadwal Utama (Waktu Indonesia Barat / WIB)
- **Asia Range (06:00 – 13:00 WIB):** Biasanya konsolidasi/akumulasi. Tandai **Asia High** & **Asia Low** sebagai kolam likuiditas.
- **London Killzone (14:00 – 17:00 WIB):** Sering terjadi **Judas Swing** (sapuan likuiditas Asia High/Low) sebelum bergerak ke arah tren sebenarnya.
- **New York Killzone (19:00 – 22:30 WIB):** Volatilitas puncak karena overlap London–NY dan rilis data ekonomi AS (CPI, NFP, Jobless Claims).

### Catatan Praktis
Hindari membuka posisi baru saat spread melebar menjelang penutupan harian (04:00 – 05:30 WIB).`,
      entryRule: "Tunggu sweep Asia High/Low di London Open atau retest NY Open.",
      stopLossRule: "Di atas/bawah wick sweep likuiditas.",
      takeProfitRule: "Targetkan sisi berlawanan Asia Range atau PDH/PDL.",
      invalidationRule: "Tidak ada reaksi setelah 2 jam masuk Killzone (pasar sideways/choppy).",
      tags: ["Killzone", "XAUUSD", "London Session", "AMD"],
      grade: "A+",
      pinned: true,
      updatedAt: "2026-12-12",
    },
    {
      id: "art-crypto-rotation",
      title: "Analisis Rotasi Crypto: BTC.D, USDT.D & Funding Rate",
      category: "analisis",
      market: "crypto",
      timeframe: "D1 / H4",
      session: "24/7 Crypto",
      summary:
        "Cara membaca arus modal di pasar Crypto lewat kombinasi Bitcoin Dominance, Tether Dominance, dan Open Interest sebelum entry altcoin.",
      content: `## Matriks Arus Modal Crypto
Trading altcoin tanpa mengecek **BTC**, **BTC.D**, dan **USDT.D** sama seperti berlayar tanpa melihat arah angin.

### Membaca Kombinasi Dominasi
- **BTC Naik + BTC.D Naik:** Modal fokus ke Bitcoin — prioritaskan LONG BTC, hindari altcoin lemah.
- **BTC Sideways/Naik Pelan + BTC.D Turun:** Fase terbaik untuk **Altcoin Breakout** (SOL, ETH, narrative leaders).
- **USDT.D Breakout Naik:** Risk-off! Dana keluar ke stablecoin — kurangi leverage dan siapkan skenario SHORT atau wait & see.

### Filter Derivatif (Futures)
- **Funding Rate terlalu positif (> 0.05%) + OI melonjak:** Waspada long squeeze mendadak.
- **Funding negatif saat harga di Support HTF:** Potensi bahan bakar short squeeze yang eksplosif.`,
      entryRule: "USDT.D reject resistance + BTC stabil di atas support H4.",
      stopLossRule: "Wajib pakai hard stop di exchange; hindari mental SL di crypto futures.",
      takeProfitRule: "Scale out bertahap (30% di 1:2, 40% di 1:3, 30% runner).",
      invalidationRule: "BTC breakdown support kunci H4 dengan volume tinggi.",
      tags: ["BTC.D", "USDT.D", "Altcoin", "Derivatives"],
      grade: "A",
      pinned: false,
      updatedAt: "2026-12-11",
    },
    {
      id: "art-smc-ob-fvg",
      title: "Teknik Smart Money: BOS, CHoCH, Order Block & FVG",
      category: "teknik",
      market: "both",
      timeframe: "H4 / M15",
      session: "London / NY / Crypto",
      summary:
        "Panduan membedakan Break of Structure (kontinuasi) vs Change of Character (pembalikan) serta syarat Order Block yang valid.",
      content: `## Elemen Inti Smart Money Concept (SMC)

### 1. BOS vs CHoCH
- **BOS (Break of Structure):** Candle close menembus swing searah tren → konfirmasi kelanjutan tren.
- **CHoCH (Change of Character):** Penembusan struktur internal pertama melawan tren sebelumnya → sinyal awal perubahan arah (valid jika terjadi di area HTF POI).

### 2. Syarat Order Block (OB) High-Probability
Tidak semua candle terakhir sebelum impuls adalah OB valid. Pastikan memenuhi **3 dari 4 syarat**:
1. Menyapu likuiditas (*liquidity sweep*) sebelumnya.
2. Meninggalkan **Fair Value Gap (FVG / Imbalance)** yang jelas.
3. Menyebabkan **BOS / CHoCH** dengan candle close yang tegas.
4. Masih **fresh / unmitigated** (belum pernah disentuh ulang).`,
      entryRule: "Limit di batas awal FVG atau Open Order Block (atau 50% EQ OB untuk R:R lebih tajam).",
      stopLossRule: "Tepat di luar ekstrem wick Order Block.",
      takeProfitRule: "External Range Liquidity (High/Low mayor).",
      invalidationRule: "Harga membuat candle close penuh melewati seluruh body Order Block.",
      tags: ["SMC", "Order Block", "FVG", "CHoCH"],
      grade: "A+",
      pinned: true,
      updatedAt: "2026-12-13",
    },
    {
      id: "art-strat-london-sweep",
      title: "Playbook: London Liquidity Sweep + M5 MSS (XAUUSD & EURUSD)",
      category: "strategi",
      market: "forex",
      timeframe: "H1 Context / M5 Entry",
      session: "London (14:00 - 17:00 WIB)",
      summary:
        "Strategi intraday berprobabilitas tinggi memanfaatkan stop-hunt Asia High/Low pada pembukaan sesi London.",
      content: `## SOP Strategi London Liquidity Sweep

### Langkah Eksekusi
1. **Pukul 13:30 WIB:** Tandai garis horizontal pada **Asia High** dan **Asia Low** (rentang 06:00–13:00 WIB). Pastikan bias H4 mendukung arah reversal atau continuation.
2. **Pukul 14:00–15:30 WIB:** Tunggu harga menyapu (sweep) salah satu sisi Asia Range dengan wick panjang namun gagal lanjut.
3. **Konfirmasi M5:** Tunggu **Market Structure Shift (MSS)** disertai FVG searah tujuan baru.
4. **Eksekusi:** Pasang entry pada retest FVG M5 dengan risiko maksimal **1%**.

### Filter Anti-Loss
- **SKIP** jika range sesi Asia sudah terlalu lebar (> 150 pips di Gold atau > 45 pips di EURUSD).
- **SKIP** jika ada news Red Folder besar dalam 30 menit ke depan.`,
      entryRule: "Sweep Asia High/Low + MSS M5 dengan displacement kuat + retest FVG.",
      stopLossRule: "Di atas/bawah wick sweep (maksimal 25-35 pips untuk XAUUSD, 12-18 pips EURUSD).",
      takeProfitRule: "Minimal 1:2.5 R atau target sisi berlawanan Asia Range.",
      invalidationRule: "Candle M15 close kuat di luar Asia Range tanpa penolakan.",
      tags: ["Playbook", "XAUUSD", "EURUSD", "Liquidity Sweep"],
      grade: "A+",
      pinned: true,
      updatedAt: "2026-12-14",
    },
    {
      id: "art-strat-crypto-swing",
      title: "Playbook: BTC/ETH H4 Order Block + FVG Retest Swing",
      category: "strategi",
      market: "crypto",
      timeframe: "D1 Bias / H4 Setup / H1 Trigger",
      session: "24/7 Crypto",
      summary:
        "Strategi swing bersih untuk BTC, ETH, dan SOL tanpa harus menatap chart M1 seharian. Cocok untuk Spot maupun Futures low-leverage.",
      content: `## SOP Crypto H4 Swing Retest

### Kondisi Ideal
- Tren D1 jelas (harga di atas EMA 50 & struktur HH/HL untuk Long).
- Muncul candle impulsif H4 dengan volume di atas rata-rata yang mencetak BOS + meninggalkan FVG bersih.

### Eksekusi & Manajemen Posisi
1. Tandai area **Discount (< 50% Fibonacci leg impulsif)** yang berimpitan dengan FVG / OB H4.
2. Saat harga pullback ke zona tersebut, cek konfirmasi di H1 (Bullish Engulfing atau hammer rejection dengan volume beli).
3. Gunakan leverage efektif maksimal **3x–5x** (risiko tetap dihitung berdasarkan jarak SL, bukan leverage!).
4. Pindahkan SL ke Breakeven setelah harga menembus 1:1.5 R.`,
      entryRule: "Pullback ke zona Discount + FVG H4 + konfirmasi bullish close di H1.",
      stopLossRule: "Di bawah swing low OB H4 (biasanya 2% – 3.5% jarak spot).",
      takeProfitRule: "TP1: Swing High sebelumnya (1:2), TP2: Ekstensi Fib 1.272 (1:3.5).",
      invalidationRule: "Candle H4 close di bawah low OB atau terjadi berita makro negatif ekstrem.",
      tags: ["Playbook", "BTC", "Swing", "Low Leverage"],
      grade: "A",
      pinned: false,
      updatedAt: "2026-12-13",
    },
    {
      id: "art-cara-risk-mgmt",
      title: "Cara Manajemen Risiko 1% & Aturan Daily Drawdown (Anti MC)",
      category: "cara",
      market: "both",
      timeframe: "Semua TF",
      session: "Semua Sesi",
      summary:
        "Protokol proteksi modal wajib sebelum klik tombol Buy/Sell agar akun tetap bertahan melewati rangkaian losing streak.",
      content: `## Protokol Proteksi Modal Pribadi

### 1. Risiko Tetap Per Trade
- **Setup A+:** Risiko **1%** dari total equity.
- **Setup B:** Risiko **0.5%** saja.
- **Setup C / Raguan:** **0% (NO TRADE)**.

### 2. Circuit Breaker (Rem Darurat)
- **Max Daily Loss:** **2%** (2x SL beruntun dalam sehari → wajib tutup chart sampai besok).
- **Max Weekly Loss:** **5%** (berhenti trading sisa minggu, evaluasi jurnal sepenuhnya).
- **Max Open Risk Bersamaan:** Jangan buka 2 pair berkorelasi tinggi (misal EURUSD & GBPUSD atau BTC & ETH) masing-masing 1% di arah sama, karena risiko efektifnya jadi 2%!

### 3. Rumus Emas Lot / Position Size
Selalu hitung ukuran posisi dari **Risk USD ÷ Jarak Stop Loss**, bukan menebak-nebak lot atau pakai ukuran lot tetap.`,
      entryRule: "Wajib hitung lot di Kalkulator Risiko sebelum order dipasang.",
      stopLossRule: "SL selalu dipasang di sistem begitu posisi terbuka — dilarang menggeser SL menjauh!",
      takeProfitRule: "Minimum R:R 1:2 agar winrate 40% pun tetap profit secara matematis.",
      invalidationRule: "Melanggar batas Daily Loss 2% = wajib libur 24 jam.",
      tags: ["Risk Management", "SOP", "Psikologi", "Anti MC"],
      grade: "A+",
      pinned: true,
      updatedAt: "2026-12-14",
    },
  ],
  fundamentals: [
    {
      id: "fund-usd",
      asset: "USD (DXY)",
      market: "forex",
      bias: "bullish",
      impact: "high",
      catalyst: "FOMC Rate Path & US Core CPI",
      summary:
        "Yield obligasi AS (US10Y) masih bertahan tinggi sementara data tenaga kerja tetap solid. Pasar memantau apakah The Fed menahan suku bunga lebih lama.",
      keyMetrics: "Fed Funds Rate, Core CPI YoY, NFP, US10Y Yield",
      watchLevels: "Support DXY 104.20 | Resistance 107.00",
      updatedAt: "2026-12-14",
    },
    {
      id: "fund-xau",
      asset: "XAUUSD (Gold)",
      market: "forex",
      bias: "bullish",
      impact: "high",
      catalyst: "Pembelian Bank Sentral & Tensi Geopolitik",
      summary:
        "Permintaan fisik bank sentral dan status safe-haven menjaga struktur makro Gold tetap bullish, meski pullback tajam sering terjadi saat USD menguat mendadak pasca rilis CPI/NFP.",
      keyMetrics: "Real Yields (TIPS), DXY, Permintaan Safe-Haven",
      watchLevels: "Demand H4 2610–2625 | Supply 2710–2725",
      updatedAt: "2026-12-14",
    },
    {
      id: "fund-eur",
      asset: "EUR (EURUSD)",
      market: "forex",
      bias: "bearish",
      impact: "medium",
      catalyst: "Divergensi Kebijakan ECB vs The Fed",
      summary:
        "Pertumbuhan manufaktur Zona Euro (PMI Jerman) relatif melambat sehingga ECB cenderung lebih dovish dibanding The Fed.",
      keyMetrics: "ECB Deposit Rate, German PMI, Eurozone CPI",
      watchLevels: "Resistance 1.0620 | Support 1.0450",
      updatedAt: "2026-12-13",
    },
    {
      id: "fund-jpy",
      asset: "JPY (USDJPY)",
      market: "forex",
      bias: "neutral",
      impact: "high",
      catalyst: "Spekulasi Kenaikan Suku Bunga BoJ & Intervensi",
      summary:
        "Pergerakan dua arah sangat tajam karena tarik-menarik antara spread yield AS–Jepang dan ancaman kenaikan suku bunga/intervensi Bank of Japan.",
      keyMetrics: "BoJ Policy Rate, Tokyo Core CPI, US10Y",
      watchLevels: "Zona Waspada Intervensi 155.00 – 158.00",
      updatedAt: "2026-12-13",
    },
    {
      id: "fund-btc",
      asset: "BTC (Bitcoin)",
      market: "crypto",
      bias: "bullish",
      impact: "high",
      catalyst: "Arus Masuk Spot ETF & Likuiditas Global (M2)",
      summary:
        "Net inflow institusi melalui Spot Bitcoin ETF serta suplai di exchange yang terus menyusut mendukung struktur tren naik jangka menengah.",
      keyMetrics: "Spot ETF Net Flow, Exchange Reserve, Global M2, Funding Rate",
      watchLevels: "Support Makro $92,000 | Resistance Psikologis $105,000",
      updatedAt: "2026-12-14",
    },
    {
      id: "fund-eth-alt",
      asset: "ETH & Altcoins (SOL/L1)",
      market: "crypto",
      bias: "neutral",
      impact: "medium",
      catalyst: "Pergerakan Rasio ETH/BTC & BTC Dominance",
      summary:
        "Altcoin besar mulai menunjukkan kekuatan relatif saat BTC berkonsolidasi. Fokus hanya pada aset dengan volume tinggi, TVL tumbuh, dan narasi kuat.",
      keyMetrics: "ETH/BTC Ratio, BTC.D, Stablecoin Inflow, TVL DeFi",
      watchLevels: "Pantau breakdown BTC.D di bawah 58% untuk konfirmasi rotasi altcoin",
      updatedAt: "2026-12-14",
    },
  ],
  patterns: [
    {
      id: "pat-bull-engulfing",
      name: "Bullish Engulfing (di Area Demand)",
      group: "candlestick",
      signal: "bullish",
      reliability: "Tinggi",
      market: "both",
      timeframeHint: "H4 / H1 / M15",
      description:
        "Candle hijau (bullish) besar yang body-nya menelan penuh body candle merah sebelumnya tepat di area Support/Demand.",
      psychology:
        "Seller awalnya mencoba menekan harga lebih rendah, namun buyer masuk secara agresif menyerap seluruh likuiditas jual dan menutup candle di atas harga buka candle sebelumnya.",
      confirmation:
        "Terjadi di area Demand/Support HTF (bukan di tengah ruang kosong) dan lebih valid jika disertai lonjakan volume.",
      entryGuide:
        "Entry saat candle close atau pasang limit order di 50% retracement body candle engulfing untuk R:R lebih optimal.",
      invalidation: "Candle berikutnya close di bawah low candle engulfing.",
      keyLevel: 100.5,
      keyLevelLabel: "Zona Demand / Support",
      revealSplitIndex: 14,
      candles: buildCandles([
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
        [99.8, 102.3, 99.6, 102.1],
        [102.1, 102.4, 101.0, 101.5],
        [101.5, 103.4, 101.3, 103.2],
        [103.2, 104.8, 102.9, 104.5],
        [104.5, 105.6, 104.0, 105.2],
        [105.2, 106.8, 104.9, 106.5],
        [106.5, 107.4, 105.8, 107.1],
        [107.1, 108.5, 106.8, 108.2],
      ]),
      personalNote: "Paling akurat di XAUUSD H1 saat sesi London menyentuh Demand H4.",
    },
    {
      id: "pat-bear-pinbar",
      name: "Bearish Pin Bar / Shooting Star Rejection",
      group: "candlestick",
      signal: "bearish",
      reliability: "Tinggi",
      market: "both",
      timeframeHint: "H4 / H1 / M15",
      description:
        "Candle dengan ekor atas (upper wick) minimal 2x–3x panjang body kecilnya di dekat area Resistance atau Supply.",
      psychology:
        "Buyer sempat mendorong harga breakout di atas resistance (memicu breakout trader & stop loss seller), lalu institusi langsung melepas order jual besar sehingga harga ditutup jatuh di dekat low.",
      confirmation:
        "Ekor atas menyapu swing high sebelumnya (liquidity sweep) dan body ditutup bearish atau sangat kecil di sepertiga bawah candle.",
      entryGuide:
        "Entry saat break low pin bar atau retest 38%–50% ekor atas pada timeframe lebih kecil.",
      invalidation: "Harga menembus dan close di atas ujung ekor atas pin bar.",
      keyLevel: 112.0,
      keyLevelLabel: "Zona Supply / Resistance",
      revealSplitIndex: 13,
      candles: buildCandles(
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
          [111.8, 114.6, 111.0, 111.2],
          [111.2, 112.2, 109.6, 109.9],
          [109.9, 110.4, 108.3, 108.5],
          [108.5, 109.1, 107.2, 107.5],
          [107.5, 108.2, 106.4, 106.7],
          [106.7, 107.3, 105.5, 105.8],
          [105.8, 106.3, 104.4, 104.7],
          [104.7, 105.2, 103.6, 103.9],
        ],
        2
      ),
    },
    {
      id: "pat-morning-star",
      name: "Morning Star Reversal (3-Candle)",
      group: "candlestick",
      signal: "bullish",
      reliability: "Tinggi",
      market: "both",
      timeframeHint: "D1 / H4 / H1",
      description:
        "Pola pembalikan 3 candle: candle bearish kuat → candle kecil ragu-ragu (Doji/Spinning Top) → candle bullish besar yang menutup di atas 50% candle pertama.",
      psychology:
        "Momentum jual habis di candle kedua (keseimbangan sementara), lalu buyer mengambil alih kendali secara dominan pada candle ketiga.",
      confirmation:
        "Candle ketiga wajib close minimal melewati titik tengah (50%) body candle pertama.",
      entryGuide: "Entry setelah candle ke-3 close atau tunggu pullback tipis ke area high candle ke-2.",
      invalidation: "Low candle tengah (star) tertembus oleh candle close.",
      keyLevel: 96.5,
      keyLevelLabel: "Support Mayor",
      revealSplitIndex: 13,
      candles: buildCandles(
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
          [98.1, 99.6, 97.7, 99.3],
          [99.3, 100.8, 98.9, 100.5],
          [100.5, 101.9, 100.1, 101.6],
          [101.6, 103.2, 101.2, 102.9],
          [102.9, 104.1, 102.4, 103.8],
          [103.8, 105.5, 103.5, 105.2],
        ],
        3
      ),
    },
    {
      id: "pat-smc-choch-ob",
      name: "Bullish CHoCH + Order Block Retest (SMC)",
      group: "structure",
      signal: "bullish",
      reliability: "Tinggi",
      market: "both",
      timeframeHint: "H4 POI → M15 Trigger",
      description:
        "Setelah tren turun menyentuh area Demand HTF, harga tiba-tiba menembus Lower High terakhir (CHoCH) dengan displacement, lalu kembali menguji Order Block untuk melanjutkan kenaikan.",
      psychology:
        "Institusi mengakumulasi posisi beli di area diskon, mematahkan struktur seller, lalu kembali menjemput sisa order yang belum tereksekusi di zona OB/FVG.",
      confirmation:
        "Tembusan CHoCH harus berupa candle body close yang tegas (bukan sekadar wick tipis) dan menyisakan FVG.",
      entryGuide: "Pasang Buy Limit di Open Order Block / batas FVG setelah CHoCH terkonfirmasi.",
      invalidation: "Harga menembus low ekstrem yang membentuk Order Block.",
      keyLevel: 103.5,
      keyLevelLabel: "Level CHoCH (Lower High)",
      revealSplitIndex: 15,
      candles: buildCandles(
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
          [100.2, 100.5, 99.1, 99.4],
          [99.4, 101.9, 99.3, 101.6],
          [101.6, 104.4, 101.4, 104.1],
          [104.1, 105.2, 103.5, 103.9],
          [103.9, 104.1, 102.0, 102.2],
          [102.2, 102.5, 100.3, 100.8],
          [100.8, 103.1, 100.6, 102.8],
          [102.8, 105.3, 102.5, 105.0],
          [105.0, 106.8, 104.6, 106.4],
          [106.4, 108.2, 106.0, 107.9],
          [107.9, 109.6, 107.5, 109.2],
        ],
        4
      ),
    },
    {
      id: "pat-liq-sweep",
      name: "Bearish Liquidity Sweep (Stop Hunt) + Displacement",
      group: "structure",
      signal: "bearish",
      reliability: "Tinggi",
      market: "both",
      timeframeHint: "M15 / M5 (Killzone)",
      description:
        "Harga membentuk Equal Highs (resistance rapi yang menggoda retail memasang SL & Buy Stop), lalu menyapu ke atas sekilas sebelum jatuh deras.",
      psychology:
        "Market maker membutuhkan likuiditas beli untuk mengisi posisi jual dalam ukuran besar. Sapuan di atas Equal Highs memicu stop loss seller dan breakout buyer bersamaan.",
      confirmation:
        "Setelah wick menyapu Equal Highs, candle langsung close kembali di bawah level resistance diikuti candle bearish impulsif (MSS).",
      entryGuide: "Entry pada retest FVG bearish pertama pasca sapuan likuiditas.",
      invalidation: "Harga menerima harga (close beruntun) di atas puncak sweep.",
      keyLevel: 108.0,
      keyLevelLabel: "Equal Highs (Pool Likuiditas)",
      revealSplitIndex: 14,
      candles: buildCandles(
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
          [107.8, 109.9, 107.4, 107.5],
          [107.5, 107.8, 105.1, 105.3],
          [105.3, 106.6, 105.0, 106.2],
          [106.2, 106.5, 103.9, 104.2],
          [104.2, 104.6, 102.5, 102.8],
          [102.8, 103.3, 101.4, 101.7],
          [101.7, 102.2, 100.3, 100.6],
          [100.6, 101.1, 99.4, 99.7],
        ],
        5
      ),
    },
    {
      id: "pat-double-bottom",
      name: "Double Bottom (W-Pattern) Neckline Retest",
      group: "chart-pattern",
      signal: "bullish",
      reliability: "Menengah",
      market: "both",
      timeframeHint: "H4 / H1",
      description:
        "Harga gagal menembus support dua kali berturut-turut membentuk huruf W, lalu menembus Neckline dan melakukan retest bersih sebelum reli.",
      psychology:
        "Dua kali penolakan di level harga yang sama membuktikan ada permintaan kuat yang bertahan; penembusan neckline memaksa short seller menutup posisi.",
      confirmation:
        "Candle close meyakinkan di atas Neckline (lebih kuat jika bottom kedua sedikit menyapu bottom pertama / bullish divergence RSI).",
      entryGuide: "Entry saat retest Neckline yang kini berubah fungsi menjadi Support (SBR → RBS).",
      invalidation: "Harga gagal bertahan di atas neckline dan kembali jatuh jauh ke dalam range.",
      keyLevel: 105.0,
      keyLevelLabel: "Neckline Breakout",
      revealSplitIndex: 15,
      candles: buildCandles(
        [
          [109.0, 109.4, 107.2, 107.5],
          [107.5, 107.8, 105.3, 105.6],
          [105.6, 106.0, 103.2, 103.5],
          [103.5, 103.8, 101.0, 101.4],
          [101.4, 102.1, 100.2, 101.8],
          [101.8, 103.6, 101.5, 103.3],
          [103.3, 105.1, 103.0, 104.8],
          [104.8, 105.2, 103.6, 103.9],
          [103.9, 104.2, 102.1, 102.4],
          [102.4, 102.7, 100.4, 100.8],
          [100.8, 102.3, 100.1, 102.0],
          [102.0, 103.8, 101.8, 103.5],
          [103.5, 105.0, 103.2, 104.7],
          [104.7, 106.6, 104.5, 106.3],
          [106.3, 106.8, 104.9, 105.3],
          [105.3, 107.2, 105.0, 107.0],
          [107.0, 108.5, 106.7, 108.2],
          [108.2, 109.8, 107.9, 109.4],
          [109.4, 110.9, 109.0, 110.5],
        ],
        6
      ),
    },
    {
      id: "pat-bear-flag",
      name: "Bearish Flag Continuation",
      group: "chart-pattern",
      signal: "bearish",
      reliability: "Tinggi",
      market: "crypto",
      timeframeHint: "H4 / H1 / M15",
      description:
        "Penurunan impulsif tajam (tiang bendera) diikuti konsolidasi miring naik pelan dengan volume menyusut, lalu breakdown melanjutkan tren turun.",
      psychology:
        "Short seller melakukan profit taking sebagian sementara buyer terlambat mencoba menangkap pisau jatuh, menciptakan channel naik lemah sebelum gelombang jual kedua menghantam.",
      confirmation:
        "Candle bearish tegas close menembus garis support channel bawah dengan peningkatan volume.",
      entryGuide: "Entry pada breakdown close atau retest garis bawah channel flag.",
      invalidation: "Harga menembus batas atas channel dan melebihi 61.8% panjang tiang penurunan.",
      keyLevel: 102.2,
      keyLevelLabel: "Batas Bawah Flag",
      revealSplitIndex: 13,
      candles: buildCandles(
        [
          [112.0, 112.4, 110.1, 110.4],
          [110.4, 110.7, 107.8, 108.0],
          [108.0, 108.3, 105.2, 105.5],
          [105.5, 105.9, 103.0, 103.3],
          [103.3, 103.6, 101.5, 101.8],
          [101.8, 102.9, 101.6, 102.6],
          [102.6, 103.4, 102.1, 102.4],
          [102.4, 103.8, 102.3, 103.5],
          [103.5, 104.2, 102.9, 103.2],
          [103.2, 104.6, 103.0, 104.3],
          [104.3, 104.9, 103.6, 103.8],
          [103.8, 105.0, 103.5, 104.5],
          [104.5, 104.8, 102.0, 102.3],
          [102.3, 102.7, 100.1, 100.4],
          [100.4, 101.0, 98.4, 98.7],
          [98.7, 99.2, 97.1, 97.4],
          [97.4, 98.0, 95.8, 96.1],
          [96.1, 96.7, 94.6, 94.9],
        ],
        7
      ),
    },
  ],
  checklist: [
    {
      id: "chk-1",
      group: "HTF & Struktur",
      label: "Bias Daily & H4 jelas (tidak berada di tengah range sideways)",
      weight: 2,
      market: "both",
    },
    {
      id: "chk-2",
      group: "HTF & Struktur",
      label: "Entry searah struktur utama atau terjadi CHoCH valid di POI HTF",
      weight: 2,
      market: "both",
    },
    {
      id: "chk-3",
      group: "Area POI",
      label: "Harga sudah menyentuh area POI valid (Order Block / FVG / SnR Key Level)",
      weight: 2,
      market: "both",
    },
    {
      id: "chk-4",
      group: "Area POI",
      label: "Ada sapuan likuiditas (Liquidity Sweep / Asia High-Low / Equal Highs-Lows)",
      weight: 1,
      market: "both",
    },
    {
      id: "chk-5",
      group: "Konfirmasi Candle",
      label: "Sudah ada konfirmasi candle close (Engulfing / Pin Bar / MSS), bukan menebak",
      weight: 2,
      market: "both",
    },
    {
      id: "chk-6",
      group: "Fundamental & Risiko",
      label: "Tidak ada berita Red Folder (CPI/NFP/FOMC) dalam 30 menit ke depan",
      weight: 2,
      market: "forex",
    },
    {
      id: "chk-7",
      group: "Fundamental & Risiko",
      label: "BTC & USDT.D mendukung arah posisi (tidak melawan tren BTC utama)",
      weight: 2,
      market: "crypto",
    },
    {
      id: "chk-8",
      group: "Fundamental & Risiko",
      label: "Risk:Reward minimal 1:2 dan risiko sudah dihitung <= 1% equity",
      weight: 2,
      market: "both",
    },
    {
      id: "chk-9",
      group: "Fundamental & Risiko",
      label: "Kondisi emosi tenang (bukan FOMO, bukan balas dendam setelah SL)",
      weight: 2,
      market: "both",
    },
  ],
  journal: [
    {
      id: "jrn-1",
      date: "2026-12-02",
      market: "forex",
      pair: "XAUUSD",
      direction: "LONG",
      session: "London",
      strategy: "London Liquidity Sweep",
      timeframe: "M15",
      entryPrice: "2632.50",
      stopLoss: "2626.50",
      takeProfit: "2647.50",
      riskUsd: 50,
      pnlUsd: 125,
      rMultiple: 2.5,
      result: "WIN",
      emotion: "Disiplin",
      setupGrade: "A+",
      beforeNote: "Asia Low disapu tepat pukul 14:15 WIB di zona Demand H4. Muncul Bullish Engulfing M15.",
      afterNote: "Eksekusi sabar sesuai SOP, TP kena bersih di sesi awal New York.",
    },
    {
      id: "jrn-2",
      date: "2026-12-04",
      market: "crypto",
      pair: "BTCUSDT",
      direction: "LONG",
      session: "24/7 Crypto",
      strategy: "H4 Order Block + FVG Retest",
      timeframe: "H4",
      entryPrice: "94200",
      stopLoss: "92800",
      takeProfit: "98400",
      riskUsd: 30,
      pnlUsd: 90,
      rMultiple: 3.0,
      result: "WIN",
      emotion: "Disiplin",
      setupGrade: "A+",
      beforeNote: "Pullback ke FVG H4 + USDT.D reject resistance. Funding rate netral.",
      afterNote: "Sangat rapi, tidak terburu-buru close saat konsolidasi di 96k.",
    },
    {
      id: "jrn-3",
      date: "2026-12-06",
      market: "forex",
      pair: "EURUSD",
      direction: "SHORT",
      session: "New York",
      strategy: "SMC CHoCH + OB",
      timeframe: "M15",
      entryPrice: "1.0585",
      stopLoss: "1.0600",
      takeProfit: "1.0545",
      riskUsd: 50,
      pnlUsd: -50,
      rMultiple: -1.0,
      result: "LOSS",
      emotion: "FOMO",
      setupGrade: "B",
      beforeNote: "Masuk terlalu cepat sebelum candle M15 benar-benar close di zona Supply.",
      afterNote: "Pelajaran: tunggu close candle konfirmasi! Kena wick stop-hunt dulu baru turun.",
    },
    {
      id: "jrn-4",
      date: "2026-12-09",
      market: "crypto",
      pair: "SOLUSDT",
      direction: "LONG",
      session: "24/7 Crypto",
      strategy: "H4 Order Block + FVG Retest",
      timeframe: "H1",
      entryPrice: "214.50",
      stopLoss: "208.50",
      takeProfit: "228.50",
      riskUsd: 30,
      pnlUsd: 70,
      rMultiple: 2.33,
      result: "WIN",
      emotion: "Disiplin",
      setupGrade: "A+",
      beforeNote: "BTC stabil, BTC.D mulai turun, SOL membentuk Bullish Engulfing di Demand H4.",
      afterNote: "TP tercapai dalam 18 jam. Rasio R:R sesuai rencana.",
    },
    {
      id: "jrn-5",
      date: "2026-12-11",
      market: "forex",
      pair: "GBPUSD",
      direction: "SHORT",
      session: "London",
      strategy: "London Liquidity Sweep",
      timeframe: "M15",
      entryPrice: "1.2740",
      stopLoss: "1.2758",
      takeProfit: "1.2695",
      riskUsd: 50,
      pnlUsd: 110,
      rMultiple: 2.2,
      result: "WIN",
      emotion: "Disiplin",
      setupGrade: "A+",
      beforeNote: "Sweep Asia High dengan Pin Bar bearish tajam + DXY memantul dari support.",
      afterNote: "Move SL ke BE setelah 1:1.5, sisanya kena TP penuh.",
    },
    {
      id: "jrn-6",
      date: "2026-12-13",
      market: "crypto",
      pair: "ETHUSDT",
      direction: "SHORT",
      session: "24/7 Crypto",
      strategy: "Bearish Flag Breakdown",
      timeframe: "H1",
      entryPrice: "3860",
      stopLoss: "3910",
      takeProfit: "3740",
      riskUsd: 30,
      pnlUsd: -30,
      rMultiple: -1.0,
      result: "LOSS",
      emotion: "Ragu-ragu",
      setupGrade: "B",
      beforeNote: "Melawan bias makro BTC yang masih bullish di Daily.",
      afterNote: "Jangan short altcoin kuat saat BTC masih di atas support utama.",
    },
  ],
  notes: [
    {
      id: "note-outlook-1",
      title: "Daily Market Outlook — XAUUSD & BTC",
      folder: "Daily Outlook",
      market: "both",
      content: `### XAUUSD (Gold)
- Bias H4 masih Bullish selama bertahan di atas 2615.
- Pantau London Open (14:00 WIB): cari sapuan Asia Low untuk setup LONG.
- Waspada volatilitas tinggi menjelang data makro AS pukul 20:30 WIB.

### BTCUSDT
- Struktur H4 mencetak Higher Low baru; area menarik untuk buy on dip di zona FVG 94,000–94,800.
- Jika BTC.D turun di bawah 58%, fokuskan watchlist ke SOL dan ETH.`,
      tags: ["XAUUSD", "BTC", "Watchlist"],
      pinned: true,
      updatedAt: "2026-12-15",
    },
    {
      id: "note-psy-1",
      title: "Aturan Emas Psikologi Pribadi",
      folder: "Psikologi",
      market: "both",
      content: `1. **Melewatkan peluang itu GRATIS**, tapi FOMO di tempat yang salah itu MAHAL.
2. Market selalu ada besok. Tidak perlu memaksa entry setiap hari jika tidak ada setup A+.
3. Setelah 1x menang besar, turunkan ego — jangan langsung menaikkan risiko menjadi 3% di trade berikutnya.
4. Tugas saya bukan menebak masa depan, tapi mengeksekusi probabilitas dengan risiko terukur.`,
      tags: ["Mindset", "Disiplin", "Anti-FOMO"],
      pinned: true,
      updatedAt: "2026-12-12",
    },
    {
      id: "note-eval-1",
      title: "Evaluasi Mingguan — Minggu ke-2 Desember",
      folder: "Evaluasi Mingguan",
      market: "both",
      content: `### Apa yang Berjalan Baik
- Setup **London Liquidity Sweep** di XAUUSD dan GBPUSD memberikan hasil sangat konsisten (+4.7R).
- Disiplin memakai Pre-Trade Checklist berhasil menghindari 2 entry buruk saat news.

### Yang Harus Diperbaiki
- Dua loss minggu ini sama-sama berasal dari setup **Grade B** (masuk sebelum konfirmasi close & melawan tren BTC).
- Target minggu depan: **Hanya ambil Setup Grade A+**.`,
      tags: ["Review", "Mingguan"],
      pinned: false,
      updatedAt: "2026-12-14",
    },
  ],
};
