import { CandlePoint, SingleMarket, TradeDirection } from "@/types/trading";

export interface SimPriceLine {
  price: number;
  label: string;
  color: string;
  style?: "solid" | "dashed" | "dotted";
}

export interface SimMarker {
  candleIndex: number;
  position: "aboveBar" | "belowBar";
  shape: "arrowUp" | "arrowDown" | "circle";
  color: string;
  text: string;
}

export interface SimulationStep {
  stepNumber: number;
  phase: string;
  title: string;
  visibleCandles: number;
  statusBadge: "ANALISIS" | "MANIPULASI" | "ENTRY" | "MANAGE BE" | "HIT TP";
  explanation: string;
  actionChecklist: string[];
  psychologyNote: string;
  floatingR: string;
  priceLines: SimPriceLine[];
  markers: SimMarker[];
}

export interface StrategySimulation {
  id: string;
  title: string;
  shortTitle: string;
  market: SingleMarket;
  pair: string;
  direction: TradeDirection;
  style: "Intraday" | "Swing" | "Sniper";
  difficulty: "Pemula" | "Menengah" | "Lanjutan";
  timeframes: string;
  bestSession: string;
  winrateEstimate: string;
  rrRatio: number;
  summary: string;
  // Exact trade parameters for live Position Sizing preview
  entryPrice: number;
  stopLoss: number;
  tp1Price: number;
  tp2Price: number;
  pipFactor: number; // e.g. 10 for XAUUSD (0.1 = 1 pip), 10000 for EURUSD/GBPUSD, 1 for crypto
  pipValuePerLot: number; // $ per pip per 1 standard lot (Forex), ignored for crypto
  priceDecimals: number;
  unitLabel: string; // "pips" or "%"
  candles: CandlePoint[];
  steps: SimulationStep[];
  validConditions: string[];
  commonTraps: string[];
  managementPlan: {
    whenTp1: string;
    whenDrawdown: string;
    invalidation: string;
  };
}

function generateDates(count: number, monthOffset = 0): string[] {
  const out: string[] = [];
  const start = new Date(Date.UTC(2026, monthOffset, 1));
  for (let i = 0; i < count; i++) {
    const d = new Date(start.getTime() + i * 86400000);
    out.push(d.toISOString().slice(0, 10));
  }
  return out;
}

function makeOhlc(rows: [number, number, number, number][], monthOffset = 0): CandlePoint[] {
  const dates = generateDates(rows.length, monthOffset);
  return rows.map(([open, high, low, close], i) => ({
    time: dates[i],
    open,
    high,
    low,
    close,
  }));
}

