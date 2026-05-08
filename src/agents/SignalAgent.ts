// SignalAgent
// Runs a battery of deterministic heuristics in parallel against a DexPair.
// Each heuristic emits a Signal contributing weighted evidence to the verdict.

import type { DexPair, Signal, SignalSeverity } from './types'

const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR

function severityFromScale(value: number, thresholds: [number, number, number]): SignalSeverity {
  // thresholds: [safe<=, watch<=, risk<=] (anything above last is critical)
  const [safe, watch, risk] = thresholds
  if (value <= safe) return 'safe'
  if (value <= watch) return 'watch'
  if (value <= risk) return 'risk'
  return 'critical'
}

export class SignalAgent {
  static label = 'SignalAgent'

  run(pair: DexPair): Signal[] {
    const signals: Signal[] = []
    const now = Date.now()

    // 1. Pair age
    if (pair.pairCreatedAt) {
      const ageMs = now - pair.pairCreatedAt
      if (ageMs < HOUR) {
        signals.push({
          id: 'age',
          label: 'Brand-new pair',
          severity: 'critical',
          detail: `Pair listed ${Math.round(ageMs / 60000)} min ago — no track record.`,
          weight: 28,
        })
      } else if (ageMs < DAY) {
        signals.push({
          id: 'age',
          label: 'Very young pair',
          severity: 'risk',
          detail: `Pair is ${Math.round(ageMs / HOUR)}h old — unproven.`,
          weight: 18,
        })
      } else if (ageMs < 7 * DAY) {
        signals.push({
          id: 'age',
          label: 'Young pair',
          severity: 'watch',
          detail: `Pair is ${Math.round(ageMs / DAY)}d old — limited history.`,
          weight: 8,
        })
      } else {
        signals.push({
          id: 'age',
          label: 'Established pair',
          severity: 'safe',
          detail: `Pair has ${Math.round(ageMs / DAY)}d of history.`,
          weight: 0,
        })
      }
    } else {
      signals.push({
        id: 'age',
        label: 'Unknown age',
        severity: 'watch',
        detail: 'Pair creation time not reported.',
        weight: 5,
      })
    }

    // 2. Liquidity depth
    const liq = pair.liquidity?.usd ?? 0
    if (liq < 10_000) {
      signals.push({
        id: 'liquidity',
        label: 'Critical liquidity',
        severity: 'critical',
        detail: `Liquidity only $${liq.toLocaleString()} — exit slippage will be severe.`,
        weight: 26,
      })
    } else if (liq < 50_000) {
      signals.push({
        id: 'liquidity',
        label: 'Thin liquidity',
        severity: 'risk',
        detail: `Liquidity $${Math.round(liq).toLocaleString()} — large exits will move price.`,
        weight: 16,
      })
    } else if (liq < 250_000) {
      signals.push({
        id: 'liquidity',
        label: 'Moderate liquidity',
        severity: 'watch',
        detail: `Liquidity $${Math.round(liq).toLocaleString()}.`,
        weight: 6,
      })
    } else {
      signals.push({
        id: 'liquidity',
        label: 'Healthy liquidity',
        severity: 'safe',
        detail: `Liquidity $${Math.round(liq).toLocaleString()}.`,
        weight: 0,
      })
    }

    // 3. Volume / liquidity turnover ratio
    const vol = pair.volume?.h24 ?? 0
    if (liq > 0) {
      const ratio = vol / liq
      const sev = severityFromScale(ratio, [3, 8, 20])
      const weights: Record<SignalSeverity, number> = {
        safe: 0,
        watch: 4,
        risk: 12,
        critical: 22,
      }
      signals.push({
        id: 'turnover',
        label:
          sev === 'critical'
            ? 'Extreme turnover'
            : sev === 'risk'
              ? 'High turnover'
              : sev === 'watch'
                ? 'Elevated turnover'
                : 'Normal turnover',
        severity: sev,
        detail: `24h volume $${Math.round(vol).toLocaleString()} = ${ratio.toFixed(1)}× liquidity.`,
        weight: weights[sev],
      })
    }

    // 4. Buy / sell pressure (24h)
    const buys = pair.txns?.h24?.buys ?? 0
    const sells = pair.txns?.h24?.sells ?? 0
    const total = buys + sells
    if (total > 50) {
      const sellRatio = sells / total
      if (sellRatio > 0.7) {
        signals.push({
          id: 'pressure',
          label: 'Heavy sell pressure',
          severity: 'risk',
          detail: `${Math.round(sellRatio * 100)}% of 24h trades are sells (${sells}/${total}).`,
          weight: 14,
        })
      } else if (sellRatio > 0.6) {
        signals.push({
          id: 'pressure',
          label: 'Net selling',
          severity: 'watch',
          detail: `${Math.round(sellRatio * 100)}% of 24h trades are sells.`,
          weight: 6,
        })
      } else if (sellRatio < 0.35) {
        signals.push({
          id: 'pressure',
          label: 'Net buying',
          severity: 'safe',
          detail: `${Math.round((1 - sellRatio) * 100)}% buy-side over 24h.`,
          weight: 0,
        })
      } else {
        signals.push({
          id: 'pressure',
          label: 'Balanced flow',
          severity: 'safe',
          detail: `Buy/sell roughly even (${buys}/${sells}).`,
          weight: 0,
        })
      }
    }

    // 5. Short-window volatility (1h price change)
    const ch1 = Math.abs(pair.priceChange?.h1 ?? 0)
    if (ch1 > 50) {
      signals.push({
        id: 'volatility',
        label: 'Violent volatility',
        severity: 'critical',
        detail: `1h price change ${(pair.priceChange?.h1 ?? 0).toFixed(1)}%.`,
        weight: 20,
      })
    } else if (ch1 > 20) {
      signals.push({
        id: 'volatility',
        label: 'High volatility',
        severity: 'risk',
        detail: `1h price change ${(pair.priceChange?.h1 ?? 0).toFixed(1)}%.`,
        weight: 10,
      })
    } else if (ch1 > 8) {
      signals.push({
        id: 'volatility',
        label: 'Elevated volatility',
        severity: 'watch',
        detail: `1h price change ${(pair.priceChange?.h1 ?? 0).toFixed(1)}%.`,
        weight: 4,
      })
    }

    // 6. FDV vs market-cap (unlock / dilution risk)
    if (pair.marketCap && pair.fdv && pair.marketCap > 0) {
      const ratio = pair.fdv / pair.marketCap
      if (ratio > 5) {
        signals.push({
          id: 'dilution',
          label: 'Heavy dilution ahead',
          severity: 'risk',
          detail: `FDV ${ratio.toFixed(1)}× market cap — large unlocks pending.`,
          weight: 12,
        })
      } else if (ratio > 2) {
        signals.push({
          id: 'dilution',
          label: 'Future supply overhang',
          severity: 'watch',
          detail: `FDV ${ratio.toFixed(1)}× market cap.`,
          weight: 5,
        })
      }
    }

    // 7. Social presence
    const socials = pair.info?.socials?.length ?? 0
    const sites = pair.info?.websites?.length ?? 0
    if (socials === 0 && sites === 0) {
      signals.push({
        id: 'presence',
        label: 'No public presence',
        severity: 'risk',
        detail: 'No socials or websites linked from the contract.',
        weight: 10,
      })
    } else if (socials + sites < 2) {
      signals.push({
        id: 'presence',
        label: 'Sparse public presence',
        severity: 'watch',
        detail: `${socials} social link(s), ${sites} site(s).`,
        weight: 3,
      })
    } else {
      signals.push({
        id: 'presence',
        label: 'Active public presence',
        severity: 'safe',
        detail: `${socials} social link(s), ${sites} site(s).`,
        weight: 0,
      })
    }

    return signals
  }
}
