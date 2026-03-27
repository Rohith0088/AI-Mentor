import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Upload, Calculator, ChevronRight, CheckCircle2, TrendingDown, TrendingUp, IndianRupee } from 'lucide-react'

const deductions80C = [
  { name: 'ELSS Mutual Funds', limit: 150000, risk: 'High', lock: '3 yrs', liquidity: 'Medium' },
  { name: 'PPF', limit: 150000, risk: 'Zero', lock: '15 yrs', liquidity: 'Low' },
  { name: 'NSC', limit: 150000, risk: 'Zero', lock: '5 yrs', liquidity: 'Low' },
  { name: 'Tax Saver FD', limit: 150000, risk: 'Zero', lock: '5 yrs', liquidity: 'Low' },
  { name: 'Life Insurance Premium', limit: 150000, risk: 'Zero', lock: 'Policy term', liquidity: 'Low' },
  { name: 'Sukanya Samriddhi', limit: 150000, risk: 'Zero', lock: '21 yrs', liquidity: 'Very Low' },
  { name: 'Children Tuition Fees', limit: 150000, risk: 'N/A', lock: 'N/A', liquidity: 'N/A' },
]

const otherDeductions = [
  { section: '80D', name: 'Health Insurance Premium', limit: 75000, detail: 'Self: ₹25K + Parents (Senior): ₹50K' },
  { section: '80CCD(1B)', name: 'NPS Additional', limit: 50000, detail: 'Over and above 80C limit' },
  { section: '80E', name: 'Education Loan Interest', limit: 'No limit', detail: 'Full interest deduction for 8 years' },
  { section: '80G', name: 'Donations', limit: 'Varies', detail: '50-100% deduction depending on institution' },
  { section: '24(b)', name: 'Home Loan Interest', limit: 200000, detail: 'Self-occupied property' },
  { section: '80TTA', name: 'Savings Account Interest', limit: 10000, detail: 'Interest from savings accounts' },
]

