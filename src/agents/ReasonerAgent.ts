// ReasonerAgent
// Combines parallel signals into a single graded verdict with a written rationale.
// This is a deterministic long-chain reasoner: it inspects each signal,
// weights it, and narrates the chain of evidence — no external LLM call.

import type { DexPair, RiskLevel, Signal, Verdict } from './types'

function severityRank(s: Signal): number {
  switch (s.severity) {
    case 'safe':
      return 0
    case 'watch':
      return 1
    case 'risk':
      return 2
    case 'critical':
      return 3
  }
}

export class ReasonerAgent {
  static label = 'ReasonerAgent'

  run(pair: DexPair, signals: Signal[]): Verdict {
    // Start at perfect health and subtract weighted evidence.
    let score = 100
    for (const s of signals) score -= s.weight
    score = Math.max(0, Math.min(100, Math.round(score)))

    let level: RiskLevel
    if (score >= 70) level = 'safe'
    else if (score >= 45) level = 'watch'
    else level = 'high-risk'

    // Sort signals by severity, then by weight, to narrate the chain
    // from strongest evidence to weakest.
    const ordered = [...signals].sort((a, b) => {
      const r = severityRank(b) - severityRank(a)
      if (r !== 0) return r
      return b.weight - a.weight
    })

    const rationale: string[] = []
    rationale.push(
      `Inspected ${signals.length} signals for ${pair.baseToken.symbol}/${pair.quoteToken.symbol} on ${pair.dexId} (${pair.chainId}).`,
    )

    const critical = ordered.filter((s) => s.severity === 'critical')
    const risky = ordered.filter((s) => s.severity === 'risk')
    const watch = ordered.filter((s) => s.severity === 'watch')
    const safe = ordered.filter((s) => s.severity === 'safe')

    if (critical.length) {
      rationale.push(
        `Critical evidence (${critical.length}): ${critical.map((s) => s.label).join('; ')}.`,
      )
    }
    if (risky.length) {
      rationale.push(
        `Risk-level evidence (${risky.length}): ${risky.map((s) => s.label).join('; ')}.`,
      )
    }
    if (watch.length) {
      rationale.push(
        `Watch-level evidence (${watch.length}): ${watch.map((s) => s.label).join('; ')}.`,
      )
    }
    if (safe.length && critical.length + risky.length === 0) {
      rationale.push(
        `Mitigating evidence: ${safe
          .filter((s) => s.label !== 'Balanced flow' || true)
          .slice(0, 3)
          .map((s) => s.label)
          .join('; ')}.`,
      )
    }

    rationale.push(
      `Composite score ${score}/100 → ${level === 'safe' ? 'Safe' : level === 'watch' ? 'Watch' : 'High Risk'}.`,
    )

    let summary: string
    if (level === 'high-risk') {
      const top = ordered[0]
      summary = top
        ? `${pair.baseToken.symbol} flagged High Risk — ${top.label.toLowerCase()}.`
        : `${pair.baseToken.symbol} flagged High Risk.`
    } else if (level === 'watch') {
      summary = `${pair.baseToken.symbol} on watchlist — multiple soft warnings.`
    } else {
      summary = `${pair.baseToken.symbol} looks structurally healthy.`
    }

    return { level, score, rationale, summary }
  }
}
