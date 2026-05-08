// Pipeline
// Orchestrates the four agents into one closed-loop cycle.
// Plan -> Ingest -> Signal (parallel) -> Reasoner -> Notifier -> persisted state.

import { IngestAgent } from './IngestAgent'
import { NotifierAgent } from './NotifierAgent'
import { ReasonerAgent } from './ReasonerAgent'
import { SignalAgent } from './SignalAgent'
import type { PairAnalysis, PipelineState } from './types'

export interface PipelineOptions {
  limit?: number
  signal?: AbortSignal
}

export class Pipeline {
  private ingest = new IngestAgent()
  private signaler = new SignalAgent()
  private reasoner = new ReasonerAgent()
  private notifier = new NotifierAgent()
  private cycle = 0

  async run({ limit = 12, signal }: PipelineOptions = {}): Promise<PipelineState> {
    const startedAt = Date.now()
    this.cycle += 1
    const errors: string[] = []
    let analyses: PairAnalysis[] = []

    try {
      const pairs = await this.ingest.run({ limit, signal })
      analyses = pairs.map((pair) => {
        const signals = this.signaler.run(pair)
        const verdict = this.reasoner.run(pair, signals)
        return { pair, signals, verdict, analyzedAt: Date.now() }
      })
      // Sort: highest risk first, then largest position by liquidity.
      analyses.sort((a, b) => {
        if (a.verdict.score !== b.verdict.score) return a.verdict.score - b.verdict.score
        return (b.pair.liquidity?.usd ?? 0) - (a.pair.liquidity?.usd ?? 0)
      })
    } catch (e) {
      errors.push(e instanceof Error ? e.message : String(e))
    }

    const drift = this.notifier.run(analyses)
    const finishedAt = Date.now()

    return {
      cycle: this.cycle,
      startedAt,
      finishedAt,
      durationMs: finishedAt - startedAt,
      analyses,
      drift,
      errors,
    }
  }
}
