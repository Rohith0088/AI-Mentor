import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, Gift, Heart, Baby, Briefcase, DollarSign, ChevronRight, Sparkles, Loader2 } from 'lucide-react'

const lifeEvents = [
  { id: 'bonus', icon: <DollarSign size={24} />, title: 'Received a Bonus', desc: 'Optimize your bonus for tax savings and investments' },
  { id: 'inheritance', icon: <Gift size={24} />, title: 'Inheritance / Windfall', desc: 'Smart allocation of a large sum of money' },
  { id: 'marriage', icon: <Heart size={24} />, title: 'Getting Married', desc: 'Financial planning for your new life together' },
  { id: 'baby', icon: <Baby size={24} />, title: 'New Baby', desc: 'Plan for your child\'s future from day one' },
  { id: 'job_change', icon: <Briefcase size={24} />, title: 'Job Change', desc: 'Handle salary bump, PF transfer, tax implications' },
]

const eventQuestions = {
  bonus: [
    { q: 'What is your bonus amount?', type: 'currency', key: 'amount' },
    { q: 'Your current monthly salary?', type: 'currency', key: 'salary' },
    { q: 'Your tax bracket?', type: 'select', key: 'tax_bracket', options: ['₹0-5L (No tax)', '₹5-10L (20%)', '₹10-15L (30%)', '₹15L+ (30% + surcharge)'] },
    { q: 'Your risk profile?', type: 'select', key: 'risk', options: ['Conservative', 'Moderate', 'Aggressive'] },
  ],
  inheritance: [
    { q: 'Amount received?', type: 'currency', key: 'amount' },
    { q: 'Do you have existing loans?', type: 'select', key: 'loans', options: ['No loans', 'Home loan', 'Car/Personal loan', 'Multiple loans'] },
    { q: 'Your risk profile?', type: 'select', key: 'risk', options: ['Conservative', 'Moderate', 'Aggressive'] },
  ],
  marriage: [
    { q: 'Combined monthly household income post-marriage?', type: 'currency', key: 'income' },
    { q: 'Estimated wedding expenses?', type: 'currency', key: 'wedding_cost' },
    { q: 'Will both partners continue working?', type: 'select', key: 'dual_income', options: ['Yes, both working', 'One partner may stop', 'Unsure'] },
  ],
  baby: [
    { q: 'Monthly household income?', type: 'currency', key: 'income' },
    { q: 'Existing monthly SIP/investments?', type: 'currency', key: 'existing_sip' },
    { q: 'Do you have health insurance covering maternity?', type: 'select', key: 'health_ins', options: ['No', 'Yes, basic', 'Yes, comprehensive'] },
  ],
  job_change: [
    { q: 'New monthly salary (CTC)?', type: 'currency', key: 'new_salary' },
    { q: 'Previous monthly salary?', type: 'currency', key: 'old_salary' },
    { q: 'Notice period buy-out?', type: 'select', key: 'notice', options: ['No buy-out', 'Yes, 1 month', 'Yes, 2-3 months'] },
  ],
}

