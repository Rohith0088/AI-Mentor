import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Upload, BarChart3, TrendingUp, AlertTriangle, CheckCircle2, RefreshCw, Loader2 } from 'lucide-react'

const samplePortfolio = [
  { name: 'Axis Bluechip Fund', category: 'Large Cap', value: 185000, invested: 150000, units: 52.3, nav: 3538, expenseRatio: 1.56 },
  { name: 'Mirae Asset Large Cap', category: 'Large Cap', value: 220000, invested: 180000, units: 26.4, nav: 8333, expenseRatio: 1.33 },
  { name: 'Parag Parikh Flexi Cap', category: 'Flexi Cap', value: 310000, invested: 250000, units: 51.5, nav: 6019, expenseRatio: 0.63 },
  { name: 'SBI Small Cap Fund', category: 'Small Cap', value: 165000, invested: 120000, units: 17.8, nav: 9270, expenseRatio: 1.71 },
  { name: 'ICICI Pru Technology Fund', category: 'Sector', value: 95000, invested: 100000, units: 6.2, nav: 15323, expenseRatio: 2.13 },
  { name: 'HDFC Mid-Cap Opportunities', category: 'Mid Cap', value: 140000, invested: 100000, units: 12.3, nav: 11382, expenseRatio: 1.39 },
  { name: 'Kotak Bond Fund', category: 'Debt', value: 200000, invested: 190000, units: 28.5, nav: 7018, expenseRatio: 0.86 },
  { name: 'Nippon India Liquid Fund', category: 'Liquid', value: 300000, invested: 295000, units: 59.2, nav: 5067, expenseRatio: 0.24 },
]

