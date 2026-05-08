// NotifierAgent
// Closes the loop: compares this cycle's verdicts against the previous cycle's
// to detect drift (e.g. a Safe pair flipping to High Risk), and produces the
// alert events the UI subscribes to.

import type { DriftEvent, PairAnalysis, RiskLevel } from './types'

const order: Record<RiskLevel, number> = { safe: 0, watch: 1, 'high-risk': 2 }

export class NotifierAgent {
  static label = 'NotifierAgent'

  private previous = new Map<string, PairAnalysis>()

  run(analyses: PairAnalysis[]): DriftEvent[] {
    const events: DriftEvent[] = []
    for (const a of analyses) {
      const prev = this.previous.get(a.pair.pairAddress)
      if (prev && prev.verdict.level !== a.verdict.level) {
        // Only surface meaningful escalations or recoveries.
        const direction = order[a.verdict.level] - order[prev.verdict.level]
        if (direction !== 0) {
          events.push({
            pairAddress: a.pair.pairAddress,
            symbol: a.pair.baseToken.symbol,
            prevLevel: prev.verdict.level,
            nextLevel: a.verdict.level,
            prevScore: prev.verdict.score,
            nextScore: a.verdict.score,
            at: a.analyzedAt,
          })
        }
      }
      this.previous.set(a.pair.pairAddress, a)
    }
    return events
  }
}
