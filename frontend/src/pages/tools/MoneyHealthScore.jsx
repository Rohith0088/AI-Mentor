import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, ArrowRight, Shield, Heart, TrendingUp, CreditCard, Receipt, Clock, CheckCircle2, AlertTriangle, ChevronRight } from 'lucide-react'

const dimensions = [
  { id: 'emergency', icon: <Shield size={22} />, title: 'Emergency Preparedness', desc: 'How prepared are you for unexpected expenses?' },
  { id: 'insurance', icon: <Heart size={22} />, title: 'Insurance Coverage', desc: 'Are you and your family adequately insured?' },
  { id: 'investment', icon: <TrendingUp size={22} />, title: 'Investment Diversification', desc: 'Is your money working smartly across asset classes?' },
  { id: 'debt', icon: <CreditCard size={22} />, title: 'Debt Health', desc: 'Is your debt manageable and structured well?' },
  { id: 'tax', icon: <Receipt size={22} />, title: 'Tax Efficiency', desc: 'Are you maximizing all available tax benefits?' },
  { id: 'retirement', icon: <Clock size={22} />, title: 'Retirement Readiness', desc: 'Are you on track for a comfortable retirement?' },
]

const questionSets = {
  emergency: [
    { q: 'Do you have an emergency fund?', options: ['No fund at all', 'Less than 3 months expenses', '3-6 months expenses', 'More than 6 months expenses'] },
    { q: 'How quickly can you access ₹1 lakh if needed?', options: ['Would need to borrow', 'A few days', 'Within 24 hours', 'Instantly (liquid funds/savings)'] },
  ],
  insurance: [
    { q: 'Do you have term life insurance?', options: ['No', 'Yes, less than 10x income', 'Yes, 10-15x income', 'Yes, 15x+ income'] },
    { q: 'Do you have health insurance?', options: ['No', 'Basic employer cover only', '₹5-10L personal cover', '₹10L+ family floater'] },
  ],
  investment: [
    { q: 'How many asset classes do you invest in?', options: ['None / Only FD', 'FD + one other', '2-3 types (equity, debt, gold)', '4+ diversified assets'] },
    { q: 'Do you invest via SIPs?', options: ['No investments', 'Irregular / lump sum', 'Monthly SIPs < ₹10K', 'Monthly SIPs ≥ ₹10K'] },
  ],
  debt: [
    { q: 'What is your total EMI to income ratio?', options: ['More than 50%', '30-50%', '10-30%', 'Less than 10% or no debt'] },
    { q: 'Do you have high-interest debt (credit card, personal loan)?', options: ['Yes, significant amount', 'Yes, but manageable', 'Very small amount', 'No high-interest debt'] },
  ],
  tax: [
    { q: 'Do you utilize Section 80C fully (₹1.5L)?', options: ['Not at all', 'Partially', 'Almost fully', 'Fully utilized + 80D, NPS'] },
    { q: 'Have you compared old vs new tax regime for your numbers?', options: ['No idea about regimes', 'Heard of it, haven\'t compared', 'Compared once', 'Optimize annually'] },
  ],
  retirement: [
    { q: 'At what age do you plan to retire?', options: ['No plan yet', '60+', '50-60', 'Before 50 (FIRE)'] },
    { q: 'What % of income goes toward retirement savings?', options: ['0% — nothing', '1-10%', '10-20%', '20%+'] },
  ],
}

