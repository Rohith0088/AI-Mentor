import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Loader2, TrendingUp, User, Wallet, Target, AlertCircle } from 'lucide-react'

const steps = [
  { id: 'personal', title: 'Personal Info', icon: <User size={20} /> },
  { id: 'financial', title: 'Finances', icon: <Wallet size={20} /> },
  { id: 'goals', title: 'Your Goal', icon: <Target size={20} /> },
]

export default function InputForm({ onSubmit, onBack, isLoading, error }) {
  const [step, setStep] = useState(0)
  const [formData, setFormData] = useState({
    age: '',
    income: '',
    expenses: '',
    savings: '',
    investments: '',
    goal: { name: '', amount: '', years: '' },
  })

  const updateField = (field, value) => setFormData((prev) => ({ ...prev, [field]: value }))
  const updateGoal = (field, value) => setFormData((prev) => ({ ...prev, goal: { ...prev.goal, [field]: value } }))

  const canGoNext = () => {
    if (step === 0) return formData.age !== ''
    if (step === 1) return formData.income !== '' && formData.expenses !== ''
    if (step === 2) return formData.goal.name !== '' && formData.goal.amount !== '' && formData.goal.years !== ''
    return false
  }

  const handleSubmit = () => {
    const payload = {
      age: parseInt(formData.age),
      income: parseFloat(formData.income),
      expenses: parseFloat(formData.expenses),
      savings: parseFloat(formData.savings) || 0,
      investments: parseFloat(formData.investments) || 0,
      goal: {
        name: formData.goal.name,
        amount: parseFloat(formData.goal.amount),
        years: parseInt(formData.goal.years),
      },
    }
    onSubmit(payload)
  }

  const formatCurrency = (value) => {
    if (!value) return ''
    const num = parseFloat(value)
    if (isNaN(num)) return value
    return new Intl.NumberFormat('en-IN').format(num)
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      transition={{ duration: 0.4 }}
      className="screen-height relative"
    >
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-15%] right-[-10%] w-[500px] h-[500px] rounded-full blur-[150px]"
          style={{ background: 'rgba(255,255,255,0.015)' }}
        />
      </div>

      {/* Header */}
      <div className="relative z-10 flex items-center gap-4 py-5 page-container page-container-tight">
        <button onClick={onBack} className="p-2 rounded-lg cursor-pointer transition-colors"
          style={{ color: 'var(--color-text-muted)' }}>
          <ArrowLeft size={20} />
        </button>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center"
            style={{ background: 'var(--color-text)' }}>
            <TrendingUp size={18} style={{ color: 'var(--color-surface)' }} />
          </div>
          <span className="text-lg font-bold" style={{ color: 'var(--color-text)' }}>
            WealthMentor<span style={{ color: 'var(--color-text-dim)' }}>.ai</span>
          </span>
        </div>
      </div>

      {/* Form Content */}
      <div className="relative z-10 page-container page-container-tight max-w-2xl pt-6 pb-20">
        {/* Step Indicator */}
        <div className="mb-10 overflow-x-auto pb-1">
          <div className="flex items-center justify-center gap-2 min-w-max mx-auto">
          {steps.map((s, i) => (
            <div key={s.id} className="flex items-center gap-2">
              <div
                className="flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium transition-all cursor-pointer"
                style={{
                  background: i === step ? 'var(--color-text)' : i < step ? 'rgba(34,197,94,0.15)' : 'var(--color-surface-lighter)',
                  color: i === step ? 'var(--color-surface)' : i < step ? '#22c55e' : 'var(--color-text-dim)',
                  border: '1px solid var(--color-border)',
                }}
                onClick={() => i < step && setStep(i)}
              >
                {s.icon}
                <span className="hidden sm:inline">{s.title}</span>
              </div>
              {i < steps.length - 1 && (
                <div className="w-8 h-0.5 rounded" style={{ background: i < step ? '#22c55e' : 'var(--color-border)' }} />
              )}
            </div>
          ))}
          </div>
        </div>

        {/* Form Card */}
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="glass-card-static p-8 md:p-10"
        >
          {/* Step 1: Personal */}
          {step === 0 && (
            <div>
              <h2 className="text-2xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>Tell us about yourself</h2>
              <p className="mb-8" style={{ color: 'var(--color-text-dim)' }}>We'll use your age to optimize investment recommendations.</p>
              <div className="space-y-6">
                <div>
                  <label className="input-label">Your Age</label>
                  <input type="number" className="input-field text-lg" placeholder="e.g. 28"
                    value={formData.age} onChange={(e) => updateField('age', e.target.value)} min="18" max="100" />
                  <p className="text-xs mt-2" style={{ color: 'var(--color-text-dim)' }}>Must be between 18 and 100 years</p>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Financial */}
          {step === 1 && (
            <div>
              <h2 className="text-2xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>Your Financial Overview</h2>
              <p className="mb-8" style={{ color: 'var(--color-text-dim)' }}>Enter your monthly income and expenses in Indian Rupees (₹).</p>
              <div className="space-y-5">
                {[
                  { label: 'Monthly Income (₹)', key: 'income', ph: '75000' },
                  { label: 'Monthly Expenses (₹)', key: 'expenses', ph: '45000' },
                  { label: 'Current Savings (₹)', key: 'savings', ph: '200000' },
                  { label: 'Existing Investments (₹)', key: 'investments', ph: '100000', optional: true },
                ].map((field) => (
                  <div key={field.key}>
                    <label className="input-label">
                      {field.label} {field.optional && <span style={{ color: 'var(--color-text-dim)' }}>— optional</span>}
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 font-medium" style={{ color: 'var(--color-text-dim)' }}>₹</span>
                      <input type="number" className="input-field pl-9" placeholder={`e.g. ${field.ph}`}
                        value={formData[field.key]} onChange={(e) => updateField(field.key, e.target.value)} />
                    </div>
                    {field.key === 'income' && formData.income && (
                      <p className="text-xs mt-1" style={{ color: 'var(--color-text-muted)' }}>₹{formatCurrency(formData.income)} / month</p>
                    )}
                    {field.key === 'expenses' && formData.income && formData.expenses && (
                      <p className="text-xs mt-1" style={{ color: parseFloat(formData.income) > parseFloat(formData.expenses) ? '#22c55e' : '#ef4444' }}>
                        Savings: ₹{formatCurrency(parseFloat(formData.income) - parseFloat(formData.expenses))} / month
                      </p>
                    )}
                    {field.key === 'investments' && <p className="text-xs mt-1" style={{ color: 'var(--color-text-dim)' }}>Include MFs, stocks, EPF, FDs, etc.</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Goal */}
          {step === 2 && (
            <div>
              <h2 className="text-2xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>Your Financial Goal</h2>
              <p className="mb-8" style={{ color: 'var(--color-text-dim)' }}>What are you saving for? We'll create a plan to achieve it.</p>
              <div className="space-y-5">
                <div>
                  <label className="input-label">Goal Name</label>
                  <input type="text" className="input-field" placeholder="e.g. Buy a House, Retirement, Child Education"
                    value={formData.goal.name} onChange={(e) => updateGoal('name', e.target.value)} />
                </div>
                <div>
                  <label className="input-label">Target Amount (₹)</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 font-medium" style={{ color: 'var(--color-text-dim)' }}>₹</span>
                    <input type="number" className="input-field pl-9" placeholder="e.g. 5000000"
                      value={formData.goal.amount} onChange={(e) => updateGoal('amount', e.target.value)} />
                  </div>
                  {formData.goal.amount && (
                    <p className="text-xs mt-1" style={{ color: 'var(--color-text-muted)' }}>₹{formatCurrency(formData.goal.amount)}</p>
                  )}
                </div>
                <div>
                  <label className="input-label">Time Duration (Years)</label>
                  <input type="number" className="input-field" placeholder="e.g. 10"
                    value={formData.goal.years} onChange={(e) => updateGoal('years', e.target.value)} min="1" max="50" />
                </div>

                {/* Quick Goal Presets */}
                <div>
                  <p className="text-xs mb-3" style={{ color: 'var(--color-text-dim)' }}>Quick presets:</p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { name: 'Emergency Fund', amount: formData.expenses ? parseFloat(formData.expenses) * 6 : 300000, years: 1 },
                      { name: 'Buy a Car', amount: 800000, years: 3 },
                      { name: 'Home Down Payment', amount: 2000000, years: 5 },
                      { name: 'Child Education', amount: 5000000, years: 15 },
                      { name: 'Retirement (FIRE)', amount: 30000000, years: 20 },
                    ].map((preset) => (
                      <button key={preset.name}
                        onClick={() => {
                          updateGoal('name', preset.name)
                          updateGoal('amount', preset.amount.toString())
                          updateGoal('years', preset.years.toString())
                        }}
                        className="text-xs px-3 py-1.5 rounded-full transition-all cursor-pointer"
                        style={{
                          background: 'var(--color-surface-lighter)',
                          color: 'var(--color-text-dim)',
                          border: '1px solid var(--color-border)',
                        }}
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
              className="mt-6 flex items-start gap-3 p-4 rounded-xl"
              style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}
            >
              <AlertCircle size={20} style={{ color: '#ef4444' }} className="shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium" style={{ color: '#fca5a5' }}>Error generating plan</p>
                <p className="text-xs mt-1" style={{ color: '#ef4444' }}>{error}</p>
              </div>
            </motion.div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-10">
            <button
              onClick={() => step > 0 ? setStep(step - 1) : onBack()}
              className="flex items-center gap-2 text-sm cursor-pointer transition-colors"
              style={{ color: 'var(--color-text-muted)' }}
            >
              <ArrowLeft size={16} />
              {step > 0 ? 'Previous' : 'Home'}
            </button>

            {step < 2 ? (
              <button onClick={() => setStep(step + 1)} disabled={!canGoNext()}
                className="btn-primary" style={{ opacity: canGoNext() ? 1 : 0.4, cursor: canGoNext() ? 'pointer' : 'not-allowed' }}
              >
                Next <ArrowRight size={16} />
              </button>
            ) : (
              <button onClick={handleSubmit} disabled={!canGoNext() || isLoading}
                className="btn-primary" style={{ opacity: canGoNext() && !isLoading ? 1 : 0.4, cursor: canGoNext() && !isLoading ? 'pointer' : 'not-allowed' }}
              >
                {isLoading ? (
                  <><Loader2 size={18} className="animate-spin" /> Generating Plan...</>
                ) : (
                  <>Generate My Plan <TrendingUp size={18} /></>
                )}
              </button>
            )}
          </div>
        </motion.div>

        {/* Summary Preview */}
        {(formData.income || formData.expenses) && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6 glass-card-static px-6 py-4">
            <div className="flex items-center gap-6 text-sm flex-wrap">
              {formData.income && (
                <div>
                  <span style={{ color: 'var(--color-text-dim)' }}>Income: </span>
                  <span className="font-medium" style={{ color: '#22c55e' }}>₹{formatCurrency(formData.income)}</span>
                </div>
              )}
              {formData.expenses && (
                <div>
                  <span style={{ color: 'var(--color-text-dim)' }}>Expenses: </span>
                  <span className="font-medium" style={{ color: '#ef4444' }}>₹{formatCurrency(formData.expenses)}</span>
                </div>
              )}
              {formData.income && formData.expenses && (
                <div>
                  <span style={{ color: 'var(--color-text-dim)' }}>Savings: </span>
                  <span className="font-medium" style={{ color: 'var(--color-text)' }}>₹{formatCurrency(parseFloat(formData.income) - parseFloat(formData.expenses))}</span>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}
