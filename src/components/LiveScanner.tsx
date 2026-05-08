import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Bot,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Eye,
  Loader2,
  Radar,
  RefreshCw,
  Shield,
  Sparkles,
} from 'lucide-react'
import { Pipeline } from '../agents/Pipeline'
import type { DriftEvent, PairAnalysis, PipelineState, RiskLevel } from '../agents/types'

const REFRESH_MS = 60_000
const PAIR_LIMIT = 12

const levelStyles: Record<
  RiskLevel,
  { label: string; chip: string; ring: string; bar: string; text: string }
> = {
  safe: {
    label: 'Safe',
    chip: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300',
    ring: 'ring-emerald-500/30',
    bar: 'bg-emerald-400',
    text: 'text-emerald-400',
  },
  watch: {
    label: 'Watch',
    chip: 'bg-yellow-500/10 border-yellow-500/30 text-yellow-300',
    ring: 'ring-yellow-500/30',
    bar: 'bg-yellow-400',
    text: 'text-yellow-400',
  },
  'high-risk': {
    label: 'High Risk',
    chip: 'bg-red-500/10 border-red-500/30 text-red-300',
    ring: 'ring-red-500/30',
    bar: 'bg-red-400',
    text: 'text-red-400',
  },
}

function formatUsd(value?: number): string {
  if (!value || !Number.isFinite(value)) return '—'
  if (value >= 1_000_000_000) return `$${(value / 1_000_000_000).toFixed(2)}B`
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(2)}M`
  if (value >= 1_000) return `$${(value / 1_000).toFixed(1)}K`
  return `$${value.toFixed(2)}`
}

function formatAge(createdAt?: number): string {
  if (!createdAt) return 'unknown'
  const ms = Date.now() - createdAt
  const m = Math.floor(ms / 60_000)
  if (m < 60) return `${m}m`
  const h = Math.floor(m / 60)
  if (h < 48) return `${h}h`
  return `${Math.floor(h / 24)}d`
}

function formatChange(value?: number): { text: string; pos: boolean; neutral: boolean } {
  if (value === undefined || !Number.isFinite(value))
    return { text: '—', pos: false, neutral: true }
  const sign = value > 0 ? '+' : ''
  return { text: `${sign}${value.toFixed(1)}%`, pos: value > 0, neutral: value === 0 }
}

function PairCard({ analysis }: { analysis: PairAnalysis }) {
  const [open, setOpen] = useState(false)
  const styles = levelStyles[analysis.verdict.level]
  const ch24 = formatChange(analysis.pair.priceChange?.h24)
  const ch1 = formatChange(analysis.pair.priceChange?.h1)

  return (
    <div className={`whale-card rounded-2xl p-5 ring-1 ${styles.ring}`}>
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3 min-w-0">
          {analysis.pair.info?.imageUrl ? (
            <img
              src={analysis.pair.info.imageUrl}
              alt=""
              className="w-10 h-10 rounded-xl object-cover bg-slate-800 flex-shrink-0"
              onError={(e) => {
                ;(e.currentTarget as HTMLImageElement).style.visibility = 'hidden'
              }}
            />
          ) : (
            <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-4 h-4 text-emerald-400" />
            </div>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <h3 className="text-white font-semibold truncate">
                {analysis.pair.baseToken.symbol}
              </h3>
              <span className="text-gray-500 text-sm truncate">
                / {analysis.pair.quoteToken.symbol}
              </span>
            </div>
            <div className="text-xs text-gray-500 capitalize">
              {analysis.pair.dexId} · {analysis.pair.chainId}
            </div>
          </div>
        </div>
        <div
          className={`flex-shrink-0 px-2.5 py-1 rounded-full border text-xs font-semibold ${styles.chip}`}
        >
          {styles.label}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 text-xs mb-4">
        <div>
          <div className="text-gray-500">Liquidity</div>
          <div className="text-white font-medium">{formatUsd(analysis.pair.liquidity?.usd)}</div>
        </div>
        <div>
          <div className="text-gray-500">24h Vol</div>
          <div className="text-white font-medium">{formatUsd(analysis.pair.volume?.h24)}</div>
        </div>
        <div>
          <div className="text-gray-500">Age</div>
          <div className="text-white font-medium">{formatAge(analysis.pair.pairCreatedAt)}</div>
        </div>
        <div>
          <div className="text-gray-500">Price</div>
          <div className="text-white font-medium truncate">
            {analysis.pair.priceUsd ? `$${analysis.pair.priceUsd}` : '—'}
          </div>
        </div>
        <div>
          <div className="text-gray-500">1h</div>
          <div
            className={
              ch1.neutral ? 'text-gray-400' : ch1.pos ? 'text-emerald-400' : 'text-red-400'
            }
          >
            {ch1.text}
          </div>
        </div>
        <div>
          <div className="text-gray-500">24h</div>
          <div
            className={
              ch24.neutral ? 'text-gray-400' : ch24.pos ? 'text-emerald-400' : 'text-red-400'
            }
          >
            {ch24.text}
          </div>
        </div>
      </div>

      <div className="mb-3">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="text-gray-500">Composite score</span>
          <span className={`font-mono font-semibold ${styles.text}`}>
            {analysis.verdict.score}/100
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
          <div
            className={`h-full ${styles.bar} transition-all duration-500`}
            style={{ width: `${analysis.verdict.score}%` }}
          />
        </div>
      </div>

      <div className="flex items-start gap-2 text-sm mb-3">
        <Bot className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
        <span className="text-gray-300 leading-relaxed">{analysis.verdict.summary}</span>
      </div>

      <div className="flex items-center justify-between gap-2">
        <button
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-1.5 text-xs text-emerald-400 hover:text-emerald-300 transition-colors"
        >
          {open ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          {open ? 'Hide reasoning' : `Show ${analysis.signals.length} signals`}
        </button>
        <a
          href={analysis.pair.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-300 transition-colors"
        >
          DexScreener
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {open && (
        <div className="mt-4 pt-4 border-t border-white/5 space-y-3 animate-fade-up">
          <div>
            <div className="text-xs uppercase tracking-wider text-gray-500 mb-2">Signals</div>
            <div className="space-y-1.5">
              {analysis.signals.map((s, i) => (
                <div
                  key={`${s.id}-${i}`}
                  className="flex items-start gap-2 text-xs leading-relaxed"
                >
                  <span
                    className={`mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                      s.severity === 'critical'
                        ? 'bg-red-500'
                        : s.severity === 'risk'
                          ? 'bg-orange-400'
                          : s.severity === 'watch'
                            ? 'bg-yellow-400'
                            : 'bg-emerald-400'
                    }`}
                  />
                  <div className="min-w-0">
                    <span className="text-white font-medium">{s.label}</span>
                    <span className="text-gray-500"> — {s.detail}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="text-xs uppercase tracking-wider text-gray-500 mb-2">
              Reasoner chain
            </div>
            <ol className="space-y-1.5 text-xs text-gray-400 leading-relaxed">
              {analysis.verdict.rationale.map((step, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-emerald-400 font-mono flex-shrink-0">{i + 1}.</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </div>
  )
}

function DriftBanner({ events }: { events: DriftEvent[] }) {
  if (events.length === 0) return null
  return (
    <div className="mb-6 glass-accent rounded-2xl p-4 animate-fade-up">
      <div className="flex items-center gap-2 mb-2">
        <AlertTriangle className="w-4 h-4 text-yellow-400" />
        <span className="text-sm font-semibold text-white">Drift detected this cycle</span>
        <span className="text-xs text-gray-500">— NotifierAgent</span>
      </div>
      <div className="space-y-1 text-xs text-gray-300">
        {events.map((e) => {
          const escalated = (
            { safe: 0, watch: 1, 'high-risk': 2 } as Record<RiskLevel, number>
          )[e.nextLevel] >
            ({ safe: 0, watch: 1, 'high-risk': 2 } as Record<RiskLevel, number>)[e.prevLevel]
          return (
            <div key={`${e.pairAddress}-${e.at}`} className="flex items-center gap-2">
              {escalated ? (
                <ArrowDownRight className="w-3.5 h-3.5 text-red-400" />
              ) : (
                <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400" />
              )}
              <span className="text-white font-medium">{e.symbol}</span>
              <span className="text-gray-500">
                {levelStyles[e.prevLevel].label} → {levelStyles[e.nextLevel].label}
              </span>
              <span className="text-gray-600">
                ({e.prevScore} → {e.nextScore})
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function StatItem({
  icon: Icon,
  label,
  value,
  tone = 'default',
}: {
  icon: typeof Eye
  label: string
  value: string
  tone?: 'default' | 'good' | 'bad'
}) {
  const color =
    tone === 'good' ? 'text-emerald-400' : tone === 'bad' ? 'text-red-400' : 'text-white'
  return (
    <div className="glass rounded-xl p-4">
      <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
        <Icon className="w-3.5 h-3.5" />
        {label}
      </div>
      <div className={`text-xl font-bold ${color}`}>{value}</div>
    </div>
  )
}

export function LiveScanner() {
  const [state, setState] = useState<PipelineState | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<'all' | RiskLevel>('all')
  const pipelineRef = useRef<Pipeline | null>(null)
  const driftLogRef = useRef<DriftEvent[]>([])

  if (!pipelineRef.current) pipelineRef.current = new Pipeline()

  const runCycle = useCallback(async (signal?: AbortSignal) => {
    setLoading(true)
    setError(null)
    try {
      const next = await pipelineRef.current!.run({ limit: PAIR_LIMIT, signal })
      driftLogRef.current = [...next.drift, ...driftLogRef.current].slice(0, 10)
      setState(next)
      if (next.errors.length) setError(next.errors[0])
    } catch (e) {
      if ((e as { name?: string }).name === 'AbortError') return
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const ctrl = new AbortController()
    runCycle(ctrl.signal)
    const id = window.setInterval(() => runCycle(), REFRESH_MS)
    return () => {
      ctrl.abort()
      window.clearInterval(id)
    }
  }, [runCycle])

  const filtered = useMemo(() => {
    if (!state) return []
    if (filter === 'all') return state.analyses
    return state.analyses.filter((a) => a.verdict.level === filter)
  }, [state, filter])

  const stats = useMemo(() => {
    if (!state) return { total: 0, safe: 0, watch: 0, risk: 0, avg: 0 }
    const safe = state.analyses.filter((a) => a.verdict.level === 'safe').length
    const watch = state.analyses.filter((a) => a.verdict.level === 'watch').length
    const risk = state.analyses.filter((a) => a.verdict.level === 'high-risk').length
    const avg = state.analyses.length
      ? Math.round(
          state.analyses.reduce((s, a) => s + a.verdict.score, 0) / state.analyses.length,
        )
      : 0
    return { total: state.analyses.length, safe, watch, risk, avg }
  }, [state])

  return (
    <section id="scanner" className="py-20 px-4 relative">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-3">
              <Radar className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400 text-xs font-medium">Live · DexScreener</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-2">Live Risk Scanner</h2>
            <p className="text-gray-400 max-w-2xl">
              Real DEX pairs, ingested every {REFRESH_MS / 1000}s and graded by the four-agent
              pipeline. Each verdict is a closed-loop chain: Ingest → Signal → Reasoner → Notifier.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => runCycle()}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 rounded-lg glass-accent text-sm text-white hover:border-emerald-500/30 transition-colors disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              {loading ? 'Running cycle…' : 'Run cycle'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
          <StatItem icon={Activity} label="Cycle" value={state ? `#${state.cycle}` : '—'} />
          <StatItem icon={Eye} label="Pairs scanned" value={String(stats.total)} />
          <StatItem
            icon={Shield}
            label="Safe"
            value={String(stats.safe)}
            tone={stats.safe > 0 ? 'good' : 'default'}
          />
          <StatItem
            icon={AlertTriangle}
            label="High Risk"
            value={String(stats.risk)}
            tone={stats.risk > 0 ? 'bad' : 'default'}
          />
          <StatItem
            icon={Bot}
            label="Avg score"
            value={state ? `${stats.avg}` : '—'}
            tone={stats.avg >= 70 ? 'good' : stats.avg < 45 ? 'bad' : 'default'}
          />
        </div>

        <DriftBanner events={state?.drift ?? []} />

        {error && (
          <div className="mb-6 p-4 rounded-xl border border-red-500/20 bg-red-500/5 text-sm text-red-300 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <div>
              <div className="font-semibold">Pipeline error</div>
              <div className="text-red-400/80">{error}</div>
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 mb-5 text-xs">
          {(['all', 'high-risk', 'watch', 'safe'] as const).map((f) => {
            const active = filter === f
            const count =
              f === 'all'
                ? stats.total
                : f === 'safe'
                  ? stats.safe
                  : f === 'watch'
                    ? stats.watch
                    : stats.risk
            return (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-full border transition-colors ${
                  active
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                    : 'border-white/10 text-gray-400 hover:border-white/20'
                }`}
              >
                {f === 'all' ? 'All' : levelStyles[f].label}
                <span className="ml-1.5 text-gray-500">{count}</span>
              </button>
            )
          })}
          <span className="ml-auto text-gray-500">
            {state
              ? `Last cycle ${(state.durationMs / 1000).toFixed(1)}s · refreshes every ${REFRESH_MS / 1000}s`
              : 'Initializing…'}
          </span>
        </div>

        {!state && loading && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="whale-card rounded-2xl p-5 animate-pulse">
                <div className="h-10 bg-slate-800/60 rounded-xl mb-4" />
                <div className="h-3 bg-slate-800/60 rounded mb-2 w-3/4" />
                <div className="h-3 bg-slate-800/60 rounded w-1/2" />
              </div>
            ))}
          </div>
        )}

        {state && filtered.length === 0 && (
          <div className="text-center py-16 text-gray-500">
            No pairs match the current filter.
          </div>
        )}

        {filtered.length > 0 && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((a) => (
              <PairCard key={a.pair.pairAddress} analysis={a} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