export const STRATEGY_SIMULATIONS: StrategySimulation[] = [
  {
    id: "sim-xau-london-sweep",
    title: "London Liquidity Sweep + M5/M15 MSS (XAUUSD)",
    shortTitle: "London Sweep XAUUSD",
    market: "forex",
    pair: "XAUUSD",
    direction: "LONG",
    style: "Intraday",
    difficulty: "Menengah",
    timeframes: "H4 Bias → M15/M5 Entry",
    bestSession: "London Open (14:00–17:00 WIB)",
    winrateEstimate: "55% – 65%",
    rrRatio: 3.0,
    summary:
      "Memanfaatkan jebakan pembukaan sesi London (Judas Swing) yang menyapu Stop Loss di bawah Asia Low tepat di zona Demand H4, lalu masuk pada retest FVG setelah struktur berbalik naik (MSS).",
    entryPrice: 2628.5,
    stopLoss: 2622.5,
    tp1Price: 2637.5,
    tp2Price: 2646.5,
    pipFactor: 10,
    pipValuePerLot: 10,
    priceDecimals: 2,
    unitLabel: "pips",
    candles: makeOhlc(
      [
        // 0-9: Asia consolidation range between 2626.0 (Asia Low) and 2635.0 (Asia High)
        [2631.0, 2634.2, 2629.5, 2633.0],
        [2633.0, 2635.2, 2630.8, 2631.5],
        [2631.5, 2633.6, 2628.0, 2628.8],
        [2628.8, 2631.0, 2626.4, 2629.8],
        [2629.8, 2633.8, 2629.0, 2633.2],
        [2633.2, 2635.0, 2631.2, 2631.8],
        [2631.8, 2632.5, 2627.5, 2628.2],
        [2628.2, 2630.5, 2626.5, 2629.4],
        [2629.4, 2631.2, 2627.0, 2627.6],
        [2627.6, 2629.0, 2626.2, 2627.0],
        // 10-12: London Open Judas Swing sweeps below Asia Low (2626.0) down to 2623.1, rejects hard
        [2627.0, 2627.8, 2624.2, 2624.8],
        [2624.8, 2627.2, 2623.1, 2626.9],
        // 12-14: Displacement bullish + MSS breaks internal high 2630.5 leaving FVG around 2627.5-2629.2
        [2626.9, 2631.6, 2626.5, 2631.2],
        [2631.2, 2633.8, 2630.4, 2633.4],
        // 14-16: Clean pullback into FVG 2628.5 -> ENTRY TRIGGER
        [2633.4, 2633.8, 2629.6, 2630.1],
        [2630.1, 2630.8, 2628.2, 2629.9],
        [2629.9, 2633.4, 2629.5, 2633.0],
        // 17-20: Rally hits TP1 (2637.5 = 1:1.5R -> Move SL to BE)
        [2633.0, 2636.2, 2632.2, 2635.8],
        [2635.8, 2638.4, 2634.9, 2637.9],
        [2637.9, 2639.0, 2635.6, 2636.8],
        // 20-25: Continuation to TP2 (2646.5 = 1:3.0R)
        [2636.8, 2640.5, 2636.2, 2640.1],
        [2640.1, 2642.8, 2639.0, 2642.4],
        [2642.4, 2644.6, 2641.2, 2644.2],
        [2644.2, 2647.5, 2643.5, 2646.9],
        [2646.9, 2648.8, 2645.4, 2647.6],
      ],
      0
    ),
    steps: [
      {
        stepNumber: 1,
        phase: "Mapping Sesi",
        title: "Tandai Asia Range & Bias H4",
        visibleCandles: 10,
        statusBadge: "ANALISIS",
        explanation:
          "Bias H4 XAUUSD sedang Bullish dan harga mendekati zona Demand H4. Selama sesi Asia (06:00–13:00 WIB), harga bergerak sempit di antara Asia High (2635.20) dan Asia Low (2626.20). Di bawah Asia Low terkumpul banyak Stop Loss buyer retail — itulah kolam likuiditas.",
        actionChecklist: [
          "Tandai garis Asia High (2635.20) dan Asia Low (2626.20).",
          "Jangan entry saat masih di tengah range Asia yang sempit.",
          "Siapkan alarm jika harga menyentuh bawah 2626.20 menjelang London Open.",
        ],
        psychologyNote:
          "Sabar adalah senjata utama di tahap ini. Trader pemula sering bosan dan entry asal di tengah range Asia lalu kena whipsaw.",
        floatingR: "0.0R (Wait)",
        priceLines: [
          { price: 2635.2, label: "Asia High (Target Likuiditas)", color: "#38bdf8", style: "dashed" },
          { price: 2626.2, label: "Asia Low (Pool SL)", color: "#f59e0b", style: "dashed" },
        ],
        markers: [],
      },
      {
        stepNumber: 2,
        phase: "Manipulasi",
        title: "London Judas Swing Menyapu Asia Low",
        visibleCandles: 12,
        statusBadge: "MANIPULASI",
        explanation:
          "Tepat di pembukaan London (14:00 WIB), harga didorong turun menembus Asia Low ke 2623.10. Retail yang memasang Sell Breakout ikut terjebak, dan SL buyer tersapu. Namun lihat candle berikutnya: muncul ekor bawah panjang dan harga langsung ditutup kembali di atas 2626.20!",
        actionChecklist: [
          "Amati apakah penembusan bawah Asia Low gagal lanjut (wick rejection).",
          "Belum saatnya Buy langsung! Tunggu konfirmasi patah struktur (MSS).",
        ],
        psychologyNote:
          "Institusi baru saja 'mengisi bensin' likuiditas beli dari Stop Loss trader retail. Jangan panik mengira tren langsung berubah bearish.",
        floatingR: "0.0R (Siaga)",
        priceLines: [
          { price: 2635.2, label: "Asia High", color: "#38bdf8", style: "dashed" },
          { price: 2626.2, label: "Asia Low (Disapu!)", color: "#f59e0b", style: "dashed" },
        ],
        markers: [
          {
            candleIndex: 11,
            position: "belowBar",
            shape: "arrowUp",
            color: "#f59e0b",
            text: "LIQUIDITY SWEEP",
          },
        ],
      },
      {
        stepNumber: 3,
        phase: "Eksekusi Entry",
        title: "Displacement MSS + Entry Retest FVG",
        visibleCandles: 16,
        statusBadge: "ENTRY",
        explanation:
          "Muncul 2 candle bullish kuat (Displacement) yang mematahkan struktur internal (MSS) dan meninggalkan celah Fair Value Gap (FVG) di 2627.50–2629.50. Saat harga melakukan pullback sehat ke 2628.50, kita eksekusi BUY LIMIT dengan SL aman tepat di bawah ujung sweep (2622.50 = 60 pips).",
        actionChecklist: [
          "Entry BUY di 2628.50 (zona FVG / 50% displacement).",
          "Stop Loss wajib dipasang di sistem: 2622.50 (di bawah wick sweep 2623.10).",
          "Target TP1: 2637.50 (1:1.5R) dan TP2: 2646.50 (1:3.0R).",
        ],
        psychologyNote:
          "Karena SL jelas dan risiko sudah dibatasi 1% akun, kamu bisa masuk posisi dengan tenang tanpa deg-degan.",
        floatingR: "+0.2R (Open)",
        priceLines: [
          { price: 2646.5, label: "TP2 (+3.0R)", color: "#10b981", style: "solid" },
          { price: 2637.5, label: "TP1 (+1.5R / BE)", color: "#34d399", style: "dashed" },
          { price: 2628.5, label: "ENTRY BUY 2628.50", color: "#38bdf8", style: "solid" },
          { price: 2622.5, label: "STOP LOSS 2622.50", color: "#f43f5e", style: "solid" },
        ],
        markers: [
          {
            candleIndex: 11,
            position: "belowBar",
            shape: "arrowUp",
            color: "#f59e0b",
            text: "SWEEP",
          },
          {
            candleIndex: 12,
            position: "aboveBar",
            shape: "circle",
            color: "#38bdf8",
            text: "MSS",
          },
          {
            candleIndex: 15,
            position: "belowBar",
            shape: "arrowUp",
            color: "#10b981",
            text: "BUY 2628.50",
          },
        ],
      },
      {
        stepNumber: 4,
        phase: "Manajemen Posisi",
        title: "Tembus Asia High & TP1 — Geser SL ke Breakeven",
        visibleCandles: 20,
        statusBadge: "MANAGE BE",
        explanation:
          "Harga melesat menembus Asia High (2635.20) dan menyentuh TP1 di 2637.50 (+1.5R). Sesuai SOP: tutup 40–50% posisi untuk mengunci profit nyata, lalu geser Stop Loss sisa posisi ke titik Entry (2628.50 / Breakeven). Mulai titik ini, trade menjadi 100% Risk-Free!",
        actionChecklist: [
          "Ambil Partial Profit 40% – 50% di 2637.50.",
          "Geser SL sisa posisi ke 2628.50 (Breakeven + sedikit profit spread).",
          "Biarkan sisa posisi (runner) berjalan menuju target utama saat sesi New York.",
        ],
        psychologyNote:
          "Mengambil partial & menggeser SL ke BE menjaga psikologi tetap dingin saat harga sempat retest tipis di 2635.60.",
        floatingR: "+1.5R (Risk-Free)",
        priceLines: [
          { price: 2646.5, label: "TP2 (+3.0R)", color: "#10b981", style: "solid" },
          { price: 2637.5, label: "TP1 HIT (Partial 50%)", color: "#34d399", style: "dashed" },
          { price: 2628.5, label: "SL -> BREAKEVEN", color: "#f59e0b", style: "solid" },
        ],
        markers: [
          {
            candleIndex: 15,
            position: "belowBar",
            shape: "arrowUp",
            color: "#10b981",
            text: "BUY",
          },
          {
            candleIndex: 18,
            position: "aboveBar",
            shape: "circle",
            color: "#34d399",
            text: "TP1 +1.5R (BE)",
          },
        ],
      },
      {
        stepNumber: 5,
        phase: "Take Profit",
        title: "Ekspansi New York — Target TP2 (+3.0R) Tercapai!",
        visibleCandles: 25,
        statusBadge: "HIT TP",
        explanation:
          "Momentum sesi New York mendorong XAUUSD melanjutkan tren bullish hingga menyentuh TP2 di 2646.50 (+180 pips / +3.0R). Seluruh posisi tertutup otomatis. Tutup chart, catat di Jurnal Trading, dan jangan overtrading lagi hari ini.",
        actionChecklist: [
          "Posisi tertutup penuh di TP2 2646.50 (+3.0R).",
          "Screenshot chart Before & After lalu simpan ke Jurnal Trading.",
          "Selesai untuk hari ini — jaga profit yang sudah didapat!",
        ],
        psychologyNote:
          "1 trade Grade A+ dengan +3.0R sudah cukup menutup 3 kali Stop Loss. Kualitas setup jauh lebih penting daripada kuantitas entry.",
        floatingR: "+3.0R (CLOSED WIN)",
        priceLines: [
          { price: 2646.5, label: "TP2 HIT (+3.0R)", color: "#10b981", style: "solid" },
          { price: 2628.5, label: "ENTRY 2628.50", color: "#38bdf8", style: "dashed" },
          { price: 2622.5, label: "SL Awal", color: "#f43f5e", style: "dotted" },
        ],
        markers: [
          {
            candleIndex: 15,
            position: "belowBar",
            shape: "arrowUp",
            color: "#10b981",
            text: "BUY",
          },
          {
            candleIndex: 18,
            position: "aboveBar",
            shape: "circle",
            color: "#34d399",
            text: "TP1",
          },
          {
            candleIndex: 23,
            position: "aboveBar",
            shape: "arrowDown",
            color: "#10b981",
            text: "TP2 HIT +3R",
          },
        ],
      },
    ],
    validConditions: [
      "Range sesi Asia relatif rapi & tidak terlalu lebar (< 120 pips untuk XAUUSD).",
      "Sweep Asia Low terjadi tepat di zona Demand/Support H4 atau H1.",
      "Displacement naik pasca sweep punya body candle tebal (bukan candle ragu-ragu).",
      "Tidak ada berita Red Folder (CPI/NFP/FOMC) dalam 30 menit ke depan.",
    ],
    commonTraps: [
      "Masuk Buy terburu-buru SEBELUM ada MSS/Displacement (menangkap pisau jatuh).",
      "Meletakkan SL terlalu mepet tepat di bawah body candle, bukan di bawah ujung wick sweep.",
      "Memaksakan setup ini saat tren Daily/H4 sedang turun vertikal tanpa support kuat.",
    ],
    managementPlan: {
      whenTp1: "Tutup 40–50% lot di +1.5R dan pindahkan SL sisa posisi ke Entry (Breakeven).",
      whenDrawdown: "Jika harga berbalik setelah entry, JANGAN geser SL menjauh dan JANGAN averaging/martingale.",
      invalidation: "Candle M15 close penuh di bawah 2623.00 membatalkan seluruh ide Bullish.",
    },
  },
  {
    id: "sim-btc-ob-fvg",
    title: "SMC H4 Order Block + FVG Discount Retest (BTCUSDT)",
    shortTitle: "SMC OB+FVG BTCUSDT",
    market: "crypto",
    pair: "BTCUSDT",
    direction: "LONG",
    style: "Swing",
    difficulty: "Pemula",
    timeframes: "D1 Bias → H4 Setup → H1 Trigger",
    bestSession: "24/7 Crypto (Optimal saat NY Open)",
    winrateEstimate: "58% – 66%",
    rrRatio: 3.2,
    summary:
      "Strategi swing bersih untuk Crypto (Spot maupun Futures low-leverage). Menunggu harga pullback ke zona diskon (<50% Fibonacci) tempat Order Block & FVG H4 berada, lalu entry saat muncul konfirmasi buyer di H1.",
    entryPrice: 94200,
    stopLoss: 92700,
    tp1Price: 96600,
    tp2Price: 99000,
    pipFactor: 1,
    pipValuePerLot: 1,
    priceDecimals: 0,
    unitLabel: "%",
    candles: makeOhlc(
      [
        // 0-5: Base accumulation & Order Block at 93,200 - 94,300
        [93900, 94400, 93400, 93600],
        [93600, 94100, 93200, 93500],
        [93500, 93900, 93050, 93250], // Last bearish candle = Bullish Order Block!
        // 3-8: Strong impulsive BOS breakout above 95,500 leaving clean FVG (93,900 - 94,800)
        [93250, 95100, 93200, 94950],
        [94950, 96400, 94800, 96250],
        [96250, 97200, 95900, 97050],
        [97050, 97600, 96600, 96900],
        [96900, 97400, 96400, 96600],
        // 8-13: Controlled low-volume pullback into Discount + OB/FVG (94,200)
        [96600, 96800, 95700, 95900],
        [95900, 96100, 95200, 95400],
        [95400, 95600, 94600, 94800],
        [94800, 95000, 94050, 94200],
        [94200, 94450, 93650, 93900],
        // 13: H1/H4 Bullish Engulfing confirmation right inside OB -> ENTRY 94,200
        [93900, 95050, 93800, 94900],
        // 14-18: Recovery to Swing High / TP1 (96,600)
        [94900, 95700, 94600, 95550],
        [95550, 96300, 95200, 96100],
        [96100, 96950, 95850, 96750],
        [96750, 97100, 96150, 96450],
        // 18-23: Breakout above old high 97,600 to TP2 (99,000)
        [96450, 97700, 96350, 97550],
        [97550, 98350, 97300, 98200],
        [98200, 99250, 97950, 99100],
        [99100, 99700, 98750, 99400],
      ],
      1
    ),
    steps: [
      {
        stepNumber: 1,
        phase: "Identifikasi BOS",
        title: "Deteksi Impuls Bullish & Tandai Fresh Order Block",
        visibleCandles: 8,
        statusBadge: "ANALISIS",
        explanation:
          "BTCUSDT mencetak dorongan naik sangat kuat dari 93,050 ke 97,600 (Break of Structure / BOS). Jangan pernah FOMO membeli di pucuk 97,600! Tandai candle merah terakhir sebelum lonjakan (93,050–94,300) sebagai Bullish Order Block + FVG di zona Discount (<50% Fibonacci).",
        actionChecklist: [
          "Pastikan tren Daily BTC Bullish dan USDT.D tidak sedang breakout naik.",
          "Tarik Fibonacci dari Low 93,050 ke High 97,600 → zona Discount berada di bawah 95,300.",
          "Tandai zona POI (Order Block + FVG) di 93,600 – 94,400.",
        ],
        psychologyNote:
          "Aturan emas Crypto: Beli saat pasar koreksi tenang di zona diskon, bukan saat semua orang di media sosial berteriak 'To The Moon' di pucuk.",
        floatingR: "0.0R (Wait Pullback)",
        priceLines: [
          { price: 97600, label: "Swing High (Target Eksternal)", color: "#38bdf8", style: "dashed" },
          { price: 95300, label: "50% Equilibrium", color: "#64748b", style: "dotted" },
          { price: 94200, label: "Zona OB + FVG (Discount)", color: "#f59e0b", style: "dashed" },
        ],
        markers: [
          {
            candleIndex: 2,
            position: "belowBar",
            shape: "circle",
            color: "#f59e0b",
            text: "FRESH OB",
          },
          {
            candleIndex: 5,
            position: "aboveBar",
            shape: "circle",
            color: "#10b981",
            text: "BOS",
          },
        ],
      },
      {
        stepNumber: 2,
        phase: "Pullback Sehat",
        title: "Harga Turun Pelan Masuk Zona Diskon & OB",
        visibleCandles: 13,
        statusBadge: "MANIPULASI",
        explanation:
          "Selama 5 candle berturut-turut, BTC melakukan koreksi rapi dengan body candle mengecil (tanda tekanan jual lemah / sekadar profit taking) hingga menyentuh 93,650 tepat di dalam Order Block H4.",
        actionChecklist: [
          "Cek Funding Rate: pastikan sudah kembali netral (tidak ekstrem positif).",
          "Amati reaksi di Timeframe H1/H4 — tunggu muncul candle buyer tegas.",
        ],
        psychologyNote:
          "Saat harga merah 5 candle beruntun, mayoritas retail takut membeli. Padahal justru di sinilah Risk-to-Reward terbaik muncul!",
        floatingR: "0.0R (Harga di POI)",
        priceLines: [
          { price: 97600, label: "Swing High", color: "#38bdf8", style: "dashed" },
          { price: 94200, label: "POI Order Block", color: "#f59e0b", style: "dashed" },
        ],
        markers: [
          {
            candleIndex: 12,
            position: "belowBar",
            shape: "arrowUp",
            color: "#f59e0b",
            text: "TOUCH OB",
          },
        ],
      },
      {
        stepNumber: 3,
        phase: "Konfirmasi & Entry",
        title: "Bullish Engulfing di OB — Eksekusi LONG (Low Leverage)",
        visibleCandles: 14,
        statusBadge: "ENTRY",
        explanation:
          "Candle hijau besar langsung menelan candle merah sebelumnya (Bullish Engulfing), mengonfirmasi buyer institusi mempertahankan Order Block. Eksekusi LONG di 94,200 dengan Stop Loss di bawah low OB (92,700 = jarak 1.59%). Gunakan leverage efektif 3x–5x saja agar jauh dari likuidasi.",
        actionChecklist: [
          "Entry LONG di 94,200 (atau Limit di retest 94,200).",
          "Pasang Hard Stop Loss di Exchange: 92,700 (jarak 1.59%).",
          "TP1 di 96,600 (+1.6R) dan TP2 di 99,000 (+3.2R).",
        ],
        psychologyNote:
          "Di Crypto Futures, leverage tinggi tidak bikin cepat kaya — ukuran posisi yang tepat berdasarkan SL-lah yang membuat akun bertumbuh stabil.",
        floatingR: "+0.4R (Open)",
        priceLines: [
          { price: 99000, label: "TP2 (+3.2R)", color: "#10b981", style: "solid" },
          { price: 96600, label: "TP1 (+1.6R / BE)", color: "#34d399", style: "dashed" },
          { price: 94200, label: "ENTRY LONG 94,200", color: "#38bdf8", style: "solid" },
          { price: 92700, label: "STOP LOSS 92,700", color: "#f43f5e", style: "solid" },
        ],
        markers: [
          {
            candleIndex: 13,
            position: "belowBar",
            shape: "arrowUp",
            color: "#10b981",
            text: "LONG 94,200",
          },
        ],
      },
      {
        stepNumber: 4,
        phase: "Manajemen Posisi",
        title: "TP1 Tercapai — Amankan Modal & Siapkan Breakout High",
        visibleCandles: 18,
        statusBadge: "MANAGE BE",
        explanation:
          "BTC naik mulus menembus 96,600 (+1.6R). Tutup 40% posisi untuk mengunci profit di dompet USDT dan geser Stop Loss ke 94,300 (Breakeven + fee trading). Kini kita bebas stres menunggu breakout high 97,600.",
        actionChecklist: [
          "Take Profit Partial 40% di 96,600.",
          "Geser SL ke 94,300 (menutup biaya taker/maker fee).",
          "Pantau apakah volume meningkat saat mendekati 97,600.",
        ],
        psychologyNote:
          "Banyak trader panik menutup seluruh posisi saat muncul 1 candle merah kecil di 96,450. Dengan SL sudah di BE, kamu punya ruang napas membiarkan runner bekerja.",
        floatingR: "+1.6R (Risk-Free)",
        priceLines: [
          { price: 99000, label: "TP2 (+3.2R)", color: "#10b981", style: "solid" },
          { price: 96600, label: "TP1 HIT (Partial 40%)", color: "#34d399", style: "dashed" },
          { price: 94200, label: "SL -> BREAKEVEN", color: "#f59e0b", style: "solid" },
        ],
        markers: [
          {
            candleIndex: 13,
            position: "belowBar",
            shape: "arrowUp",
            color: "#10b981",
            text: "LONG",
          },
          {
            candleIndex: 16,
            position: "aboveBar",
            shape: "circle",
            color: "#34d399",
            text: "TP1 +1.6R",
          },
        ],
      },
      {
        stepNumber: 5,
        phase: "Target Akhir",
        title: "Breakout Swing High & Hit TP2 99,000 (+3.2R)",
        visibleCandles: 22,
        statusBadge: "HIT TP",
        explanation:
          "BTC menembus resistance 97,600 dengan momentum kuat dan langsung menyapu target TP2 di 99,000 (+5.1% gerak spot / +3.2R). Trade swing yang sangat tenang tanpa harus begadang memantau chart M1.",
        actionChecklist: [
          "Seluruh posisi ditutup di 99,000 (+3.2R).",
          "Catat di Jurnal: strategi H4 OB+FVG, emosi Disiplin.",
        ],
        psychologyNote:
          "Swing di H4 menyaring 90% noise chart kecil dan cocok jika kamu punya aktivitas lain sehari-hari.",
        floatingR: "+3.2R (CLOSED WIN)",
        priceLines: [
          { price: 99000, label: "TP2 HIT (+3.2R)", color: "#10b981", style: "solid" },
          { price: 94200, label: "ENTRY 94,200", color: "#38bdf8", style: "dashed" },
          { price: 92700, label: "SL Awal", color: "#f43f5e", style: "dotted" },
        ],
        markers: [
          {
            candleIndex: 13,
            position: "belowBar",
            shape: "arrowUp",
            color: "#10b981",
            text: "LONG",
          },
          {
            candleIndex: 20,
            position: "aboveBar",
            shape: "arrowDown",
            color: "#10b981",
            text: "TP2 HIT +3.2R",
          },
        ],
      },
    ],
    validConditions: [
      "Struktur D1 & H4 jelas mencetak Higher High & Higher Low.",
      "Order Block masih fresh (belum pernah dites ulang) dan berada di bawah 50% Fib.",
      "Koreksi turun ke OB berlangsung pelan (bukan crash panik volume raksasa).",
      "Jarak SL logis (1.5% – 3.5%) dan tidak melebihi batas likuidasi.",
    ],
    commonTraps: [
      "Memakai leverage 20x–50x sehingga tersentuh likuidasi hanya karena wick tipis.",
      "Membeli Order Block yang sudah disentuh 3 kali (likuiditas buyer-nya sudah habis).",
      "Tetap LONG altcoin padahal BTC sedang breakdown support mayor.",
    ],
    managementPlan: {
      whenTp1: "Ambil 40% profit di TP1 (+1.6R) dan pindahkan SL ke Entry + 0.1% untuk cover fee.",
      whenDrawdown: "Biarkan hard SL di exchange bekerja otomatis; jangan pernah menambah margin untuk menahan rugi.",
      invalidation: "Candle H4 close penuh di bawah 92,900 membatalkan skenario bullish swing.",
    },
  },
  {
    id: "sim-eurusd-sbr-pinbar",
    title: "Support-Become-Resistance (SBR) Flip + Pin Bar (EURUSD)",
    shortTitle: "SBR Flip EURUSD",
    market: "forex",
    pair: "EURUSD",
    direction: "SHORT",
    style: "Intraday",
    difficulty: "Pemula",
    timeframes: "H4 Struktur → H1/M15 Entry",
    bestSession: "London & NY Overlap (19:00–22:00 WIB)",
    winrateEstimate: "52% – 60%",
    rrRatio: 3.0,
    summary:
      "Teknik Price Action klasik paling abadi: menunggu Support kunci pecah (Breakdown), lalu menunggu harga kembali menguji level tersebut yang kini berubah fungsi menjadi Resistance (SBR) disertai Pin Bar penolakan.",
    entryPrice: 1.0574,
    stopLoss: 1.0592,
    tp1Price: 1.0547,
    tp2Price: 1.052,
    pipFactor: 10000,
    pipValuePerLot: 10,
    priceDecimals: 4,
    unitLabel: "pips",
    candles: makeOhlc(
      [
        // 0-6: Support floor at 1.0580 tested twice
        [1.0615, 1.0622, 1.0598, 1.0602],
        [1.0602, 1.0606, 1.0581, 1.0586],
        [1.0586, 1.0608, 1.0582, 1.0604],
        [1.0604, 1.0612, 1.0588, 1.0592],
        [1.0592, 1.0596, 1.0580, 1.0585],
        [1.0585, 1.0601, 1.0582, 1.0597],
        // 6-8: Decisive breakdown below 1.0580!
        [1.0597, 1.0599, 1.0572, 1.0574],
        [1.0574, 1.0577, 1.0556, 1.0559],
        [1.0559, 1.0564, 1.0550, 1.0554],
        // 9-12: Pullback retest up into 1.0580 (now SBR Resistance)
        [1.0554, 1.0566, 1.0552, 1.0564],
        [1.0564, 1.0576, 1.0561, 1.0573],
        // 11: Bearish Pin Bar rejection! Upper wick pokes 1.0589, closes bearish at 1.0574
        [1.0573, 1.0589, 1.0571, 1.0574],
        // 12-16: Drop towards TP1 (1.0547)
        [1.0574, 1.0578, 1.0559, 1.0561],
        [1.0561, 1.0565, 1.0551, 1.0553],
        [1.0553, 1.0557, 1.0544, 1.0546],
        [1.0546, 1.0554, 1.0545, 1.0551],
        // 16-20: Continuation down to TP2 (1.0520)
        [1.0551, 1.0553, 1.0537, 1.0539],
        [1.0539, 1.0542, 1.0528, 1.0530],
        [1.0530, 1.0534, 1.0518, 1.0521],
        [1.0521, 1.0526, 1.0514, 1.0517],
      ],
      2
    ),
    steps: [
      {
        stepNumber: 1,
        phase: "Breakdown Support",
        title: "Support Mayor 1.0580 Pecah dengan Candle Penuh",
        visibleCandles: 9,
        statusBadge: "ANALISIS",
        explanation:
          "EURUSD sebelumnya memantul dua kali di lantai Support 1.0580. Kini muncul candle bearish tebal yang memecah dan close tegas jauh di bawah 1.0580 hingga 1.0550. Jangan kejar SELL di bawah karena SL akan terlalu lebar; tunggu retest ke 1.0580!",
        actionChecklist: [
          "Pastikan breakdown bukan sekadar ekor (body candle close tegas di bawah 1.0580).",
          "Tandai garis horizontal 1.0580 sebagai zona SBR (Support Become Resistance).",
          "Cek DXY: ideal jika DXY sedang memantul naik dari support.",
        ],
        psychologyNote:
          "Kesalahan paling klasik pemula adalah langsung mengejar SELL di 1.0554 tepat saat harga sudah terlalu jauh dari resistance.",
        floatingR: "0.0R (Wait Retest)",
        priceLines: [
          { price: 1.058, label: "Zona SBR (Eks-Support 1.0580)", color: "#f59e0b", style: "dashed" },
        ],
        markers: [
          {
            candleIndex: 6,
            position: "aboveBar",
            shape: "arrowDown",
            color: "#f43f5e",
            text: "BREAKDOWN",
          },
        ],
      },
      {
        stepNumber: 2,
        phase: "Retest & Rejection",
        title: "Muncul Bearish Pin Bar Tajam di Zona SBR",
        visibleCandles: 12,
        statusBadge: "ENTRY",
        explanation:
          "Harga naik kembali menguji 1.0580. Buyer sempat mendorong hingga 1.0589, namun langsung dihantam seller membentuk Pin Bar dengan ekor atas panjang dan close di 1.0574. Ini konfirmasi valid: eksekusi SELL di 1.0574, SL di atas ekor pin bar (1.0592 = 18 pips).",
        actionChecklist: [
          "Entry SELL saat candle Pin Bar close di 1.0574.",
          "Stop Loss di 1.0592 (18 pips — 3 pips di atas ujung ekor 1.0589).",
          "TP1 di 1.0547 (+1.5R) dan TP2 di 1.0520 (+3.0R).",
        ],
        psychologyNote:
          "Dengan menunggu retest + Pin Bar, SL kamu hanya 18 pips (bukan 40 pips jika tadi mengejar di bawah). Inilah rahasia R:R besar!",
        floatingR: "0.0R (Entry)",
        priceLines: [
          { price: 1.0592, label: "STOP LOSS 1.0592 (18 pips)", color: "#f43f5e", style: "solid" },
          { price: 1.0574, label: "ENTRY SELL 1.0574", color: "#38bdf8", style: "solid" },
          { price: 1.0547, label: "TP1 (+1.5R / BE)", color: "#34d399", style: "dashed" },
          { price: 1.052, label: "TP2 (+3.0R)", color: "#10b981", style: "solid" },
        ],
        markers: [
          {
            candleIndex: 11,
            position: "aboveBar",
            shape: "arrowDown",
            color: "#f43f5e",
            text: "PIN BAR → SELL",
          },
        ],
      },
      {
        stepNumber: 3,
        phase: "Manajemen Posisi",
        title: "TP1 1.0547 Tersentuh — Kunci Partial & Geser BE",
        visibleCandles: 16,
        statusBadge: "MANAGE BE",
        explanation:
          "Seller langsung mendominasi tanpa pernah mendekati SL kita. Harga menembus low sebelumnya dan menyentuh TP1 di 1.0547 (+27 pips / +1.5R). Ambil partial 50% dan pindahkan SL sisa posisi ke 1.0574 (Breakeven).",
        actionChecklist: [
          "Tutup 50% posisi di 1.0547 (+1.5R).",
          "Pindahkan SL sisa lot ke 1.0574 (BE).",
        ],
        psychologyNote:
          "Posisi sudah aman. Bahkan jika tiba-tiba muncul berita tak terduga, hasil terburukmu tetap profit dari partial TP1.",
        floatingR: "+1.5R (Risk-Free)",
        priceLines: [
          { price: 1.0574, label: "SL -> BREAKEVEN", color: "#f59e0b", style: "solid" },
          { price: 1.0547, label: "TP1 HIT (Partial 50%)", color: "#34d399", style: "dashed" },
          { price: 1.052, label: "TP2 (+3.0R)", color: "#10b981", style: "solid" },
        ],
        markers: [
          {
            candleIndex: 11,
            position: "aboveBar",
            shape: "arrowDown",
            color: "#f43f5e",
            text: "SELL",
          },
          {
            candleIndex: 14,
            position: "belowBar",
            shape: "circle",
            color: "#34d399",
            text: "TP1 +1.5R",
          },
        ],
      },
      {
        stepNumber: 4,
        phase: "Take Profit",
        title: "Penurunan Berlanjut — Hit TP2 1.0520 (+3.0R)",
        visibleCandles: 20,
        statusBadge: "HIT TP",
        explanation:
          "Setelah retest minor, tekanan jual berlanjut hingga menyentuh target akhir TP2 di 1.0520 (+54 pips / +3.0R). Simpel, bersih, tanpa perlu 10 indikator menumpuk di layar.",
        actionChecklist: [
          "Trade selesai dengan +3.0R bersih.",
          "Catat pair EURUSD + strategi SBR Flip di Jurnal Trading.",
        ],
        psychologyNote:
          "Strategi sederhana yang dieksekusi dengan disiplin selalu mengalahkan sistem rumit yang dieksekusi dengan FOMO.",
        floatingR: "+3.0R (CLOSED WIN)",
        priceLines: [
          { price: 1.0592, label: "SL Awal", color: "#f43f5e", style: "dotted" },
          { price: 1.0574, label: "ENTRY SELL", color: "#38bdf8", style: "dashed" },
          { price: 1.052, label: "TP2 HIT (+3.0R)", color: "#10b981", style: "solid" },
        ],
        markers: [
          {
            candleIndex: 11,
            position: "aboveBar",
            shape: "arrowDown",
            color: "#f43f5e",
            text: "SELL",
          },
          {
            candleIndex: 18,
            position: "belowBar",
            shape: "arrowUp",
            color: "#10b981",
            text: "TP2 HIT +3R",
          },
        ],
      },
    ],
    validConditions: [
      "Level Support sebelumnya jelas terlihat (minimal 2x pantulan kuat di H1/H4).",
      "Breakdown terjadi dengan candle momentum besar, bukan candle kecil tipis.",
      "Saat retest muncul konfirmasi candlestick (Pin Bar, Bearish Engulfing, atau Evening Star).",
    ],
    commonTraps: [
      "Masuk SELL saat candle pertama menembus support padahal itu Fakeout (langsung ditarik naik lagi).",
      "Memasang Sell Limit buta di 1.0580 saat momentum naik retest sangat vertikal tanpa penolakan.",
    ],
    managementPlan: {
      whenTp1: "Partial 50% di +1.5R (1.0547) lalu geser SL ke Breakeven.",
      whenDrawdown: "Terima SL 18 pips jika tertembus — itu artinya breakdown tadi adalah false breakout.",
      invalidation: "Candle H1 close penuh kembali di atas 1.0590 membatalkan bias bearish.",
    },
  },
  {
    id: "sim-sol-break-retest",
    title: "Break & Retest Resistance Momentum (SOLUSDT)",
    shortTitle: "Break & Retest SOL",
    market: "crypto",
    pair: "SOLUSDT",
    direction: "LONG",
    style: "Swing",
    difficulty: "Pemula",
    timeframes: "H4 Struktur → H1 Entry",
    bestSession: "Saat BTC Stabil & BTC.D Turun",
    winrateEstimate: "54% – 62%",
    rrRatio: 3.0,
    summary:
      "Menangkap reli altcoin bervolume besar saat menembus resistance konsolidasi dengan candle marubozu, lalu masuk aman pada retest pertama di area resistance yang berubah jadi support (RBS).",
    entryPrice: 216.0,
    stopLoss: 210.0,
    tp1Price: 225.0,
    tp2Price: 234.0,
    pipFactor: 1,
    pipValuePerLot: 1,
    priceDecimals: 2,
    unitLabel: "%",
    candles: makeOhlc(
      [
        // 0-7: Ascending compression under 215.00 resistance
        [204.0, 211.0, 203.0, 210.2],
        [210.2, 214.8, 209.0, 213.8],
        [213.8, 215.0, 208.5, 209.4],
        [209.4, 212.5, 208.0, 211.8],
        [211.8, 214.9, 210.8, 214.1],
        [214.1, 215.1, 211.2, 212.0],
        [212.0, 214.8, 211.6, 214.4],
        // 7-8: Strong Marubozu Breakout above 215.00!
        [214.4, 221.5, 214.1, 220.8],
        [220.8, 223.2, 219.2, 220.0],
        // 9-11: Healthy retest back to 215.00 (RBS) -> Hammer + Entry at 216.00
        [220.0, 220.4, 216.8, 217.4],
        [217.4, 218.2, 214.7, 216.1],
        [216.1, 219.8, 215.8, 219.4],
        // 12-15: Rally hits TP1 (225.00)
        [219.4, 223.0, 218.8, 222.5],
        [222.5, 226.2, 221.8, 225.6],
        [225.6, 227.0, 223.8, 224.8],
        // 15-19: Expansion to TP2 (234.00)
        [224.8, 229.4, 224.4, 228.9],
        [228.9, 232.1, 228.0, 231.5],
        [231.5, 235.2, 230.8, 234.6],
        [234.6, 236.5, 233.2, 235.4],
      ],
      3
    ),
    steps: [
      {
        stepNumber: 1,
        phase: "Kompresi & Breakout",
        title: "Ascending Pressure + Breakout Tegas di Atas $215",
        visibleCandles: 9,
        statusBadge: "ANALISIS",
        explanation:
          "SOLUSDT berulang kali menekan resistance $215 sambil membentuk Higher Lows (203 → 208 → 211) — tanda buyer makin agresif. Akhirnya candle marubozu besar menembus $215 hingga $223. Jangan FOMO di $223; tunggu harga turun mengetes ulang $215!",
        actionChecklist: [
          "Pastikan BTC stabil/naik dan BTC Dominance cenderung melemah.",
          "Tandai garis Resistance-Become-Support (RBS) di $215.00.",
          "Tunggu pullback tenang ke zona $215 – $216.",
        ],
        psychologyNote:
          "Di Crypto, 70% breakout pertama akan melakukan retest untuk menggoyang trader FOMO yang masuk pakai leverage tinggi di $223.",
        floatingR: "0.0R (Wait Retest)",
        priceLines: [
          { price: 215.0, label: "Zona RBS ($215.00)", color: "#f59e0b", style: "dashed" },
        ],
        markers: [
          {
            candleIndex: 7,
            position: "belowBar",
            shape: "arrowUp",
            color: "#10b981",
            text: "BREAKOUT!",
          },
        ],
      },
      {
        stepNumber: 2,
        phase: "Retest & Entry",
        title: "Pantulan Hammer Bersih di $215 → Entry LONG $216",
        visibleCandles: 12,
        statusBadge: "ENTRY",
        explanation:
          "SOL turun menguji $214.70 (tepat di area RBS $215) lalu membentuk ekor bawah rejection dan ditutup hijau di $216.10 diikuti candle konfirmasi kuat. Entry LONG di $216.00 dengan SL di bawah swing low konsolidasi ($210.00 = jarak 2.78%).",
        actionChecklist: [
          "Entry LONG di $216.00 (Spot atau Futures max 3x–5x).",
          "Stop Loss: $210.00 (jarak 2.78%).",
          "TP1: $225.00 (+1.5R) · TP2: $234.00 (+3.0R).",
        ],
        psychologyNote:
          "Masuk di retest membuat titik invalidasi sangat jelas: jika kembali jatuh di bawah $210, berarti breakout gagal.",
        floatingR: "+0.5R (Open)",
        priceLines: [
          { price: 234.0, label: "TP2 (+3.0R)", color: "#10b981", style: "solid" },
          { price: 225.0, label: "TP1 (+1.5R / BE)", color: "#34d399", style: "dashed" },
          { price: 216.0, label: "ENTRY LONG $216.00", color: "#38bdf8", style: "solid" },
          { price: 210.0, label: "STOP LOSS $210.00", color: "#f43f5e", style: "solid" },
        ],
        markers: [
          {
            candleIndex: 10,
            position: "belowBar",
            shape: "arrowUp",
            color: "#10b981",
            text: "RETEST → BUY $216",
          },
        ],
      },
      {
        stepNumber: 3,
        phase: "Manajemen Posisi",
        title: "Menembus Puncak $223 & TP1 $225 — Geser SL ke BE",
        visibleCandles: 15,
        statusBadge: "MANAGE BE",
        explanation:
          "SOL melampaui puncak sebelumnya dan mencapai TP1 di $225.00 (+1.5R). Ambil 50% profit dan naikkan SL ke $216.50 agar posisi bebas risiko.",
        actionChecklist: [
          "Partial Profit 50% di $225.00.",
          "Geser SL ke $216.50 (Breakeven + fee).",
        ],
        psychologyNote:
          "Altcoin bisa bergerak sangat liar — mengunci sebagian profit di TP1 melindungi kamu dari flash crash mendadak.",
        floatingR: "+1.5R (Risk-Free)",
        priceLines: [
          { price: 234.0, label: "TP2 (+3.0R)", color: "#10b981", style: "solid" },
          { price: 225.0, label: "TP1 HIT (Partial 50%)", color: "#34d399", style: "dashed" },
          { price: 216.0, label: "SL -> BREAKEVEN", color: "#f59e0b", style: "solid" },
        ],
        markers: [
          {
            candleIndex: 10,
            position: "belowBar",
            shape: "arrowUp",
            color: "#10b981",
            text: "BUY",
          },
          {
            candleIndex: 13,
            position: "aboveBar",
            shape: "circle",
            color: "#34d399",
            text: "TP1 +1.5R",
          },
        ],
      },
      {
        stepNumber: 4,
        phase: "Take Profit",
        title: "Reli Altcoin Berlanjut — Hit TP2 $234 (+3.0R)",
        visibleCandles: 19,
        statusBadge: "HIT TP",
        explanation:
          "Momentum altcoin membawa SOL terus menanjak hingga mencapai TP2 di $234.00 (+8.3% spot / +3.0R). Eksekusi buku teks yang sangat bersih.",
        actionChecklist: [
          "Target TP2 $234.00 tercapai (+3.0R).",
          "Catat hasil di Jurnal Trading.",
        ],
        psychologyNote:
          "Jangan serakah menahan tanpa rencana setelah TP2 kena — selalu hormati target yang sudah ditetapkan sejak awal.",
        floatingR: "+3.0R (CLOSED WIN)",
        priceLines: [
          { price: 234.0, label: "TP2 HIT (+3.0R)", color: "#10b981", style: "solid" },
          { price: 216.0, label: "ENTRY $216", color: "#38bdf8", style: "dashed" },
          { price: 210.0, label: "SL Awal", color: "#f43f5e", style: "dotted" },
        ],
        markers: [
          {
            candleIndex: 10,
            position: "belowBar",
            shape: "arrowUp",
            color: "#10b981",
            text: "BUY",
          },
          {
            candleIndex: 17,
            position: "aboveBar",
            shape: "arrowDown",
            color: "#10b981",
            text: "TP2 HIT +3R",
          },
        ],
      },
    ],
    validConditions: [
      "Ada pola Higher Lows menekan resistance (tanda akumulasi buyer).",
      "Candle breakout punya volume lebih tinggi dari rata-rata 20 candle terakhir.",
      "Retest kembali ke garis breakout disertai wick penolakan bawah.",
    ],
    commonTraps: [
      "Membeli di puncak candle hijau panjang saat breakout pertama (jarak SL kejauhan).",
      "Trading breakout altcoin koin micin berlikuiditas rendah (mudah kena wick manipulasi).",
    ],
    managementPlan: {
      whenTp1: "Ambil 50% di $225 (+1.5R), pindahkan SL ke Entry + 0.2%.",
      whenDrawdown: "Cut loss otomatis di $210 tanpa kompromi.",
      invalidation: "Candle H4 close kembali masuk jauh ke bawah $212.",
    },
  },
  {
    id: "sim-gbpusd-mtf-choch",
    title: "Top-Down Sniper: HTF Supply + LTF CHoCH (GBPUSD)",
    shortTitle: "MTF Sniper GBPUSD",
    market: "forex",
    pair: "GBPUSD",
    direction: "SHORT",
    style: "Sniper",
    difficulty: "Lanjutan",
    timeframes: "D1/H4 Supply → M15 CHoCH Entry",
    bestSession: "London & NY (14:00–21:00 WIB)",
    winrateEstimate: "50% – 58%",
    rrRatio: 3.5,
    summary:
      "Teknik sniper multi-timeframe: menunggu harga masuk ke zona Supply besar (H4/D1), lalu turun ke M15 untuk menunggu patah struktur pertama (CHoCH) agar mendapat SL sangat ketat (16 pips) dan R:R tinggi (1:3.5).",
    entryPrice: 1.2762,
    stopLoss: 1.2778,
    tp1Price: 1.273,
    tp2Price: 1.2706,
    pipFactor: 10000,
    pipValuePerLot: 10,
    priceDecimals: 4,
    unitLabel: "pips",
    candles: makeOhlc(
      [
        // 0-6: M15 uptrend climbing into H4 Supply Zone (1.2765 - 1.2782)
        [1.2718, 1.2732, 1.2715, 1.2729],
        [1.2729, 1.2741, 1.2725, 1.2738],
        [1.2738, 1.2746, 1.2730, 1.2734],
        [1.2734, 1.2752, 1.2732, 1.2749],
        [1.2749, 1.2762, 1.2744, 1.2758],
        [1.2758, 1.2764, 1.2748, 1.2752], // Last Higher Low = 1.2748 (CHoCH trigger level!)
        [1.2752, 1.2777, 1.2750, 1.2772], // Touches H4 Supply 1.2777!
        // 7-9: Sharp reversal breaks below 1.2748 -> CHoCH confirmed!
        [1.2772, 1.2775, 1.2754, 1.2756],
        [1.2756, 1.2759, 1.2739, 1.2742],
        // 9-11: Retest to M15 Supply / OB at 1.2762 -> SNIPER ENTRY SHORT
        [1.2742, 1.2755, 1.2740, 1.2753],
        [1.2753, 1.2765, 1.2751, 1.2761],
        [1.2761, 1.2763, 1.2745, 1.2747],
        // 12-15: Drop to TP1 (1.2730 = +2.0R)
        [1.2747, 1.2750, 1.2734, 1.2736],
        [1.2736, 1.2739, 1.2727, 1.2729],
        [1.2729, 1.2735, 1.2726, 1.2732],
        // 15-19: Drop to TP2 (1.2706 = +3.5R)
        [1.2732, 1.2734, 1.2718, 1.2720],
        [1.2720, 1.2723, 1.2710, 1.2712],
        [1.2712, 1.2715, 1.2703, 1.2705],
        [1.2705, 1.2710, 1.2698, 1.2701],
      ],
      4
    ),
    steps: [
      {
        stepNumber: 1,
        phase: "Sentuh Supply HTF",
        title: "Harga Masuk Zona Supply H4 (1.2765 – 1.2782)",
        visibleCandles: 7,
        statusBadge: "ANALISIS",
        explanation:
          "GBPUSD naik di M15 hingga menyentuh zona Supply H4 di 1.2777. Alih-alih langsung Sell Limit secara agresif (risiko ditembus news/momentum), kita tandai Higher Low M15 terakhir di 1.2748 sebagai garis konfirmasi CHoCH.",
        actionChecklist: [
          "Konfirmasi di H4 bahwa zona 1.2765–1.2782 adalah Supply fresh searah tren Daily bearish.",
          "Tandai Higher Low terakhir di M15 (1.2748).",
          "Tunggu apakah seller mampu mematahkan 1.2748.",
        ],
        psychologyNote:
          "Menunggu CHoCH menghindarkan kamu dari terkena Stop Loss beruntun saat harga ternyata masih lanjut naik menembus Supply.",
        floatingR: "0.0R (Wait CHoCH)",
        priceLines: [
          { price: 1.2777, label: "Zona Supply H4", color: "#f43f5e", style: "dashed" },
          { price: 1.2748, label: "Level CHoCH M15 (HL Terakhir)", color: "#f59e0b", style: "dashed" },
        ],
        markers: [
          {
            candleIndex: 6,
            position: "aboveBar",
            shape: "circle",
            color: "#f43f5e",
            text: "TOUCH H4 SUPPLY",
          },
        ],
      },
      {
        stepNumber: 2,
        phase: "CHoCH & Sniper Entry",
        title: "CHoCH Terkonfirmasi → Entry Retest Supply M15 (1.2762)",
        visibleCandles: 12,
        statusBadge: "ENTRY",
        explanation:
          "Harga jatuh mematahkan 1.2748 dengan close tegas (CHoCH valid!), lalu naik pelan me-retest Supply M15 di 1.2762. Pasang SELL di 1.2762 dengan SL super rapi di atas puncak 1.2778 (hanya 16 pips!).",
        actionChecklist: [
          "Entry SELL di 1.2762 (retest OB/Supply M15).",
          "Stop Loss: 1.2778 (16 pips di atas puncak Supply).",
          "TP1: 1.2730 (+2.0R) · TP2: 1.2706 (+3.5R).",
        ],
        psychologyNote:
          "Inilah keunggulan Multi-Timeframe: konteks arah dari H4, tetapi presisi SL dari M15 sehingga R:R melonjak hingga 1:3.5.",
        floatingR: "+0.9R (Open)",
        priceLines: [
          { price: 1.2778, label: "STOP LOSS 1.2778 (16 pips)", color: "#f43f5e", style: "solid" },
          { price: 1.2762, label: "SNIPER SELL 1.2762", color: "#38bdf8", style: "solid" },
          { price: 1.273, label: "TP1 (+2.0R / BE)", color: "#34d399", style: "dashed" },
          { price: 1.2706, label: "TP2 (+3.5R)", color: "#10b981", style: "solid" },
        ],
        markers: [
          {
            candleIndex: 8,
            position: "belowBar",
            shape: "circle",
            color: "#f59e0b",
            text: "CHoCH!",
          },
          {
            candleIndex: 10,
            position: "aboveBar",
            shape: "arrowDown",
            color: "#f43f5e",
            text: "SELL 1.2762",
          },
        ],
      },
      {
        stepNumber: 3,
        phase: "Manajemen Posisi",
        title: "TP1 (+2.0R) Tercapai — Amankan Profit & Trail SL",
        visibleCandles: 15,
        statusBadge: "MANAGE BE",
        explanation:
          "GBPUSD meluncur cepat mencapai 1.2730 (+32 pips / +2.0R). Tutup 50% posisi dan geser SL ke Breakeven 1.2762 (atau kunci sedikit profit di 1.2755).",
        actionChecklist: [
          "Ambil 50% profit di 1.2730 (+2.0R).",
          "Geser SL ke 1.2755 (Lock Profit + Risk Free).",
        ],
        psychologyNote:
          "Trade sudah menghasilkan profit pasti di akun tanpa risiko tersisa.",
        floatingR: "+2.0R (Risk-Free)",
        priceLines: [
          { price: 1.2762, label: "SL -> BREAKEVEN", color: "#f59e0b", style: "solid" },
          { price: 1.273, label: "TP1 HIT (+2.0R)", color: "#34d399", style: "dashed" },
          { price: 1.2706, label: "TP2 (+3.5R)", color: "#10b981", style: "solid" },
        ],
        markers: [
          {
            candleIndex: 10,
            position: "aboveBar",
            shape: "arrowDown",
            color: "#f43f5e",
            text: "SELL",
          },
          {
            candleIndex: 13,
            position: "belowBar",
            shape: "circle",
            color: "#34d399",
            text: "TP1 +2.0R",
          },
        ],
      },
      {
        stepNumber: 4,
        phase: "Take Profit",
        title: "Target Utama TP2 1.2706 (+3.5R) Tercapai Bersih!",
        visibleCandles: 19,
        statusBadge: "HIT TP",
        explanation:
          "Tekanan jual institusi dari Supply H4 membawa GBPUSD menyentuh TP2 di 1.2706 (+56 pips / +3.5R). Dengan rasio 1:3.5, winrate 40% saja sudah sangat profitabel dalam jangka panjang!",
        actionChecklist: [
          "Posisi tertutup penuh di 1.2706 (+3.5R).",
          "Evaluasi dan simpan catatan ke Jurnal.",
        ],
        psychologyNote:
          "Kesabaran menunggu harga masuk ke area H4 lalu turun ke M15 untuk CHoCH adalah pembeda utama trader konsisten.",
        floatingR: "+3.5R (CLOSED WIN)",
        priceLines: [
          { price: 1.2778, label: "SL Awal", color: "#f43f5e", style: "dotted" },
          { price: 1.2762, label: "ENTRY SELL", color: "#38bdf8", style: "dashed" },
          { price: 1.2706, label: "TP2 HIT (+3.5R)", color: "#10b981", style: "solid" },
        ],
        markers: [
          {
            candleIndex: 10,
            position: "aboveBar",
            shape: "arrowDown",
            color: "#f43f5e",
            text: "SELL",
          },
          {
            candleIndex: 17,
            position: "belowBar",
            shape: "arrowUp",
            color: "#10b981",
            text: "TP2 HIT +3.5R",
          },
        ],
      },
    ],
    validConditions: [
      "CHoCH M15 hanya valid jika terjadi SETELAH harga benar-benar menyentuh Supply/Demand H4 atau D1.",
      "Patahan CHoCH wajib ditutup body candle penuh, bukan hanya wick tipis.",
      "Retest Supply M15 tidak terjadi di tengah berita Red Folder mendadak.",
    ],
    commonTraps: [
      "Mencari CHoCH M15 di ruang kosong (bukan di POI H4) → sangat sering kena false reversal.",
      "Memasang SL terlalu ketat (misal 5 pips di GBPUSD) sehingga mudah tersapu spread.",
    ],
    managementPlan: {
      whenTp1: "Ambil 50% di +2.0R (1.2730) dan pindahkan SL ke Entry/lock profit kecil.",
      whenDrawdown: "Jika SL 16 pips kena, tutup layar dan tunggu struktur baru — jangan langsung re-entry balas dendam.",
      invalidation: "Harga mencetak Higher High baru di atas 1.2782 sebelum CHoCH terbentuk.",
    },
  },
];
