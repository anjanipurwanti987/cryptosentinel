import { useState, useEffect } from 'react'
import './App.css'
import { LiveScanner } from './components/LiveScanner'
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  ArrowDownRight,
  Bell,
  Bot,
  Brain,
  Clock,
  Copy,
  Eye,
  ExternalLink,
  Globe,
  Menu,
  MessageSquare,
  Search,
  Shield,
  TrendingUp,
  Wallet,
  X,
  Zap,
  Radar,
  Cpu,
  Network,
  Sparkles,
  CircleDot,
} from 'lucide-react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts'

// ─── Mock Data ───

const whaleTransactions = [
  { id: 1, type: 'buy', token: 'ETH', amount: '2,450', usd: '$8.5M', wallet: '0x7a25...e3f1', time: '2 min ago', risk: 'high', agentNote: 'Accumulation pattern detected — 3rd large buy in 24h' },
  { id: 2, type: 'sell', token: 'BTC', amount: '180', usd: '$12.1M', wallet: '0x3b91...a8c2', time: '5 min ago', risk: 'medium', agentNote: 'Partial profit-taking after 340% gain over 6 months' },
  { id: 3, type: 'transfer', token: 'USDC', amount: '25M', usd: '$25M', wallet: '0x1f4e...d7b9', time: '8 min ago', risk: 'low', agentNote: 'Exchange to cold wallet — likely long-term hold signal' },
  { id: 4, type: 'buy', token: 'SOL', amount: '145,000', usd: '$25.8M', wallet: '0x9c3d...f5a0', time: '12 min ago', risk: 'high', agentNote: 'New wallet — funded from Binance hot wallet. Watch closely.' },
  { id: 5, type: 'sell', token: 'AVAX', amount: '890,000', usd: '$38M', wallet: '0x6e8f...b2c4', time: '18 min ago', risk: 'medium', agentNote: 'VC unlock schedule — expected sell pressure for 7 more days' },
  { id: 6, type: 'buy', token: 'ARB', amount: '12M', usd: '$14.7M', wallet: '0x2d5a...c9e1', time: '25 min ago', risk: 'low', agentNote: 'Known smart money wallet with 89% win rate' },
]

const smartMoneyFlow = [
  { time: '00:00', inflow: 145, outflow: 89 },
  { time: '04:00', inflow: 230, outflow: 120 },
  { time: '08:00', inflow: 180, outflow: 210 },
  { time: '12:00', inflow: 340, outflow: 150 },
  { time: '16:00', inflow: 280, outflow: 190 },
  { time: '20:00', inflow: 420, outflow: 160 },
  { time: 'Now', inflow: 380, outflow: 145 },
]

const sectorAllocation = [
  { name: 'DeFi', value: 35, color: '#00ff88' },
  { name: 'L2s', value: 25, color: '#00cc6a' },
  { name: 'AI Tokens', value: 20, color: '#00aa55' },
  { name: 'RWA', value: 12, color: '#008844' },
  { name: 'Gaming', value: 8, color: '#006633' },
]

const agentLogs = [
  { id: 1, agent: 'WhaleBot', status: 'active', message: 'Detected unusual accumulation of ETH by wallet 0x7a25...e3f1', time: '2 min ago', type: 'alert' },
  { id: 2, agent: 'SentimentAI', status: 'active', message: 'Market sentiment shifted from Neutral to Greed (score: 72)', time: '5 min ago', type: 'analysis' },
  { id: 3, agent: 'FlowTracker', status: 'active', message: 'Net inflow to DeFi protocols increased 45% in last 4 hours', time: '8 min ago', type: 'insight' },
  { id: 4, agent: 'RiskGuard', status: 'active', message: 'Flagged wallet 0x9c3d...f5a0 — new entity, large first transaction', time: '12 min ago', type: 'warning' },
  { id: 5, agent: 'PatternHunter', status: 'processing', message: 'Analyzing correlation between BTC whale sells and altcoin pumps...', time: '15 min ago', type: 'processing' },
  { id: 6, agent: 'WhaleBot', status: 'active', message: 'Smart money wallet 0x2d5a...c9e1 entered ARB position — historically 89% accurate', time: '25 min ago', type: 'signal' },
]