const generateAdvice = (eventId, data) => {
  const advice = {
    bonus: [
      { title: 'Tax Planning First', detail: `With a bonus of ₹${(data.amount || 0).toLocaleString('en-IN')}, consider investing ₹1.5L in 80C instruments (ELSS, PPF) before it gets taxed at your slab rate.` },
      { title: 'Emergency Fund Top-Up', detail: 'Allocate 20% to your emergency fund if it\'s below 6 months of expenses.' },
      { title: 'Goal-Based Investment', detail: data.risk === 'Aggressive' ? 'Put 50% into equity mutual funds via STP for long-term wealth.' : 'Consider a mix of debt funds (60%) and equity (40%) for balanced growth.' },
      { title: 'Debt Repayment', detail: 'If you have high-interest debt (credit cards, personal loans), prioritize clearing those first — guaranteed 15-36% return.' },
      { title: 'NPS Contribution', detail: 'Additional ₹50,000 in NPS under 80CCD(1B) gives extra tax deduction beyond 80C limits.' },
    ],
    inheritance: [
      { title: 'Park in Liquid Fund First', detail: 'Don\'t rush. Park the entire amount in a liquid mutual fund while you plan (earns ~6-7% p.a.).' },
      { title: 'Clear High-Interest Debt', detail: data.loans !== 'No loans' ? 'Priority: Use part to clear all high-interest loans immediately.' : 'No loans to clear — great position for investing!' },
      { title: 'Systematic Transfer Plan (STP)', detail: `Set up an STP of ₹${Math.round((data.amount || 100000) / 12).toLocaleString('en-IN')}/month from liquid fund to equity over 12 months to avoid timing risk.` },
      { title: 'Real Estate vs Mutual Funds', detail: 'For amounts over ₹50L, consider 60% financial assets, 40% real estate for diversification.' },
    ],
    marriage: [
      { title: 'Joint Financial Planning', detail: `With combined income of ₹${(data.income || 0).toLocaleString('en-IN')}/month, optimize HRA claims across both incomes.` },
      { title: 'Insurance Restructuring', detail: 'Both partners need individual term insurance (10-15x annual income each) and combined health insurance.' },
      { title: 'Wedding Budget Control', detail: `Set strict budget: ₹${(data.wedding_cost || 0).toLocaleString('en-IN')}. Avoid dipping into investments for wedding expenses.` },
      { title: 'Joint vs Separate Accounts', detail: 'Keep individual salary accounts + create a joint account for shared expenses (rent, groceries, EMIs).' },
    ],
    baby: [
      { title: 'Child Education Fund', detail: 'Start a ₹5,000/month SIP in an equity fund TODAY. In 18 years at 12% returns, it becomes ₹37L+.' },
      { title: 'Health Insurance Upgrade', detail: data.health_ins === 'No' ? '🚨 URGENT: Get a comprehensive family floater (₹10L+) covering maternity before delivery.' : 'Ensure your policy covers newborn from day one.' },
      { title: 'Life Insurance', detail: 'Both parents need term insurance: 15x annual income. Premium is lowest when young — lock in now.' },
      { title: 'Increase Emergency Fund', detail: 'With a baby, increase emergency reserve to 9 months of expenses instead of the standard 6.' },
    ],
    job_change: [
      { title: 'EPF Transfer', detail: `Transfer your PF from old employer immediately. Don't withdraw — the compounding loss of even ₹5L PF over 20 years is ₹50L+.` },
      { title: 'Salary Increment Investment', detail: `Your increment: ₹${((data.new_salary || 0) - (data.old_salary || 0)).toLocaleString('en-IN')}/month. Invest 50% of the increment via new SIPs.` },
      { title: 'Tax Restructuring', detail: 'Renegotiate salary structure: maximize HRA, LTA, NPS employer contribution for tax efficiency.' },
      { title: 'Notice Period Insurance', detail: 'Ensure you have health insurance coverage during transition period between companies.' },
    ],
  }

  return advice[eventId] || []
}