export default function TaxWizard({ onBack }) {
  const [step, setStep] = useState('input')
  const [salary, setSalary] = useState({
    basic: '',
    hra: '',
    special: '',
    other: '',
    rent: '',
    metro: true,
    existing80c: '',
    existing80d: '',
    existingNps: '',
    homeLoan: '',
    age: '',
  })
  const [results, setResults] = useState(null)

  const updateField = (key, val) => setSalary(prev => ({ ...prev, [key]: val }))

  const calculateTax = () => {
    const basic = parseFloat(salary.basic) || 0
    const hra = parseFloat(salary.hra) || 0
    const special = parseFloat(salary.special) || 0
    const other = parseFloat(salary.other) || 0
    const annualIncome = (basic + hra + special + other) * 12
    const rent = (parseFloat(salary.rent) || 0) * 12

    // HRA Exemption
    const hraReceived = hra * 12
    const basicAnnual = basic * 12
    const rentPaid = rent
    const hraExempt = Math.min(
      hraReceived,
      salary.metro ? 0.5 * basicAnnual : 0.4 * basicAnnual,
      Math.max(rentPaid - 0.1 * basicAnnual, 0)
    )

    const existing80c = parseFloat(salary.existing80c) || 0
    const existing80d = parseFloat(salary.existing80d) || 0
    const existingNps = parseFloat(salary.existingNps) || 0
    const homeLoan = parseFloat(salary.homeLoan) || 0

    // Old Regime
    const stdDeductionOld = 50000
    const deduction80c = Math.min(existing80c, 150000)
    const deduction80d = Math.min(existing80d, 75000)
    const deductionNps = Math.min(existingNps, 50000)
    const deductionHomeLoan = Math.min(homeLoan, 200000)

    const taxableOld = Math.max(annualIncome - stdDeductionOld - hraExempt - deduction80c - deduction80d - deductionNps - deductionHomeLoan, 0)
    const taxOld = calculateOldRegimeTax(taxableOld)

    // New Regime
    const stdDeductionNew = 75000
    const taxableNew = Math.max(annualIncome - stdDeductionNew, 0)
    const taxNew = calculateNewRegimeTax(taxableNew)

    // Missing deductions
    const missing80c = Math.max(150000 - existing80c, 0)
    const missing80d = Math.max(75000 - existing80d, 0)
    const missingNps = Math.max(50000 - existingNps, 0)

    // Optimal old with max deductions
    const maxDeductOld = Math.max(annualIncome - stdDeductionOld - hraExempt - 150000 - 75000 - 50000 - deductionHomeLoan, 0)
    const taxOldOptimal = calculateOldRegimeTax(maxDeductOld)

    setResults({
      annualIncome,
      hraExempt,
      taxableOld,
      taxOld,
      taxableNew,
      taxNew,
      missing80c,
      missing80d,
      missingNps,
      taxOldOptimal,
      savings: taxOld - taxOldOptimal,
      betterRegime: taxNew < taxOldOptimal ? 'new' : 'old',
      regimeSaving: Math.abs(taxNew - taxOldOptimal),
    })
    setStep('result')
  }

  const calculateOldRegimeTax = (income) => {
    if (income <= 250000) return 0
    let tax = 0
    if (income > 250000) tax += Math.min(income - 250000, 250000) * 0.05
    if (income > 500000) tax += Math.min(income - 500000, 500000) * 0.20
    if (income > 1000000) tax += (income - 1000000) * 0.30
    tax += tax * 0.04 // Cess
    if (income <= 500000) tax = 0 // Rebate 87A
    return Math.round(tax)
  }

  const calculateNewRegimeTax = (income) => {
    if (income <= 300000) return 0
    let tax = 0
    const slabs = [
      [300000, 700000, 0.05],
      [700000, 1000000, 0.10],
      [1000000, 1200000, 0.15],
      [1200000, 1500000, 0.20],
      [1500000, Infinity, 0.30],
    ]
    for (const [lower, upper, rate] of slabs) {
      if (income > lower) {
        tax += Math.min(income - lower, upper - lower) * rate
      }
    }
    tax += tax * 0.04
    if (income <= 700000) tax = 0 // Rebate 87A new regime
    return Math.round(tax)
  }

  const fmt = (n) => '₹' + new Intl.NumberFormat('en-IN').format(Math.round(n || 0))

  if (step === 'result' && results) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen px-4 py-8">
        <div className="page-container max-w-4xl mx-auto">
          <button onClick={onBack} className="flex items-center gap-2 mb-8 text-sm cursor-pointer" style={{ color: 'var(--color-text-muted)' }}>
            <ArrowLeft size={16} /> Back to Tools
          </button>

          <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>Tax Analysis Report</h1>
          <p className="mb-8" style={{ color: 'var(--color-text-dim)' }}>Annual Income: {fmt(results.annualIncome)}</p>

          {/* Regime Comparison */}
          <div className="grid md:grid-cols-2 gap-4 mb-8">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
              className="glass-card-static p-6"
              style={results.betterRegime === 'old' ? { border: '2px solid var(--color-text)' } : {}}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold" style={{ color: 'var(--color-text)' }}>Old Regime</h3>
                {results.betterRegime === 'old' && (
                  <span className="text-xs px-3 py-1 rounded-full font-semibold"
                    style={{ background: 'var(--color-text)', color: 'var(--color-surface)' }}
                  >RECOMMENDED</span>
                )}
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span style={{ color: 'var(--color-text-dim)' }}>Current Tax</span>
                  <span className="font-semibold" style={{ color: 'var(--color-text)' }}>{fmt(results.taxOld)}</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: 'var(--color-text-dim)' }}>Optimized Tax</span>
                  <span className="font-semibold" style={{ color: '#22c55e' }}>{fmt(results.taxOldOptimal)}</span>
                </div>
                <div className="flex justify-between pt-2" style={{ borderTop: '1px solid var(--color-border)' }}>
                  <span style={{ color: 'var(--color-text-dim)' }}>Potential Savings</span>
                  <span className="font-bold" style={{ color: '#22c55e' }}>{fmt(results.savings)}</span>
                </div>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
              className="glass-card-static p-6"
              style={results.betterRegime === 'new' ? { border: '2px solid var(--color-text)' } : {}}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold" style={{ color: 'var(--color-text)' }}>New Regime</h3>
                {results.betterRegime === 'new' && (
                  <span className="text-xs px-3 py-1 rounded-full font-semibold"
                    style={{ background: 'var(--color-text)', color: 'var(--color-surface)' }}
                  >RECOMMENDED</span>
                )}
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span style={{ color: 'var(--color-text-dim)' }}>Tax Payable</span>
                  <span className="font-semibold" style={{ color: 'var(--color-text)' }}>{fmt(results.taxNew)}</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: 'var(--color-text-dim)' }}>No deductions needed</span>
                  <span className="text-xs" style={{ color: 'var(--color-text-dim)' }}>Simplified</span>
                </div>
                <div className="flex justify-between pt-2" style={{ borderTop: '1px solid var(--color-border)' }}>
                  <span style={{ color: 'var(--color-text-dim)' }}>vs Optimized Old</span>
                  <span className="font-bold" style={{ color: results.betterRegime === 'new' ? '#22c55e' : 'var(--color-text-dim)' }}>
                    {results.betterRegime === 'new' ? `Save ${fmt(results.regimeSaving)}` : `Pay ${fmt(results.regimeSaving)} more`}
                  </span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Missing Deductions */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="glass-card-static p-6 mb-8"
          >
            <h3 className="font-bold mb-4" style={{ color: 'var(--color-text)' }}>
              <span className="flex items-center gap-2"><TrendingDown size={18} /> Missing Deductions</span>
            </h3>
            <div className="grid sm:grid-cols-3 gap-4">
              {[
                { label: 'Section 80C Unused', value: results.missing80c, max: 150000 },
                { label: 'Section 80D Unused', value: results.missing80d, max: 75000 },
                { label: 'NPS 80CCD(1B) Unused', value: results.missingNps, max: 50000 },
              ].map((item, i) => (
                <div key={i} className="p-4 rounded-xl" style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
                  <p className="text-xs mb-1" style={{ color: 'var(--color-text-dim)' }}>{item.label}</p>
                  <p className="text-xl font-bold" style={{ color: item.value > 0 ? '#ef4444' : '#22c55e' }}>
                    {item.value > 0 ? fmt(item.value) : '✓ Fully used'}
                  </p>
                  <p className="text-xs mt-1" style={{ color: 'var(--color-text-dim)' }}>Max: {fmt(item.max)}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Investment Suggestions */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
            className="glass-card-static p-6 mb-8"
          >
            <h3 className="font-bold mb-4" style={{ color: 'var(--color-text)' }}>
              <span className="flex items-center gap-2"><TrendingUp size={18} /> Tax-Saving Investments (80C)</span>
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <th className="text-left py-2 font-semibold" style={{ color: 'var(--color-text-dim)' }}>Instrument</th>
                    <th className="text-center py-2 font-semibold" style={{ color: 'var(--color-text-dim)' }}>Risk</th>
                    <th className="text-center py-2 font-semibold" style={{ color: 'var(--color-text-dim)' }}>Lock-in</th>
                    <th className="text-center py-2 font-semibold" style={{ color: 'var(--color-text-dim)' }}>Liquidity</th>
                  </tr>
                </thead>
                <tbody>
                  {deductions80C.map((d, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--color-border)' }}>
                      <td className="py-3 font-medium" style={{ color: 'var(--color-text)' }}>{d.name}</td>
                      <td className="text-center py-3" style={{ color: 'var(--color-text-muted)' }}>{d.risk}</td>
                      <td className="text-center py-3" style={{ color: 'var(--color-text-muted)' }}>{d.lock}</td>
                      <td className="text-center py-3" style={{ color: 'var(--color-text-muted)' }}>{d.liquidity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>

          <div className="text-center">
            <button onClick={() => { setStep('input'); setResults(null) }} className="btn-secondary px-8 py-3">
              Recalculate
            </button>
          </div>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen px-4 py-8">
      <div className="page-container max-w-2xl mx-auto">
        <button onClick={onBack} className="flex items-center gap-2 mb-8 text-sm cursor-pointer" style={{ color: 'var(--color-text-muted)' }}>
          <ArrowLeft size={16} /> Back to Tools
        </button>

        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
            style={{ background: 'var(--color-text)', color: 'var(--color-surface)' }}
          >
            <Calculator size={28} />
          </div>
          <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>Tax Wizard</h1>
          <p style={{ color: 'var(--color-text-dim)' }}>
            Enter your salary structure — AI finds every deduction you're missing
          </p>
        </div>

        <div className="glass-card-static p-8">
          <div className="space-y-5">
            <h3 className="text-sm font-semibold uppercase tracking-wider" style={{ color: 'var(--color-text-dim)' }}>Monthly Salary Components</h3>

            {[
              { label: 'Basic Salary', key: 'basic', placeholder: '30000' },
              { label: 'HRA', key: 'hra', placeholder: '15000' },
              { label: 'Special Allowance', key: 'special', placeholder: '20000' },
              { label: 'Other Allowance', key: 'other', placeholder: '5000' },
            ].map((field) => (
              <div key={field.key}>
                <label className="input-label">{field.label} (₹/month)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 font-medium" style={{ color: 'var(--color-text-dim)' }}>₹</span>
                  <input type="number" className="input-field pl-9" placeholder={field.placeholder}
                    value={salary[field.key]} onChange={(e) => updateField(field.key, e.target.value)} />
                </div>
              </div>
            ))}

            <div className="divider" />

            <h3 className="text-sm font-semibold uppercase tracking-wider" style={{ color: 'var(--color-text-dim)' }}>Details for HRA & Deductions</h3>

            <div>
              <label className="input-label">Monthly Rent (₹)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-medium" style={{ color: 'var(--color-text-dim)' }}>₹</span>
                <input type="number" className="input-field pl-9" placeholder="15000"
                  value={salary.rent} onChange={(e) => updateField('rent', e.target.value)} />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <input type="checkbox" id="metro" checked={salary.metro}
                onChange={(e) => updateField('metro', e.target.checked)}
                className="w-4 h-4 cursor-pointer" />
              <label htmlFor="metro" className="text-sm cursor-pointer" style={{ color: 'var(--color-text)' }}>
                Living in metro city (Delhi, Mumbai, Chennai, Kolkata)
              </label>
            </div>

            <div className="divider" />

            <h3 className="text-sm font-semibold uppercase tracking-wider" style={{ color: 'var(--color-text-dim)' }}>Existing Investments (Annual)</h3>

            {[
              { label: 'Section 80C investments', key: 'existing80c', placeholder: '100000' },
              { label: 'Section 80D (Health Insurance)', key: 'existing80d', placeholder: '25000' },
              { label: 'NPS contribution (80CCD)', key: 'existingNps', placeholder: '0' },
              { label: 'Home Loan Interest (per year)', key: 'homeLoan', placeholder: '0' },
            ].map((field) => (
              <div key={field.key}>
                <label className="input-label">{field.label}</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 font-medium" style={{ color: 'var(--color-text-dim)' }}>₹</span>
                  <input type="number" className="input-field pl-9" placeholder={field.placeholder}
                    value={salary[field.key]} onChange={(e) => updateField(field.key, e.target.value)} />
                </div>
              </div>
            ))}

            <button onClick={calculateTax} className="btn-primary w-full justify-center mt-4">
              <Calculator size={18} /> Analyze My Taxes
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