export default function MoneyHealthScore({ onBack }) {
  const [currentDim, setCurrentDim] = useState(0)
  const [currentQ, setCurrentQ] = useState(0)
  const [answers, setAnswers] = useState({})
  const [showResult, setShowResult] = useState(false)
  const [scores, setScores] = useState(null)

  const dim = dimensions[currentDim]
  const questions = questionSets[dim.id]
  const question = questions[currentQ]

  const handleAnswer = (optionIndex) => {
    const key = `${dim.id}_${currentQ}`
    const newAnswers = { ...answers, [key]: optionIndex }
    setAnswers(newAnswers)

    // Move to next question or next dimension
    if (currentQ < questions.length - 1) {
      setCurrentQ(currentQ + 1)
    } else if (currentDim < dimensions.length - 1) {
      setCurrentDim(currentDim + 1)
      setCurrentQ(0)
    } else {
      // Calculate scores
      calculateScores(newAnswers)
    }
  }

  const calculateScores = (allAnswers) => {
    const dimScores = {}
    let total = 0

    dimensions.forEach((d) => {
      const qs = questionSets[d.id]
      let dimTotal = 0
      qs.forEach((_, qi) => {
        const key = `${d.id}_${qi}`
        const val = allAnswers[key] ?? 0
        dimTotal += (val / 3) * 100 // Each option: 0, 33, 66, 100
      })
      dimScores[d.id] = Math.round(dimTotal / qs.length)
      total += dimScores[d.id]
    })

    const overall = Math.round(total / dimensions.length)
    setScores({ dimensions: dimScores, overall })
    setShowResult(true)
  }

  const totalQuestions = dimensions.reduce((sum, d) => sum + questionSets[d.id].length, 0)
  const answeredCount = Object.keys(answers).length
  const progress = (answeredCount / totalQuestions) * 100

  const getScoreLabel = (score) => {
    if (score >= 80) return { label: 'Excellent', color: '#22c55e' }
    if (score >= 60) return { label: 'Good', color: '#a3a3a3' }
    if (score >= 40) return { label: 'Fair', color: '#f59e0b' }
    return { label: 'Needs Attention', color: '#ef4444' }
  }

  if (showResult && scores) {
    const overall = getScoreLabel(scores.overall)
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-screen px-4 py-8"
      >
        <div className="page-container max-w-3xl mx-auto">
          <button onClick={onBack} className="flex items-center gap-2 mb-8 text-sm cursor-pointer" style={{ color: 'var(--color-text-muted)' }}>
            <ArrowLeft size={16} /> Back to Tools
          </button>

          {/* Overall Score */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-center mb-10"
          >
            <div className="inline-flex items-center justify-center w-40 h-40 rounded-full mb-4"
              style={{ border: `4px solid ${overall.color}`, background: `${overall.color}10` }}
            >
              <div>
                <div className="text-5xl font-extrabold" style={{ color: 'var(--color-text)' }}>{scores.overall}</div>
                <div className="text-xs mt-1" style={{ color: 'var(--color-text-dim)' }}>/100</div>
              </div>
            </div>
            <h2 className="text-2xl font-bold mb-1" style={{ color: 'var(--color-text)' }}>Your Money Health Score</h2>
            <p className="text-base font-semibold" style={{ color: overall.color }}>{overall.label}</p>
          </motion.div>

          {/* Dimension Breakdown */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {dimensions.map((d, i) => {
              const score = scores.dimensions[d.id]
              const info = getScoreLabel(score)
              return (
                <motion.div
                  key={d.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.1 }}
                  className="glass-card-static p-5"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{ background: 'var(--color-surface-lighter)', color: 'var(--color-text)' }}
                      >
                        {d.icon}
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>{d.title}</h4>
                        <span className="text-xs" style={{ color: info.color }}>{info.label}</span>
                      </div>
                    </div>
                    <span className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>{score}</span>
                  </div>
                  <div className="w-full h-2 rounded-full" style={{ background: 'var(--color-surface-lighter)' }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${score}%` }}
                      transition={{ delay: 0.5 + i * 0.1, duration: 0.8, ease: 'easeOut' }}
                      className="h-full rounded-full"
                      style={{ background: info.color }}
                    />
                  </div>
                </motion.div>
              )
            })}
          </div>

          {/* Retake */}
          <div className="text-center mt-8">
            <button
              onClick={() => { setShowResult(false); setAnswers({}); setCurrentDim(0); setCurrentQ(0); setScores(null) }}
              className="btn-secondary px-8 py-3"
            >
              Retake Assessment
            </button>
          </div>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen flex flex-col items-center justify-center px-4 py-8"
    >
      <div className="w-full max-w-lg">
        <button onClick={onBack} className="flex items-center gap-2 mb-8 text-sm cursor-pointer" style={{ color: 'var(--color-text-muted)' }}>
          <ArrowLeft size={16} /> Back to Tools
        </button>

        {/* Progress */}
        <div className="mb-6">
          <div className="flex items-center justify-between text-xs mb-2" style={{ color: 'var(--color-text-dim)' }}>
            <span>{dim.title}</span>
            <span>{answeredCount}/{totalQuestions} answered</span>
          </div>
          <div className="w-full h-1.5 rounded-full" style={{ background: 'var(--color-surface-lighter)' }}>
            <motion.div
              className="h-full rounded-full"
              style={{ background: 'var(--color-text)', width: `${progress}%` }}
              layoutId="progress"
            />
          </div>
        </div>

        {/* Dimension pills */}
        <div className="flex gap-2 flex-wrap mb-6">
          {dimensions.map((d, i) => (
            <div key={d.id} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium"
              style={{
                background: i === currentDim ? 'var(--color-text)' : 'var(--color-surface-lighter)',
                color: i === currentDim ? 'var(--color-surface)' : i < currentDim ? '#22c55e' : 'var(--color-text-dim)',
                border: '1px solid var(--color-border)',
              }}
            >
              {i < currentDim ? <CheckCircle2 size={12} /> : null}
              <span className="hidden sm:inline">{d.title.split(' ')[0]}</span>
              <span className="sm:hidden">{i + 1}</span>
            </div>
          ))}
        </div>

        {/* Question Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${currentDim}-${currentQ}`}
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
                {dim.icon}
              </div>
              <div>
                <h3 className="font-bold text-lg" style={{ color: 'var(--color-text)' }}>{dim.title}</h3>
                <p className="text-xs" style={{ color: 'var(--color-text-dim)' }}>Question {currentQ + 1} of {questions.length}</p>
              </div>
            </div>

            <p className="text-base font-medium mb-6" style={{ color: 'var(--color-text)' }}>{question.q}</p>

            <div className="space-y-3">
              {question.options.map((opt, i) => (
                <motion.button
                  key={i}
                  whileHover={{ scale: 1.01, x: 4 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleAnswer(i)}
                  className="w-full text-left px-5 py-4 rounded-xl transition-all cursor-pointer flex items-center justify-between group"
                  style={{
                    background: 'var(--color-surface)',
                    border: '1px solid var(--color-border)',
                    color: 'var(--color-text)',
                  }}
                >
                  <span className="text-sm">{opt}</span>
                  <ChevronRight size={16} className="opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: 'var(--color-text-dim)' }} />
                </motion.button>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
