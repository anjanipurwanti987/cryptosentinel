// Shared types for the CryptoSentinel multi-agent pipeline.
// All agents communicate through these structured contracts.

export interface DexPair {
  chainId: string
  dexId: string
  url: string
  pairAddress: string
  baseToken: { address: string; name: string; symbol: string }
  quoteToken: { address: string; name: string; symbol: string }
  priceUsd?: string
  priceNative?: string
  txns: {
    m5: { buys: number; sells: number }
    h1: { buys: number; sells: number }
    h6: { buys: number; sells: number }
    h24: { buys: number; sells: number }
  }
  volume: { h24: number; h6: number; h1: number; m5: number }
  priceChange: { m5: number; h1: number; h6: number; h24: number }
  liquidity?: { usd: number; base: number; quote: number }
  fdv?: number
  marketCap?: number
  pairCreatedAt?: number
  info?: {
    imageUrl?: string
    websites?: { url: string; label?: string }[]
    socials?: { url: string; type: string }[]
  }
}

export type SignalSeverity = 'safe' | 'watch' | 'risk' | 'critical'

export interface Signal {
  id: string
  label: string
  severity: SignalSeverity
  detail: string
  weight: number // 0-30; higher = more impact on final score
}

export type RiskLevel = 'safe' | 'watch' | 'high-risk'

export interface Verdict {
  level: RiskLevel
  score: number // 0-100, higher = safer
  rationale: string[] // long-chain reasoning steps
  summary: string
}

export interface PairAnalysis {
  pair: DexPair
  signals: Signal[]
  verdict: Verdict
  analyzedAt: number
}

export interface DriftEvent {
  pairAddress: string
  symbol: string
  prevLevel: RiskLevel
  nextLevel: RiskLevel
  prevScore: number
  nextScore: number
  at: number
}

export interface PipelineState {
  cycle: number
  startedAt: number
  finishedAt: number
  durationMs: number
  analyses: PairAnalysis[]
  drift: DriftEvent[]
  errors: string[]
}
