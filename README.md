# TradeVault — Personal Forex & Crypto Trading Terminal

Web pribadi All-in-One untuk analisis, teknik, strategi playbook, fundamental, lab pola market/candlestick interaktif, kalkulator risiko (Forex & Crypto), pre-trade checklist, jurnal trading, dan catatan pribadi.

## Fitur Utama
- **Dark Trading Terminal UI** responsif untuk PC & Mobile (PWA-ready).
- **Dashboard Command Center** dengan live indikator sesi Forex (Asia / London / NY / Overlap dalam WIB) & Equity Curve interaktif.
- **Playbook & Materi** (`Analisis`, `Teknik`, `Strategi`, `Cara & SOP`) dengan CRUD lengkap & pin ke dashboard.
- **Fundamental Hub** untuk Forex (DXY, Gold, EUR, JPY) & Crypto (BTC, ETH, Altcoins).
- **Lab Pola Market & Candle** menggunakan **TradingView Lightweight Charts** + **Mode Latihan (Drill Quiz)**.
- **Kalkulator Risiko Forex & Crypto** (Lot size, Margin, Leverage, peringatan jarak likuidasi) + **Pre-Trade Checklist (Grade A+ / B / Skip)**.
- **Jurnal Trading & Analitik Emosi** + **Catatan Pribadi (Autosave)**.
- **Quick Search (`Ctrl + K`)** lintas seluruh modul.
- **LocalStorage + Export/Import Backup JSON** (tanpa backend, mudah dipindah antar PC & HP).

## Menjalankan Secara Lokal
```bash
npm install
npm run dev
```
Buka `http://localhost:3000`.

## Deploy ke Cloudflare Pages
1. Push repository ini ke GitHub (`https://github.com/bismillahlanjut/Project-Trade.git`).
2. Di Dashboard **Cloudflare Pages** → **Create application** → **Connect to Git** → pilih repo `Project-Trade`.
3. Isi konfigurasi build:
   - **Framework preset:** `Next.js (Static HTML Export)` (atau `None`)
   - **Build command:** `npm run build`
   - **Build output directory:** `out`
   - **Environment Variable (opsional jika default Node lama):** `NODE_VERSION` = `22`
4. Klik **Save and Deploy**.