const trackedWallets = [
  { address: '0x7a25...e3f1', label: 'Whale Alpha', pnl: '+$12.4M', pnlPercent: '+342%', winRate: '78%', trades: 156, lastActive: '2 min ago', tags: ['ETH Bull', 'DeFi'] },
  { address: '0x2d5a...c9e1', label: 'Smart Money #1', pnl: '+$8.7M', pnlPercent: '+218%', winRate: '89%', trades: 92, lastActive: '25 min ago', tags: ['Multi-chain', 'Early'] },
  { address: '0x3b91...a8c2', label: 'Institution X', pnl: '+$45.2M', pnlPercent: '+156%', winRate: '71%', trades: 234, lastActive: '5 min ago', tags: ['BTC', 'Cautious'] },
  { address: '0x1f4e...d7b9', label: 'Stablecoin Whale', pnl: '+$3.1M', pnlPercent: '+89%', winRate: '82%', trades: 67, lastActive: '8 min ago', tags: ['Stables', 'Yield'] },
]

// ─── Navbar ───

function Navbar({ mobileOpen, setMobileOpen }: { mobileOpen: boolean; setMobileOpen: (v: boolean) => void }) {
  const [scrolled, setScrolled] = useState(false)
  const [alertCount] = useState(7)

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', h)
    return () => window.removeEventListener('scroll', h)
  }, [])

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'nav-sentinel shadow-lg' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="relative">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center">
                <Radar className="w-5 h-5 text-slate-950" />
              </div>
              <div className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-emerald-400 rounded-full animate-pulse" />
            </div>
            <span className="text-xl font-bold text-white">
              Crypto<span className="text-emerald-400">Sentinel</span>
            </span>
          </div>

          <div className="hidden md:flex items-center gap-6">
            <a href="#scanner" className="text-gray-300 hover:text-emerald-400 transition-colors text-sm font-medium">Live Scanner</a>
            <a href="#agents" className="text-gray-300 hover:text-emerald-400 transition-colors text-sm font-medium">AI Agents</a>
            <a href="#dashboard" className="text-gray-300 hover:text-emerald-400 transition-colors text-sm font-medium">Dashboard</a>
            <a href="#whales" className="text-gray-300 hover:text-emerald-400 transition-colors text-sm font-medium">Whale Tracker</a>
            <a href="#wallets" className="text-gray-300 hover:text-emerald-400 transition-colors text-sm font-medium">Wallets</a>
          </div>

          <div className="hidden md:flex items-center gap-3">
            <button className="relative p-2 rounded-lg hover:bg-slate-800/50 transition-colors">
              <Bell className="w-5 h-5 text-gray-400" />
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 rounded-full text-white text-xs flex items-center justify-center">{alertCount}</span>
            </button>
            <button className="px-4 py-2 rounded-xl btn-glow text-sm font-semibold flex items-center gap-2">
              <Bot className="w-4 h-4" />
              Launch Agents
            </button>
          </div>

          <button className="md:hidden text-gray-300" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden nav-sentinel border-t border-emerald-500/10">
          <div className="px-4 py-4 space-y-3">
            <a href="#scanner" className="block text-gray-300 hover:text-emerald-400 py-2" onClick={() => setMobileOpen(false)}>Live Scanner</a>
            <a href="#agents" className="block text-gray-300 hover:text-emerald-400 py-2" onClick={() => setMobileOpen(false)}>AI Agents</a>
            <a href="#dashboard" className="block text-gray-300 hover:text-emerald-400 py-2" onClick={() => setMobileOpen(false)}>Dashboard</a>
            <a href="#whales" className="block text-gray-300 hover:text-emerald-400 py-2" onClick={() => setMobileOpen(false)}>Whale Tracker</a>
            <a href="#wallets" className="block text-gray-300 hover:text-emerald-400 py-2" onClick={() => setMobileOpen(false)}>Wallets</a>
            <button className="w-full px-4 py-2 rounded-xl btn-glow text-sm font-semibold flex items-center justify-center gap-2">
              <Bot className="w-4 h-4" />
              Launch Agents
            </button>
          </div>
        </div>
      )}
    </nav>
  )
}

// ─── Hero Section ───

