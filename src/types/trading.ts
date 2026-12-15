export type MarketType = "forex" | "crypto" | "both";
export type SingleMarket = "forex" | "crypto";
export type ArticleCategory = "analisis" | "teknik" | "strategi" | "cara";
export type BiasType = "bullish" | "neutral" | "bearish";
export type PatternGroup = "candlestick" | "structure" | "chart-pattern";
export type TradeDirection = "LONG" | "SHORT";
export type TradeResult = "WIN" | "LOSS" | "BE";

export interface KnowledgeArticle {
  id: string;
  title: string;
  category: ArticleCategory;
  market: MarketType;
  timeframe: string;
  session: string;
  summary: string;
  content: string;
  entryRule?: string;
  stopLossRule?: string;
  takeProfitRule?: string;
  invalidationRule?: string;
  tags: string[];
  grade: "A+" | "A" | "B";
  pinned?: boolean;
  updatedAt: string;
}

export interface FundamentalItem {
  id: string;
  asset: string;
  market: SingleMarket;
  bias: BiasType;
  impact: "high" | "medium" | "low";
  catalyst: string;
  summary: string;
  keyMetrics: string;
  watchLevels: string;
  updatedAt: string;
}

export interface CandlePoint {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface MarketPattern {
  id: string;
  name: string;
  group: PatternGroup;
  signal: BiasType;
  reliability: "Tinggi" | "Menengah";
  market: MarketType;
  timeframeHint: string;
  description: string;
  psychology: string;
  confirmation: string;
  entryGuide: string;
  invalidation: string;
  keyLevel: number;
  keyLevelLabel: string;
  revealSplitIndex: number;
  candles: CandlePoint[];
  personalNote?: string;
}

export interface ChecklistItem {
  id: string;
  group: "HTF & Struktur" | "Area POI" | "Konfirmasi Candle" | "Fundamental & Risiko";
  label: string;
  weight: number;
  market: MarketType;
}

export interface JournalEntry {
  id: string;
  date: string;
  market: SingleMarket;
  pair: string;
  direction: TradeDirection;
  session: "Asia" | "London" | "New York" | "24/7 Crypto";
  strategy: string;
  timeframe: string;
  entryPrice: string;
  stopLoss: string;
  takeProfit: string;
  riskUsd: number;
  pnlUsd: number;
  rMultiple: number;
  result: TradeResult;
  emotion: "Disiplin" | "FOMO" | "Revenge" | "Ragu-ragu" | "Overconfident";
  setupGrade: "A+" | "B" | "C";
  beforeNote: string;
  afterNote: string;
  chartUrl?: string;
  beforeImage?: string;
  afterImage?: string;
}

export interface PersonalNote {
  id: string;
  title: string;
  folder: "Daily Outlook" | "Ide Setup" | "Evaluasi Mingguan" | "Psikologi";
  market: MarketType;
  content: string;
  tags: string[];
  pinned?: boolean;
  updatedAt: string;
}

export interface AccountSettings {
  traderName: string;
  forexBalance: number;
  cryptoBalance: number;
  defaultRiskPct: number;
}

export interface TradeVaultState {
  version: number;
  exportedAt?: string;
  settings: AccountSettings;
  articles: KnowledgeArticle[];
  fundamentals: FundamentalItem[];
  patterns: MarketPattern[];
  checklist: ChecklistItem[];
  journal: JournalEntry[];
  notes: PersonalNote[];
  patternNotes?: Record<string, string>;
}