export default function LifeEventAdvisor({ onBack }) {
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [currentQ, setCurrentQ] = useState(0)
  const [answers, setAnswers] = useState({})
  const [showResult, setShowResult] = useState(false)
  const [advice, setAdvice] = useState([])

  const handleSelectEvent = (event) => {
    setSelectedEvent(event)
    setCurrentQ(0)
    setAnswers({})
    setShowResult(false)
  }

  const questions = selectedEvent ? eventQuestions[selectedEvent.id] : []
  const question = questions[currentQ]

  const handleAnswer = (value) => {
    const newAnswers = { ...answers, [question.key]: value }
    setAnswers(newAnswers)

    if (currentQ < questions.length - 1) {
      setCurrentQ(currentQ + 1)
    } else {
      const result = generateAdvice(selectedEvent.id, newAnswers)
      setAdvice(result)
      setShowResult(true)
    }
  }

  if (showResult) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen px-4 py-8">
        <div className="page-container max-w-3xl mx-auto">
          <button onClick={onBack} className="flex items-center gap-2 mb-8 text-sm cursor-pointer" style={{ color: 'var(--color-text-muted)' }}>
            <ArrowLeft size={16} /> Back to Tools
          </button>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
              style={{ background: 'var(--color-text)', color: 'var(--color-surface)' }}
            >
              {selectedEvent.icon}
            </div>
            <h2 className="text-2xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>
              Your {selectedEvent.title} Plan
            </h2>
            <p className="text-sm" style={{ color: 'var(--color-text-dim)' }}>
              AI-personalized recommendations based on your inputs
            </p>
          </motion.div>

          <div className="space-y-4">
            {advice.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + i * 0.1 }}
                className="glass-card-static p-6"
              >
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                    style={{ background: 'var(--color-text)', color: 'var(--color-surface)' }}
                  >
                    <span className="text-xs font-bold">{i + 1}</span>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1" style={{ color: 'var(--color-text)' }}>{item.title}</h4>
                    <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>{item.detail}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="flex gap-4 justify-center mt-8">
            <button onClick={() => { setSelectedEvent(null); setShowResult(false) }} className="btn-secondary px-6 py-3">
              Try Another Event
            </button>
            <button onClick={onBack} className="btn-primary px-6 py-3">
              Back to Tools
            </button>
          </div>
        </div>
      </motion.div>
    )
  }

  if (selectedEvent && !showResult) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
        <div className="w-full max-w-lg">
          <button onClick={() => setSelectedEvent(null)} className="flex items-center gap-2 mb-8 text-sm cursor-pointer" style={{ color: 'var(--color-text-muted)' }}>
            <ArrowLeft size={16} /> Back to Events
          </button>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentQ}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.3 }}
              className="glass-card-static p-8"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ background: 'var(--color-text)', color: 'var(--color-surface)' }}
                >
                  {selectedEvent.icon}
                </div>
                <div>
                  <h3 className="font-bold" style={{ color: 'var(--color-text)' }}>{selectedEvent.title}</h3>
                  <p className="text-xs" style={{ color: 'var(--color-text-dim)' }}>Question {currentQ + 1} of {questions.length}</p>
                </div>
              </div>

              <p className="text-base font-medium mb-6" style={{ color: 'var(--color-text)' }}>{question.q}</p>

              {question.type === 'currency' && (
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 font-medium" style={{ color: 'var(--color-text-dim)' }}>₹</span>
                  <input
                    type="number"
                    className="input-field pl-9 text-lg"
                    placeholder="Enter amount"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && e.target.value) handleAnswer(parseFloat(e.target.value))
                    }}
                  />
                  <p className="text-xs mt-2" style={{ color: 'var(--color-text-dim)' }}>Press Enter to continue</p>
                </div>
              )}

              {question.type === 'select' && (
                <div className="space-y-3">
                  {question.options.map((opt, i) => (
                    <motion.button
                      key={i}
                      whileHover={{ scale: 1.01, x: 4 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleAnswer(opt)}
                      className="w-full text-left px-5 py-4 rounded-xl flex items-center justify-between group cursor-pointer"
                      style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
                    >
                      <span className="text-sm">{opt}</span>
                      <ChevronRight size={16} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    </motion.button>
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    )
  }

  // Event selection screen
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen px-4 py-8">
      <div className="page-container max-w-3xl mx-auto">
        <button onClick={onBack} className="flex items-center gap-2 mb-8 text-sm cursor-pointer" style={{ color: 'var(--color-text-muted)' }}>
          <ArrowLeft size={16} /> Back to Tools
        </button>

        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold mb-3" style={{ color: 'var(--color-text)' }}>Life Event Financial Advisor</h1>
          <p style={{ color: 'var(--color-text-dim)' }}>Select the life event you're experiencing for personalized financial guidance</p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {lifeEvents.map((event, i) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              onClick={() => handleSelectEvent(event)}
              className="tool-card flex items-start gap-4"
            >
              <div className="tool-icon shrink-0">{event.icon}</div>
              <div>
                <h3 className="font-semibold mb-1" style={{ color: 'var(--color-text)' }}>{event.title}</h3>
                <p className="text-sm" style={{ color: 'var(--color-text-dim)' }}>{event.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}