function HeroSection() {
  const [currentStat, setCurrentStat] = useState(0)
  const liveStats = [
    'Whale bought 2,450 ETH ($8.5M) — 2 min ago',
    'Fear & Greed Index shifted to 72 (Greed)',
    'Smart Money net inflow: +$280M in 4h',
    'AI Agent flagged new high-risk wallet activity',
  ]

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStat((p) => (p + 1) % liveStats.length)
    }, 3000)
    return () => clearInterval(interval)
  }, [liveStats.length])

  return (
    <section className="relative pt-28 pb-16 px-4 overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute top-20 left-10 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
        <div className="absolute top-60 right-20 w-72 h-72 bg-cyan-500/8 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent" />
      </div>

      <div className="max-w-7xl mx-auto relative">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 text-sm mb-6">
            <div className="relative flex items-center justify-center">
              <CircleDot className="w-4 h-4" />
              <div className="absolute w-4 h-4 rounded-full bg-emerald-400/30 animate-pulse-ring" />
            </div>
            <span>6 AI Agents Active — Monitoring 12 Chains</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold text-white mb-6 leading-tight">
            AI Agents That
            <br />
            <span className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-emerald-300 bg-clip-text text-transparent">
              Track Smart Money
            </span>
          </h1>
          <p className="text-gray-400 text-lg sm:text-xl max-w-2xl mx-auto mb-8">
            Autonomous AI agents that monitor whale movements, analyze sentiment, detect patterns, and alert you before the market moves.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-10">
            <a href="#agents" className="px-8 py-3.5 rounded-xl btn-glow font-semibold flex items-center justify-center gap-2 text-lg">
              <Bot className="w-5 h-5" />
              Activate Agents
            </a>
            <a href="#whales" className="px-8 py-3.5 rounded-xl border border-emerald-500/30 text-gray-300 hover:text-white hover:border-emerald-400/50 transition-all font-semibold text-lg">
              View Live Feed
            </a>
          </div>

          {/* Live ticker */}
          <div className="glass rounded-xl px-6 py-3 max-w-2xl mx-auto flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              <span className="text-emerald-400 text-sm font-medium">LIVE</span>
            </div>
            <div className="h-4 w-px bg-slate-700" />
            <p className="text-gray-300 text-sm truncate">{liveStats[currentStat]}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Whales Tracked', value: '2,847', icon: Eye, change: '+12 today' },
            { label: 'AI Agents Active', value: '6', icon: Bot, change: 'All systems go' },
            { label: 'Alerts Sent', value: '1.2K', icon: Bell, change: '+87 today' },
            { label: 'Chains Monitored', value: '12', icon: Globe, change: 'Real-time' },
          ].map((stat) => (
            <div key={stat.label} className="glass rounded-2xl p-5 text-center transition-all duration-300">
              <stat.icon className="w-6 h-6 text-emerald-400 mx-auto mb-2" />
              <div className="text-2xl sm:text-3xl font-bold text-white mb-1">{stat.value}</div>
              <div className="text-gray-500 text-xs mb-1">{stat.label}</div>
              <div className="text-emerald-400/70 text-xs">{stat.change}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── AI Agents Section ───

function AIAgentsSection() {
  const agents = [
    { name: 'WhaleBot', icon: Eye, desc: 'Monitors large transactions across all chains in real-time. Classifies buy/sell/transfer patterns and flags unusual accumulation.', status: 'active', processed: '12.4K txns/hr', accuracy: '96.2%', color: 'from-emerald-500 to-cyan-500' },
    { name: 'SentimentAI', icon: Brain, desc: 'Analyzes on-chain data, social signals, and funding rates to compute real-time Fear & Greed Index with predictive scoring.', status: 'active', processed: '8.2K signals/hr', accuracy: '91.7%', color: 'from-purple-500 to-pink-500' },
    { name: 'FlowTracker', icon: Network, desc: 'Tracks capital flows between DeFi protocols, CEXs, and wallets. Maps money movement across sectors in real-time.', status: 'active', processed: '5.6K flows/hr', accuracy: '94.1%', color: 'from-blue-500 to-indigo-500' },
    { name: 'RiskGuard', icon: Shield, desc: 'Flags high-risk wallets, new entities with large first transactions, and potential rug-pull patterns using behavioral analysis.', status: 'active', processed: '3.8K wallets/hr', accuracy: '97.5%', color: 'from-red-500 to-orange-500' },
    { name: 'PatternHunter', icon: Sparkles, desc: 'Uses ML models to detect recurring trading patterns, correlations between whale actions, and predictive price signals.', status: 'processing', processed: '2.1K patterns/hr', accuracy: '88.9%', color: 'from-yellow-500 to-amber-500' },
    { name: 'AlertEngine', icon: Zap, desc: 'Orchestrates all agent outputs into prioritized alerts. Uses multi-agent consensus to reduce false positives.', status: 'active', processed: '1.2K alerts/hr', accuracy: '99.1%', color: 'from-cyan-500 to-teal-500' },
  ]

  return (
    <section id="agents" className="py-20 px-4 relative">
      <div className="absolute inset-0">
        <div className="absolute top-1/2 right-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto relative">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3">AI Agent Swarm</h2>
          <p className="text-gray-400">6 specialized agents working in collaboration to track, analyze, and alert</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {agents.map((agent) => (
            <div key={agent.name} className="whale-card rounded-2xl p-6 group">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${agent.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <agent.icon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-white font-semibold">{agent.name}</h3>
                    <div className="flex items-center gap-1.5">
                      <div className={`w-2 h-2 rounded-full ${agent.status === 'active' ? 'bg-emerald-400' : 'bg-yellow-400'} animate-pulse`} />
                      <span className={`text-xs ${agent.status === 'active' ? 'text-emerald-400' : 'text-yellow-400'}`}>
                        {agent.status === 'active' ? 'Active' : 'Processing'}
                      </span>
                    </div>
                  </div>
                </div>
                <Cpu className="w-4 h-4 text-gray-600" />
              </div>

              <p className="text-gray-400 text-sm leading-relaxed mb-4">{agent.desc}</p>

              <div className="flex items-center justify-between text-xs">
                <div>
                  <span className="text-gray-500">Throughput</span>
                  <div className="text-white font-medium">{agent.processed}</div>
                </div>
                <div className="text-right">
                  <span className="text-gray-500">Accuracy</span>
                  <div className="text-emerald-400 font-medium">{agent.accuracy}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Agent Activity Log */}
        <div className="mt-8 glass rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-emerald-400" />
              Agent Activity Log
            </h3>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400 text-xs font-medium">Live Feed</span>
            </div>
          </div>

          <div className="space-y-3">
            {agentLogs.map((log) => (
              <div key={log.id} className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-800/30 transition-colors">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  log.type === 'alert' ? 'bg-red-500/20' :
                  log.type === 'warning' ? 'bg-yellow-500/20' :
                  log.type === 'signal' ? 'bg-emerald-500/20' :
                  log.type === 'processing' ? 'bg-blue-500/20' :
                  'bg-purple-500/20'
                }`}>
                  {log.type === 'alert' ? <AlertTriangle className="w-4 h-4 text-red-400" /> :
                   log.type === 'warning' ? <Shield className="w-4 h-4 text-yellow-400" /> :
                   log.type === 'signal' ? <TrendingUp className="w-4 h-4 text-emerald-400" /> :
                   log.type === 'processing' ? <Cpu className="w-4 h-4 text-blue-400" /> :
                   <Brain className="w-4 h-4 text-purple-400" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-emerald-400 text-sm font-medium">{log.agent}</span>
                    <span className="text-gray-600 text-xs">{log.time}</span>
                  </div>
                  <p className="text-gray-300 text-sm">{log.message}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

// ─── Dashboard Section (Smart Money Flow + Fear & Greed) ───

function DashboardSection() {
  const [fearGreedValue] = useState(72)
  const fearGreedLabel = fearGreedValue >= 80 ? 'Extreme Greed' : fearGreedValue >= 60 ? 'Greed' : fearGreedValue >= 40 ? 'Neutral' : fearGreedValue >= 20 ? 'Fear' : 'Extreme Fear'
  const fearGreedColor = fearGreedValue >= 60 ? 'text-emerald-400' : fearGreedValue >= 40 ? 'text-yellow-400' : 'text-red-400'

  return (
    <section id="dashboard" className="py-20 px-4 relative">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3">Market Intelligence</h2>
          <p className="text-gray-400">AI-powered analytics updated in real-time by our agent swarm</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Smart Money Flow Chart */}
          <div className="lg:col-span-2 glass rounded-2xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
              <div>
                <h3 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
                  <Network className="w-5 h-5 text-emerald-400" />
                  Smart Money Flow
                </h3>
                <p className="text-gray-400 text-sm">Capital inflow vs outflow tracked by FlowTracker agent</p>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-emerald-400" />
                  <span className="text-gray-400">Inflow</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <span className="text-gray-400">Outflow</span>
                </div>
              </div>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={smartMoneyFlow}>
                  <defs>
                    <linearGradient id="inflowGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00ff88" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#00ff88" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="outflowGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ff4444" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#ff4444" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="time" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: 'rgba(10, 15, 30, 0.95)', border: '1px solid rgba(0, 255, 136, 0.2)', borderRadius: '12px', color: '#fff' }} />
                  <Area type="monotone" dataKey="inflow" stroke="#00ff88" strokeWidth={2} fill="url(#inflowGrad)" />
                  <Area type="monotone" dataKey="outflow" stroke="#ff4444" strokeWidth={2} fill="url(#outflowGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 flex items-center gap-2 text-sm">
              <Bot className="w-4 h-4 text-emerald-400" />
              <span className="text-gray-400">FlowTracker:</span>
              <span className="text-emerald-400">Net inflow +$280M — bullish signal across DeFi sector</span>
            </div>
          </div>

          {/* Fear & Greed + Sector Allocation */}
          <div className="space-y-6">
            {/* Fear & Greed */}
            <div className="glass rounded-2xl p-6">
              <h3 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
                <Brain className="w-5 h-5 text-emerald-400" />
                AI Fear & Greed
              </h3>
              <p className="text-gray-500 text-xs mb-4">Computed by SentimentAI agent</p>

              <div className="flex flex-col items-center">
                <div className="relative w-40 h-20 mb-3">
                  <div className="absolute inset-0 fear-greed-arc rounded-t-full" style={{ clipPath: 'polygon(0 100%, 0 0, 100% 0, 100% 100%)' }} />
                  <div className="absolute inset-2 bg-slate-900 rounded-t-full" />
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-16 origin-bottom bg-white rounded-full"
                    style={{ transform: `translateX(-50%) rotate(${(fearGreedValue / 100) * 180 - 90}deg)` }} />
                </div>
                <div className={`text-4xl font-bold ${fearGreedColor}`}>{fearGreedValue}</div>
                <div className={`text-sm font-medium ${fearGreedColor}`}>{fearGreedLabel}</div>
              </div>
            </div>

            {/* Sector Allocation */}
            <div className="glass rounded-2xl p-6">
              <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                Smart Money Sectors
              </h3>
              <div className="h-32">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={sectorAllocation} cx="50%" cy="50%" innerRadius={35} outerRadius={55} paddingAngle={3} dataKey="value">
                      {sectorAllocation.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ background: 'rgba(10, 15, 30, 0.95)', border: '1px solid rgba(0, 255, 136, 0.2)', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {sectorAllocation.map((s) => (
                  <div key={s.name} className="flex items-center gap-1 text-xs">
                    <div className="w-2 h-2 rounded-full" style={{ background: s.color }} />
                    <span className="text-gray-400">{s.name} {s.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// ─── Whale Tracker Section ───

function WhaleTrackerSection() {
  const riskColor = (r: string) => r === 'high' ? 'text-red-400 bg-red-500/10 border-red-500/20' : r === 'medium' ? 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20' : 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
  const typeColor = (t: string) => t === 'buy' ? 'text-emerald-400' : t === 'sell' ? 'text-red-400' : 'text-blue-400'
  const typeIcon = (t: string) => t === 'buy' ? <ArrowUpRight className="w-4 h-4" /> : t === 'sell' ? <ArrowDownRight className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />

  return (
    <section id="whales" className="py-20 px-4 relative">
      <div className="absolute inset-0">
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto relative">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3">Whale Tracker</h2>
          <p className="text-gray-400">Real-time large transactions detected by WhaleBot AI agent</p>
        </div>

        <div className="space-y-4">
          {whaleTransactions.map((tx) => (
            <div key={tx.id} className="whale-card rounded-2xl p-5">
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                <div className="flex items-center gap-4 flex-1">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    tx.type === 'buy' ? 'bg-emerald-500/20' : tx.type === 'sell' ? 'bg-red-500/20' : 'bg-blue-500/20'
                  }`}>
                    <span className={typeColor(tx.type)}>{typeIcon(tx.type)}</span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-semibold uppercase ${typeColor(tx.type)}`}>{tx.type}</span>
                      <span className="text-white font-bold">{tx.amount} {tx.token}</span>
                      <span className="text-gray-400 text-sm">({tx.usd})</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-gray-500 text-xs font-mono">{tx.wallet}</span>
                      <Copy className="w-3 h-3 text-gray-600 cursor-pointer hover:text-gray-400" />
                      <span className="text-gray-600 text-xs">·</span>
                      <Clock className="w-3 h-3 text-gray-600" />
                      <span className="text-gray-500 text-xs">{tx.time}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`px-2.5 py-1 rounded-lg border text-xs font-medium ${riskColor(tx.risk)}`}>
                    {tx.risk} risk
                  </span>
                  <button className="p-2 rounded-lg hover:bg-slate-800/50 transition-colors">
                    <ExternalLink className="w-4 h-4 text-gray-500" />
                  </button>
                </div>
              </div>

              <div className="mt-3 flex items-start gap-2 p-3 rounded-xl bg-slate-800/30">
                <Bot className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <p className="text-gray-400 text-sm">{tx.agentNote}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Wallet Profiler Section ───

function WalletProfilerSection() {
  const [searchQuery, setSearchQuery] = useState('')

  return (
    <section id="wallets" className="py-20 px-4 relative">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3">Wallet Profiler</h2>
          <p className="text-gray-400">AI-generated profiles of tracked smart money wallets</p>
        </div>

        <div className="max-w-xl mx-auto mb-8">
          <div className="glass-accent rounded-xl px-4 py-3 flex items-center gap-3">
            <Search className="w-5 h-5 text-gray-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search wallet address or label..."
              className="flex-1 bg-transparent text-white placeholder-gray-500 outline-none text-sm"
            />
            <kbd className="hidden sm:inline-flex px-2 py-0.5 rounded bg-slate-800 text-gray-500 text-xs border border-slate-700">⌘K</kbd>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {trackedWallets.map((w) => (
            <div key={w.address} className="whale-card rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Wallet className="w-4 h-4 text-emerald-400" />
                    <span className="text-white font-semibold">{w.label}</span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="text-gray-500 text-xs font-mono">{w.address}</span>
                    <Copy className="w-3 h-3 text-gray-600 cursor-pointer hover:text-gray-400" />
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-emerald-400 font-bold text-lg">{w.pnl}</div>
                  <div className="text-emerald-400/70 text-xs">{w.pnlPercent} all-time</div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="text-center p-2 rounded-lg bg-slate-800/30">
                  <div className="text-white font-semibold text-sm">{w.winRate}</div>
                  <div className="text-gray-500 text-xs">Win Rate</div>
                </div>
                <div className="text-center p-2 rounded-lg bg-slate-800/30">
                  <div className="text-white font-semibold text-sm">{w.trades}</div>
                  <div className="text-gray-500 text-xs">Trades</div>
                </div>
                <div className="text-center p-2 rounded-lg bg-slate-800/30">
                  <div className="text-white font-semibold text-sm">{w.lastActive}</div>
                  <div className="text-gray-500 text-xs">Last Active</div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {w.tags.map((tag) => (
                  <span key={tag} className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
                    {tag}
                  </span>
                ))}
                <button className="px-2.5 py-1 rounded-lg bg-slate-800/50 border border-slate-700/50 text-gray-400 text-xs hover:text-white transition-colors flex items-center gap-1">
                  <Eye className="w-3 h-3" />
                  Track
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Features Section ───

function FeaturesSection() {
  const features = [
    { icon: Bot, title: 'Multi-Agent AI System', desc: '6 specialized AI agents collaborate in real-time — whale detection, sentiment analysis, risk scoring, pattern recognition, flow tracking, and alert orchestration.', color: 'from-emerald-500 to-cyan-500' },
    { icon: Radar, title: 'Real-Time Whale Detection', desc: 'Sub-second detection of large transactions across 12+ blockchains. AI classifies intent (accumulation, distribution, transfer) instantly.', color: 'from-blue-500 to-indigo-500' },
    { icon: Brain, title: 'Predictive Sentiment', desc: 'AI-computed Fear & Greed Index using on-chain metrics, social sentiment, funding rates, and whale behavior patterns.', color: 'from-purple-500 to-pink-500' },
    { icon: Shield, title: 'Risk Intelligence', desc: 'Automated risk scoring for every wallet and transaction. Detects rug-pull patterns, wash trading, and suspicious activity.', color: 'from-red-500 to-orange-500' },
    { icon: Network, title: 'Capital Flow Maps', desc: 'Visualize how smart money moves between protocols, chains, and sectors. Identify trends before they become obvious.', color: 'from-yellow-500 to-amber-500' },
    { icon: Zap, title: 'Instant Alerts', desc: 'Multi-agent consensus alerts with zero false positives. Get notified via Telegram, Discord, or webhook before the market reacts.', color: 'from-cyan-500 to-teal-500' },
  ]

  return (
    <section className="py-20 px-4 relative">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3">Why CryptoSentinel?</h2>
          <p className="text-gray-400">The unfair advantage powered by AI agents</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => (
            <div key={f.title} className="glass rounded-2xl p-6 group transition-all duration-300">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <f.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">{f.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── CTA Section ───

function CTASection() {
  return (
    <section className="py-20 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="relative rounded-3xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-600 to-cyan-600 opacity-90" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
          <div className="relative p-10 sm:p-16 text-center">
            <Bot className="w-12 h-12 text-white mx-auto mb-4" />
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">
              Activate Your AI Agents
            </h2>
            <p className="text-emerald-100 text-lg max-w-xl mx-auto mb-8">
              Stop guessing. Let AI agents track smart money 24/7 and alert you before the market moves.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="px-8 py-3.5 rounded-xl bg-white text-emerald-700 font-semibold text-lg hover:bg-gray-100 transition-colors flex items-center justify-center gap-2">
                <Zap className="w-5 h-5" />
                Get Started Free
              </button>
              <button className="px-8 py-3.5 rounded-xl border-2 border-white/30 text-white font-semibold text-lg hover:bg-white/10 transition-colors">
                View Documentation
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// ─── Footer ───

function Footer() {
  return (
    <footer className="border-t border-slate-800 py-16 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center">
                <Radar className="w-5 h-5 text-slate-950" />
              </div>
              <span className="text-xl font-bold text-white">
                Crypto<span className="text-emerald-400">Sentinel</span>
              </span>
            </div>
            <p className="text-gray-400 text-sm max-w-sm mb-6">
              AI-powered whale tracking and smart money intelligence. Your unfair advantage in crypto markets.
            </p>
            <div className="flex gap-3">
              {['Twitter', 'Discord', 'GitHub', 'Telegram'].map((s) => (
                <a key={s} href="#" className="w-10 h-10 rounded-xl bg-slate-800/50 border border-slate-700/50 flex items-center justify-center text-gray-400 hover:text-emerald-400 hover:border-emerald-500/30 transition-all text-sm">
                  {s[0]}
                </a>
              ))}
            </div>
          </div>

          {Object.entries({
            Product: ['Dashboard', 'AI Agents', 'Whale Tracker', 'Wallet Profiler', 'Alerts'],
            Resources: ['Documentation', 'API', 'GitHub', 'Blog', 'Changelog'],
            Community: ['Discord', 'Twitter', 'Telegram', 'Forum'],
          }).map(([cat, links]) => (
            <div key={cat}>
              <h4 className="text-white font-semibold mb-4">{cat}</h4>
              <ul className="space-y-2.5">
                {links.map((l) => (
                  <li key={l}>
                    <a href="#" className="text-gray-400 hover:text-emerald-400 transition-colors text-sm">{l}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-gray-500 text-sm">&copy; 2024 CryptoSentinel. All rights reserved.</p>
          <div className="flex items-center gap-2 text-gray-500 text-sm">
            <Bot className="w-4 h-4" />
            <span>Powered by AI Agent Technology</span>
          </div>
        </div>
      </div>
    </footer>
  )
}

// ─── Main App ───

function App() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-x-hidden">
      <Navbar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <HeroSection />
      <LiveScanner />
      <AIAgentsSection />
      <DashboardSection />
      <WhaleTrackerSection />
      <WalletProfilerSection />
      <FeaturesSection />
      <CTASection />
      <Footer />
    </div>
  )
}

export default App
