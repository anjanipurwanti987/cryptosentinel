// IngestAgent
// Pulls trending DEX pairs from the DexScreener public API.
// Output: an array of normalized DexPair objects ready for signal analysis.

import type { DexPair } from './types'

const BOOSTS_URL = 'https://api.dexscreener.com/token-boosts/top/v1'
const TOKEN_URL = (addr: string) =>
  `https://api.dexscreener.com/latest/dex/tokens/${addr}`

interface Boost {
  chainId: string
  tokenAddress: string
  totalAmount?: number
}

export interface IngestOptions {
  limit?: number
  signal?: AbortSignal
}

export class IngestAgent {
  static label = 'IngestAgent'

  async run({ limit = 12, signal }: IngestOptions = {}): Promise<DexPair[]> {
    const boostsRes = await fetch(BOOSTS_URL, { signal })
    if (!boostsRes.ok) {
      throw new Error(`IngestAgent: boosts request failed (${boostsRes.status})`)
    }
    const boosts = (await boostsRes.json()) as Boost[]
    const slice = boosts.slice(0, limit)

    const pairs = await Promise.all(
      slice.map(async (b) => {
        try {
          const res = await fetch(TOKEN_URL(b.tokenAddress), { signal })
          if (!res.ok) return null
          const data = (await res.json()) as { pairs?: DexPair[] }
          if (!data.pairs || data.pairs.length === 0) return null
          // Pick the most-liquid pair for this token.
          const sorted = [...data.pairs].sort(
            (a, b) => (b.liquidity?.usd ?? 0) - (a.liquidity?.usd ?? 0),
          )
          return sorted[0]
        } catch {
          return null
        }
      }),
    )

    // De-duplicate by pair address and drop nulls.
    const seen = new Set<string>()
    const out: DexPair[] = []
    for (const p of pairs) {
      if (!p || seen.has(p.pairAddress)) continue
      seen.add(p.pairAddress)
      out.push(p)
    }
    return out
  }
}
