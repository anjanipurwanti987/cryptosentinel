# CryptoSentinel

A **multi-agent risk-monitoring dashboard for DEX traders**. Real DexScreener
pairs are streamed every 60s through a four-agent pipeline that grades each
token *Safe / Watch / High Risk* and surfaces drift between cycles.

Live preview: https://crypto-dex-project-tq717nnv.devinapps.com

## The problem

On-chain traders are drowning in token launches but blind to risk. Rug pulls,
honeypots, unlocked LPs, sudden tax changes, and stealth dilution typically only
get flagged on Twitter *after* exit liquidity is already gone. Existing
scanners give a single static score with no reasoning. Traders need a
continuous, explainable risk feed they can actually act on — and they need to
see *change*, not just current state.

## Multi-agent pipeline

```
┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│ IngestAgent  │ ─▶ │ SignalAgent  │ ─▶ │ ReasonerAgent│ ─▶ │ NotifierAgent│
│ DexScreener  │    │ 7 heuristics │    │ chain-of-    │    │ drift state  │
│ token boosts │    │ in parallel  │    │ reasoning    │    │ + alerts     │
└──────────────┘    └──────────────┘    └──────────────┘    └──────────────┘
        ▲                                                            │
        └──────────── closed-loop refresh every 60s ◀────────────────┘
```

| Agent | Responsibility |
| --- | --- |
| `IngestAgent` | Pulls trending tokens from `token-boosts/top/v1`, fetches each token's most-liquid pair, normalizes into a typed `DexPair`. |
| `SignalAgent` | Runs 7 heuristics in parallel per pair: pair age, liquidity depth, volume/liquidity turnover ratio, buy/sell pressure, short-window volatility, FDV/MC dilution overhang, and public presence. Emits weighted `Signal` evidence. |
| `ReasonerAgent` | Deterministic long-chain reasoner. Aggregates weighted signals into a 0–100 composite score, narrates the chain of evidence (critical → risk → watch → mitigating), and produces a final `Verdict` (Safe / Watch / High Risk). |
| `NotifierAgent` | Closes the loop: compares this cycle's verdicts against the previous cycle's, emits drift events for escalations and recoveries, surfaces them in a banner. |

All four agents communicate through structured contracts in `src/agents/types.ts`,
which is what makes them composable and replaceable — for example,
`ReasonerAgent` can be swapped for an LLM-backed implementation without
touching the rest of the pipeline.

## Stack

- **Vite + React 18 + TypeScript** frontend
- **Tailwind CSS** for styling, **Recharts** for charts, **lucide-react** icons
- **DexScreener** public API for live pair data (no key, no backend)
- Agent pipeline runs entirely client-side — fully static deploy

## Repo layout

```
src/
├── agents/
│   ├── types.ts          shared contracts
│   ├── IngestAgent.ts    DexScreener fetcher
│   ├── SignalAgent.ts    7 parallel heuristics
│   ├── ReasonerAgent.ts  deterministic chain-of-reasoning
│   ├── NotifierAgent.ts  drift detection
│   └── Pipeline.ts       orchestrator
├── components/
│   └── LiveScanner.tsx   live UI section
└── App.tsx               landing + scanner + dashboard
```

## Develop

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build → dist/
npm run lint
```

The Live Scanner section (`#scanner`) is the centerpiece: it runs the agent
pipeline on real DexScreener data, lets you filter by verdict, and expands
each pair card to show the full signal list and the reasoner's narrated chain.
