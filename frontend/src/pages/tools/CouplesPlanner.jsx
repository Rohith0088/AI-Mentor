import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Users, IndianRupee, Heart, PieChart, TrendingUp, Shield, Home, Calculator } from 'lucide-react'

export default function CouplesPlanner({ onBack }) {
  const [step, setStep] = useState('input')
  const [partner1, setPartner1] = useState({ name: '', income: '', expenses: '', hra: '', rent: '', nps: '', sip: '', insurance: '', savings: '' })
  const [partner2, setPartner2] = useState({ name: '', income: '', expenses: '', hra: '', rent: '', nps: '', sip: '', insurance: '', savings: '' })
  const [results, setResults] = useState(null)

  const updateP1 = (key, val) => setPartner1(prev => ({ ...prev, [key]: val }))
  const updateP2 = (key, val) => setPartner2(prev => ({ ...prev, [key]: val }))

  const fmt = (n) => '₹' + new Intl.NumberFormat('en-IN').format(Math.round(n || 0))

  const calculate = () => {
    const p1Income = parseFloat(partner1.income) || 0
    const p2Income = parseFloat(partner2.income) || 0
    const p1Expenses = parseFloat(partner1.expenses) || 0
    const p2Expenses = parseFloat(partner2.expenses) || 0
    const p1Hra = parseFloat(partner1.hra) || 0
    const p2Hra = parseFloat(partner2.hra) || 0
    const totalRent = parseFloat(partner1.rent) || 0
    const p1Nps = parseFloat(partner1.nps) || 0
    const p2Nps = parseFloat(partner2.nps) || 0
    const p1Sip = parseFloat(partner1.sip) || 0
    const p2Sip = parseFloat(partner2.sip) || 0
    const p1Insurance = parseFloat(partner1.insurance) || 0
    const p2Insurance = parseFloat(partner2.insurance) || 0
    const p1Savings = parseFloat(partner1.savings) || 0
    const p2Savings = parseFloat(partner2.savings) || 0

    const totalIncome = p1Income + p2Income
    const totalExpenses = p1Expenses + p2Expenses
    const totalSavings = p1Savings + p2Savings
    const totalSip = p1Sip + p2Sip
    const combinedNetWorth = totalSavings

    // HRA optimization: claim rent from higher income partner
    const higherEarner = p1Income >= p2Income ? 'partner1' : 'partner2'
    const hraOptimization = {
      recommendation: `Claim HRA under ${higherEarner === 'partner1' ? partner1.name || 'Partner 1' : partner2.name || 'Partner 2'} (higher income) for maximum tax benefit.`,
      currentRentSplit: totalRent,
      optimalRentClaim: totalRent,
    }

    // NPS matching
    const maxNps = 50000
    const p1NpsGap = Math.max(maxNps - p1Nps * 12, 0)
    const p2NpsGap = Math.max(maxNps - p2Nps * 12, 0)
    const npsOptimization = {
      partner1Gap: p1NpsGap,
      partner2Gap: p2NpsGap,
      totalAdditionalDeduction: p1NpsGap + p2NpsGap,
      recommendation: p1NpsGap + p2NpsGap > 0
        ? `Both partners should max out NPS at ₹50K/year each. Additional deduction potential: ${fmt(p1NpsGap + p2NpsGap)}`
        : 'Both partners are maximizing NPS contributions!',
    }

    // SIP splits
    const totalMonthlySurplus = totalIncome - totalExpenses
    const suggestedSip = Math.round(totalMonthlySurplus * 0.3)
    const sipOptimization = {
      currentTotal: totalSip,
      suggestedTotal: suggestedSip,
      partner1Share: Math.round(suggestedSip * (p1Income / totalIncome)),
      partner2Share: Math.round(suggestedSip * (p2Income / totalIncome)),
      recommendation: `Split SIPs proportional to income (${Math.round(p1Income / totalIncome * 100)}:${Math.round(p2Income / totalIncome * 100)}) for balanced risk.`,
    }

    // Insurance
    const p1InsuranceNeed = p1Income * 12 * 15
    const p2InsuranceNeed = p2Income * 12 * 15
    const insuranceOptimization = {
      partner1Need: p1InsuranceNeed,
      partner2Need: p2InsuranceNeed,
      recommendation: 'Both partners need individual term insurance (15x annual income). Joint policies are NOT recommended — they don\'t pay twice.',
      healthReco: `Get a family floater of ₹${totalIncome > 100000 ? '15-25L' : '10-15L'} covering both partners.`,
    }

    setResults({
      combined: { totalIncome, totalExpenses, surplus: totalIncome - totalExpenses, totalSavings, combinedNetWorth, totalSip },
      hraOptimization,
      npsOptimization,
      sipOptimization,
      insuranceOptimization,
      partner1Name: partner1.name || 'Partner 1',
      partner2Name: partner2.name || 'Partner 2',
      p1Income, p2Income,
    })
    setStep('result')
  }

  if (step === 'result' && results) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen px-4 py-8">
        <div className="page-container max-w-4xl mx-auto">
          <button onClick={onBack} className="flex items-center gap-2 mb-8 text-sm cursor-pointer" style={{ color: 'var(--color-text-muted)' }}>
            <ArrowLeft size={16} /> Back to Tools
          </button>

          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>
              {results.partner1Name} & {results.partner2Name}
            </h1>
            <p style={{ color: 'var(--color-text-dim)' }}>Joint Financial Optimization Report</p>
          </div>

          {/* Combined Overview */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Combined Income', value: fmt(results.combined.totalIncome), sub: '/month' },
              { label: 'Total Expenses', value: fmt(results.combined.totalExpenses), sub: '/month' },
              { label: 'Monthly Surplus', value: fmt(results.combined.surplus), sub: '/month' },
              { label: 'Net Worth', value: fmt(results.combined.combinedNetWorth), sub: 'total savings' },
            ].map((card, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.1 }} className="glass-card-static p-4 text-center"
              >
                <p className="text-xs mb-1" style={{ color: 'var(--color-text-dim)' }}>{card.label}</p>
                <p className="text-xl font-bold" style={{ color: 'var(--color-text)' }}>{card.value}</p>
                <p className="text-xs" style={{ color: 'var(--color-text-dim)' }}>{card.sub}</p>
              </motion.div>
            ))}
          </div>

          {/* Income Split Bar */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="glass-card-static p-6 mb-6"
          >
            <h3 className="font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--color-text)' }}>
              <PieChart size={18} /> Income Split
            </h3>
            <div className="w-full h-6 rounded-full overflow-hidden flex" style={{ background: 'var(--color-surface-lighter)' }}>
              <div className="h-full flex items-center justify-center text-xs font-semibold"
                style={{
                  width: `${(results.p1Income / (results.p1Income + results.p2Income)) * 100}%`,
                  background: 'var(--color-text)', color: 'var(--color-surface)',
                }}
              >
                {results.partner1Name} ({Math.round((results.p1Income / (results.p1Income + results.p2Income)) * 100)}%)
              </div>
              <div className="h-full flex items-center justify-center text-xs font-semibold"
                style={{
                  width: `${(results.p2Income / (results.p1Income + results.p2Income)) * 100}%`,
                  background: 'var(--color-text-dim)', color: 'var(--color-surface)',
                }}
              >
                {results.partner2Name} ({Math.round((results.p2Income / (results.p1Income + results.p2Income)) * 100)}%)
              </div>
            </div>
          </motion.div>

          {/* Optimization Cards */}
          <div className="grid md:grid-cols-2 gap-4 mb-8">
            {[
              { icon: <Home size={18} />, title: 'HRA Optimization', content: results.hraOptimization.recommendation },
              { icon: <TrendingUp size={18} />, title: 'NPS Matching', content: results.npsOptimization.recommendation },
              { icon: <Calculator size={18} />, title: 'SIP Split Strategy', content: `${results.sipOptimization.recommendation}\n\nSuggested: ${results.partner1Name}: ${fmt(results.sipOptimization.partner1Share)}/mo | ${results.partner2Name}: ${fmt(results.sipOptimization.partner2Share)}/mo` },
              { icon: <Shield size={18} />, title: 'Insurance Planning', content: `${results.insuranceOptimization.recommendation}\n\n${results.insuranceOptimization.healthReco}` },
            ].map((card, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + i * 0.1 }} className="glass-card-static p-6"
              >
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ background: 'var(--color-text)', color: 'var(--color-surface)' }}
                  >{card.icon}</div>
                  <h4 className="font-semibold" style={{ color: 'var(--color-text)' }}>{card.title}</h4>
                </div>
                <p className="text-sm leading-relaxed whitespace-pre-line" style={{ color: 'var(--color-text-muted)' }}>{card.content}</p>
              </motion.div>
            ))}
          </div>

          <div className="text-center">
            <button onClick={() => { setStep('input'); setResults(null) }} className="btn-secondary px-8 py-3">
              Recalculate
            </button>
          </div>
        </div>
      </motion.div>
    )
  }

  const renderPartnerForm = (data, update, label) => (
    <div className="glass-card-static p-6 mb-4">
      <h3 className="font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--color-text)' }}>
        <Users size={18} /> {label}
      </h3>
      <div className="space-y-4">
        <div>
          <label className="input-label">Name</label>
          <input type="text" className="input-field" placeholder="Name" value={data.name} onChange={(e) => update('name', e.target.value)} />
        </div>
        {[
          { label: 'Monthly Income (₹)', key: 'income', ph: '50000' },
          { label: 'Monthly Expenses (₹)', key: 'expenses', ph: '25000' },
          { label: 'Monthly HRA received (₹)', key: 'hra', ph: '15000' },
          { label: 'Monthly NPS (₹)', key: 'nps', ph: '0' },
          { label: 'Current SIPs (₹/month)', key: 'sip', ph: '5000' },
          { label: 'Total Savings/Investments (₹)', key: 'savings', ph: '200000' },
        ].map((f) => (
          <div key={f.key}>
            <label className="input-label">{f.label}</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-text-dim)' }}>₹</span>
              <input type="number" className="input-field pl-9" placeholder={f.ph}
                value={data[f.key]} onChange={(e) => update(f.key, e.target.value)} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen px-4 py-8">
      <div className="page-container max-w-4xl mx-auto">
        <button onClick={onBack} className="flex items-center gap-2 mb-8 text-sm cursor-pointer" style={{ color: 'var(--color-text-muted)' }}>
          <ArrowLeft size={16} /> Back to Tools
        </button>

        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
            style={{ background: 'var(--color-text)', color: 'var(--color-surface)' }}
          >
            <Heart size={28} />
          </div>
          <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>Couple's Money Planner</h1>
          <p style={{ color: 'var(--color-text-dim)' }}>
            India's first AI-powered joint financial planning tool
          </p>
        </div>

        <div>
          <label className="input-label">Monthly Rent (combined household)</label>
          <div className="relative mb-6">
            <span className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-text-dim)' }}>₹</span>
            <input type="number" className="input-field pl-9" placeholder="20000"
              value={partner1.rent} onChange={(e) => updateP1('rent', e.target.value)} />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {renderPartnerForm(partner1, updateP1, 'Partner 1')}
          {renderPartnerForm(partner2, updateP2, 'Partner 2')}
        </div>

        <div className="text-center mt-6">
          <button onClick={calculate} className="btn-primary px-10 py-4 text-lg">
            <Heart size={20} /> Generate Joint Plan
          </button>
        </div>
      </div>
    </motion.div>
  )
}