export default function MFPortfolioXRay({ onBack }) {
  const [step, setStep] = useState('upload')
  const [loading, setLoading] = useState(false)
  const [portfolio, setPortfolio] = useState(null)
  const [analysis, setAnalysis] = useState(null)

  const handleDemoAnalysis = () => {
    setLoading(true)
    setTimeout(() => {
      analyzePortfolio(samplePortfolio)
      setLoading(false)
    }, 2000)
  }

  const analyzePortfolio = (funds) => {
    const totalValue = funds.reduce((s, f) => s + f.value, 0)
    const totalInvested = funds.reduce((s, f) => s + f.invested, 0)
    const absoluteReturn = totalValue - totalInvested
    const absoluteReturnPct = ((absoluteReturn / totalInvested) * 100)
    
    // Simple XIRR approximation (assuming ~2 yr avg holding)
    const avgHoldingYrs = 2
    const xirr = (Math.pow(totalValue / totalInvested, 1 / avgHoldingYrs) - 1) * 100

    // Category allocation
    const categories = {}
    funds.forEach(f => {
      if (!categories[f.category]) categories[f.category] = { value: 0, count: 0 }
      categories[f.category].value += f.value
      categories[f.category].count += 1
    })

    const allocation = Object.entries(categories).map(([cat, data]) => ({
      category: cat,
      value: data.value,
      percentage: ((data.value / totalValue) * 100).toFixed(1),
      count: data.count,
    })).sort((a, b) => b.value - a.value)

    // Overlap analysis (simplified: large cap overlap)
    const largeCap = funds.filter(f => f.category === 'Large Cap')
    const overlapScore = largeCap.length > 1 ? 'High' : largeCap.length === 1 ? 'Low' : 'None'
    const overlapDetail = largeCap.length > 1
      ? `${largeCap.map(f => f.name).join(' and ')} have significant portfolio overlap (~60-70% common stocks). Consider consolidating into one.`
      : 'No significant overlap detected.'

    // Expense ratio drag
    const weightedExpenseRatio = funds.reduce((s, f) => s + (f.expenseRatio * (f.value / totalValue)), 0)
    const annualExpenseDrag = totalValue * (weightedExpenseRatio / 100)

    // Benchmark comparison
    const benchmarkReturn = 13.5 // Nifty 50 TRI ~1yr approx

    // Rebalancing
    const equityPct = ((allocation.filter(a => !['Debt', 'Liquid'].includes(a.category)).reduce((s, a) => s + parseFloat(a.percentage), 0)))
    const debtPct = 100 - equityPct

    const rebalancing = []
    if (equityPct > 80) rebalancing.push('Portfolio is too equity-heavy. Consider moving 10-15% to debt for stability.')
    if (largeCap.length > 1) rebalancing.push(`Consolidate large-cap funds: Keep ${largeCap[0].name}, redeem ${largeCap[1].name}.`)
    const highExpense = funds.filter(f => f.expenseRatio > 1.5)
    if (highExpense.length > 0) rebalancing.push(`Switch from ${highExpense.map(f => f.name).join(', ')} to direct plans to save on expense ratio.`)
    if (debtPct < 15) rebalancing.push('Increase debt allocation to at least 15-20% for risk management.')
    const losers = funds.filter(f => f.value < f.invested)
    if (losers.length > 0) rebalancing.push(`Review underperformers: ${losers.map(f => f.name).join(', ')} — consider STP to better performing funds.`)

    setPortfolio(funds)
    setAnalysis({
      totalValue,
      totalInvested,
      absoluteReturn,
      absoluteReturnPct,
      xirr,
      allocation,
      overlapScore,
      overlapDetail,
      weightedExpenseRatio,
      annualExpenseDrag,
      benchmarkReturn,
      equityPct,
      debtPct,
      rebalancing,
      fundCount: funds.length,
    })
    setStep('result')
  }

  const fmt = (n) => '₹' + new Intl.NumberFormat('en-IN').format(Math.round(n || 0))

  if (step === 'result' && analysis) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen px-4 py-8">
        <div className="page-container max-w-5xl mx-auto">
          <button onClick={onBack} className="flex items-center gap-2 mb-8 text-sm cursor-pointer" style={{ color: 'var(--color-text-muted)' }}>
            <ArrowLeft size={16} /> Back to Tools
          </button>

          <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>Portfolio X-Ray Report</h1>
          <p className="mb-8" style={{ color: 'var(--color-text-dim)' }}>{analysis.fundCount} funds analyzed</p>

          {/* Key Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Portfolio Value', value: fmt(analysis.totalValue), color: 'var(--color-text)' },
              { label: 'Total Invested', value: fmt(analysis.totalInvested), color: 'var(--color-text-muted)' },
              { label: 'Absolute Return', value: `${analysis.absoluteReturnPct.toFixed(1)}%`, color: analysis.absoluteReturn >= 0 ? '#22c55e' : '#ef4444' },
              { label: 'XIRR', value: `${analysis.xirr.toFixed(1)}%`, color: analysis.xirr >= analysis.benchmarkReturn ? '#22c55e' : '#f59e0b' },
            ].map((m, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }} className="glass-card-static p-5 text-center"
              >
                <p className="text-xs mb-1" style={{ color: 'var(--color-text-dim)' }}>{m.label}</p>
                <p className="text-2xl font-bold" style={{ color: m.color }}>{m.value}</p>
              </motion.div>
            ))}
          </div>

          {/* Allocation */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="glass-card-static p-6 mb-6"
          >
            <h3 className="font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--color-text)' }}>
              <BarChart3 size={18} /> Asset Allocation
            </h3>
            {/* Visual bar */}
            <div className="w-full h-8 rounded-full overflow-hidden flex mb-4" style={{ background: 'var(--color-surface-lighter)' }}>
              {analysis.allocation.map((a, i) => (
                <div key={i} className="h-full flex items-center justify-center text-xs font-semibold"
                  style={{
                    width: `${a.percentage}%`,
                    background: i % 2 === 0 ? 'var(--color-text)' : 'var(--color-text-dim)',
                    color: 'var(--color-surface)',
                    minWidth: parseFloat(a.percentage) > 5 ? 'auto' : '0',
                  }}
                  title={`${a.category}: ${a.percentage}%`}
                >
                  {parseFloat(a.percentage) > 8 ? `${a.category} ${a.percentage}%` : ''}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {analysis.allocation.map((a, i) => (
                <div key={i} className="flex items-center gap-2 text-sm">
                  <div className="w-3 h-3 rounded-full" style={{ background: i % 2 === 0 ? 'var(--color-text)' : 'var(--color-text-dim)' }} />
                  <span style={{ color: 'var(--color-text-muted)' }}>{a.category}: <strong>{a.percentage}%</strong></span>
                </div>
              ))}
            </div>
            <div className="flex gap-4 mt-4 text-sm">
              <span style={{ color: 'var(--color-text-dim)' }}>Equity: <strong style={{ color: 'var(--color-text)' }}>{analysis.equityPct.toFixed(0)}%</strong></span>
              <span style={{ color: 'var(--color-text-dim)' }}>Debt: <strong style={{ color: 'var(--color-text)' }}>{analysis.debtPct.toFixed(0)}%</strong></span>
            </div>
          </motion.div>

          {/* Overlap + Expense */}
          <div className="grid md:grid-cols-2 gap-4 mb-6">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
              className="glass-card-static p-6"
            >
              <h3 className="font-bold mb-3 flex items-center gap-2" style={{ color: 'var(--color-text)' }}>
                {analysis.overlapScore === 'High' ? <AlertTriangle size={18} /> : <CheckCircle2 size={18} />}
                Overlap Analysis
              </h3>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs px-2 py-1 rounded-full font-semibold"
                  style={{
                    background: analysis.overlapScore === 'High' ? 'rgba(239,68,68,0.15)' : 'rgba(34,197,94,0.15)',
                    color: analysis.overlapScore === 'High' ? '#ef4444' : '#22c55e',
                  }}
                >{analysis.overlapScore} Overlap</span>
              </div>
              <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>{analysis.overlapDetail}</p>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
              className="glass-card-static p-6"
            >
              <h3 className="font-bold mb-3 flex items-center gap-2" style={{ color: 'var(--color-text)' }}>
                <TrendingUp size={18} /> Expense Ratio Drag
              </h3>
              <p className="text-2xl font-bold mb-1" style={{ color: 'var(--color-text)' }}>{analysis.weightedExpenseRatio.toFixed(2)}%</p>
              <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
                Weighted avg expense ratio. You lose {fmt(analysis.annualExpenseDrag)}/year to fund expenses.
              </p>
              <p className="text-xs mt-2" style={{ color: 'var(--color-text-dim)' }}>
                Benchmark: Nifty 50 returned {analysis.benchmarkReturn}% — your XIRR: {analysis.xirr.toFixed(1)}%
              </p>
            </motion.div>
          </div>

          {/* Fund Table */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
            className="glass-card-static p-6 mb-6 overflow-x-auto"
          >
            <h3 className="font-bold mb-4" style={{ color: 'var(--color-text)' }}>Fund-wise Breakdown</h3>
            <table className="w-full text-sm min-w-[640px]">
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                  {['Fund Name', 'Category', 'Invested', 'Current', 'Return', 'Exp Ratio'].map(h => (
                    <th key={h} className="text-left py-2 font-semibold" style={{ color: 'var(--color-text-dim)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {portfolio.map((f, i) => {
                  const ret = ((f.value - f.invested) / f.invested * 100).toFixed(1)
                  return (
                    <tr key={i} style={{ borderBottom: '1px solid var(--color-border)' }}>
                      <td className="py-3 font-medium" style={{ color: 'var(--color-text)' }}>{f.name}</td>
                      <td className="py-3" style={{ color: 'var(--color-text-muted)' }}>{f.category}</td>
                      <td className="py-3" style={{ color: 'var(--color-text-muted)' }}>{fmt(f.invested)}</td>
                      <td className="py-3 font-semibold" style={{ color: 'var(--color-text)' }}>{fmt(f.value)}</td>
                      <td className="py-3 font-semibold" style={{ color: parseFloat(ret) >= 0 ? '#22c55e' : '#ef4444' }}>
                        {ret}%
                      </td>
                      <td className="py-3" style={{ color: f.expenseRatio > 1.5 ? '#f59e0b' : 'var(--color-text-muted)' }}>
                        {f.expenseRatio}%
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </motion.div>

          {/* Rebalancing Plan */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
            className="glass-card-static p-6 mb-8"
            style={{ borderLeft: '4px solid var(--color-text)' }}
          >
            <h3 className="font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--color-text)' }}>
              <RefreshCw size={18} /> AI Rebalancing Plan
            </h3>
            <div className="space-y-3">
              {analysis.rebalancing.map((rec, i) => (
                <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.8 + i * 0.1 }} className="flex items-start gap-3"
                >
                  <div className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                    style={{ background: 'var(--color-text)', color: 'var(--color-surface)' }}
                  >
                    <span className="text-xs font-bold">{i + 1}</span>
                  </div>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>{rec}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <div className="text-center">
            <button onClick={() => { setStep('upload'); setPortfolio(null); setAnalysis(null) }} className="btn-secondary px-8 py-3">
              Analyze Another Portfolio
            </button>
          </div>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-lg">
        <button onClick={onBack} className="flex items-center gap-2 mb-8 text-sm cursor-pointer" style={{ color: 'var(--color-text-muted)' }}>
          <ArrowLeft size={16} /> Back to Tools
        </button>

        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
            style={{ background: 'var(--color-text)', color: 'var(--color-surface)' }}
          >
            <BarChart3 size={28} />
          </div>
          <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>MF Portfolio X-Ray</h1>
          <p style={{ color: 'var(--color-text-dim)' }}>
            Upload your CAMS/KFintech statement for instant portfolio analysis
          </p>
        </div>

        <div className="glass-card-static p-8 text-center">
          {/* Upload Area */}
          <div className="border-2 border-dashed rounded-2xl p-10 mb-6 cursor-pointer transition-colors"
            style={{ borderColor: 'var(--color-border)' }}
          >
            <Upload size={40} className="mx-auto mb-4" style={{ color: 'var(--color-text-dim)' }} />
            <p className="font-medium mb-1" style={{ color: 'var(--color-text)' }}>Upload CAMS / KFintech PDF</p>
            <p className="text-xs" style={{ color: 'var(--color-text-dim)' }}>
              Drag & drop or click to browse. Your data stays 100% private.
            </p>
          </div>

          <div className="auth-divider">
            <span>or try demo</span>
          </div>

          <button
            onClick={handleDemoAnalysis}
            disabled={loading}
            className="btn-primary w-full justify-center mt-4"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Analyzing Portfolio...
              </>
            ) : (
              <>
                <BarChart3 size={18} />
                Analyze Demo Portfolio
              </>
            )}
          </button>

          <p className="text-xs mt-4" style={{ color: 'var(--color-text-dim)' }}>
            Demo uses a sample 8-fund portfolio for illustration
          </p>
        </div>
      </div>
    </motion.div>
  )
}
