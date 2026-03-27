import { motion } from 'framer-motion'
import {
  TrendingUp, Shield, Target, Zap, ChevronRight, BarChart3, Wallet, PiggyBank,
  Heart, Calculator
} from 'lucide-react'

const tools = [
  {
    id: 'health-score',
    icon: <Shield size={24} />,
    title: 'Money Health Score',
    desc: 'A 5-minute assessment that scores you across 6 financial dimensions: emergency, insurance, investments, debt, tax, and retirement.',
    tag: '5 min',
  },
  {
    id: 'life-event',
    icon: <Zap size={24} />,
    title: 'Life Event Advisor',
    desc: 'AI advisor for bonus, inheritance, marriage, new baby — customized to your tax bracket, portfolio, and goals.',
    tag: 'AI Powered',
  },
  {
    id: 'tax-wizard',
    icon: <Calculator size={24} />,
    title: 'Tax Wizard',
    desc: 'Input salary structure. AI finds every missing deduction, models old vs new regime, suggests tax-saving investments.',
    tag: 'Tax Saver',
  },
  {
    id: 'couples-planner',
    icon: <Heart size={24} />,
    title: "Couple's Money Planner",
    desc: "India's first AI joint planning tool. Optimize HRA, NPS, SIP splits, insurance, and combined net worth across both incomes.",
    tag: 'India First',
  },
  {
    id: 'mf-xray',
    icon: <BarChart3 size={24} />,
    title: 'MF Portfolio X-Ray',
    desc: 'Upload CAMS/KFintech statement. Get XIRR, overlap analysis, expense ratio drag, benchmark comparison, and rebalancing plan.',
    tag: '< 10 sec',
  },
]

const stats = [
  { value: '₹0', label: 'Cost to Start', icon: <Wallet size={18} /> },
  { value: '24/7', label: 'Available', icon: <Zap size={18} /> },
  { value: '100%', label: 'Personalized', icon: <Target size={18} /> },
  { value: 'India', label: 'Focused', icon: <PiggyBank size={18} /> },
]

export default function Landing({ onStart, onNavigate }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen relative overflow-hidden"
    >
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full blur-[150px]"
          style={{ background: 'rgba(255,255,255,0.02)' }} />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full blur-[150px]"
          style={{ background: 'rgba(255,255,255,0.015)' }} />
      </div>

      <section className="relative z-10 page-container hero-section py-12 md:py-16">
        <div className="hero-inner text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-6 md:mb-8"
            style={{
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: 'var(--color-text-muted)',
            }}
          >
            <Zap size={14} />
            AI-Powered Financial Planning for India
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.7 }}
            className="text-4xl md:text-6xl lg:text-7xl font-extrabold leading-[1.1] mb-5 md:mb-6"
            style={{ color: 'var(--color-text)' }}
          >
            Your Personal{' '}
            <span style={{ color: 'var(--color-text-muted)' }}>AI Financial</span>
            <br />
            <span style={{ color: 'var(--color-text-dim)' }}>Mentor</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="text-lg md:text-xl max-w-2xl mx-auto mb-8 md:mb-10 leading-relaxed"
            style={{ color: 'var(--color-text-dim)' }}
          >
            95% of Indians don't have a financial plan. Get personalized investment advice,
            SIP recommendations, and tax optimization strategies — powered by AI, built for India.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.6 }}
            className="flex flex-col sm:flex-row gap-3 md:gap-4 justify-center items-center"
          >
            <button onClick={onStart} className="btn-primary text-lg px-10 py-4">
              <TrendingUp size={22} />
              Start Planning — It's Free
            </button>
            <span className="text-sm" style={{ color: 'var(--color-text-dim)' }}>No signup required</span>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.6 }}
          className="mt-14 md:mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto"
        >
          {stats.map((stat, i) => (
            <div key={i} className="glass-card-static text-center py-5 px-4">
              <div className="flex items-center justify-center gap-2 mb-1" style={{ color: 'var(--color-text-dim)' }}>
                {stat.icon}
                <span className="text-xl font-bold" style={{ color: 'var(--color-text)' }}>{stat.value}</span>
              </div>
              <span className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-dim)' }}>{stat.label}</span>
            </div>
          ))}
        </motion.div>
      </section>

      <section className="relative z-10 page-container py-20">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4" style={{ color: 'var(--color-text)' }}>
            Powerful Financial{' '}
            <span style={{ color: 'var(--color-text-dim)' }}>Tools</span>
          </h2>
          <p style={{ color: 'var(--color-text-dim)' }} className="max-w-xl mx-auto">
            Five AI-powered tools designed for Indian personal finance — from tax optimization to portfolio analysis.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 max-w-5xl mx-auto">
          {tools.map((tool, i) => (
            <motion.div
              key={tool.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              onClick={() => onNavigate(tool.id)}
              className="tool-card group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="tool-icon">{tool.icon}</div>
                <span className="text-xs px-2.5 py-1 rounded-full font-medium"
                  style={{
                    background: 'var(--color-surface-lighter)',
                    color: 'var(--color-text-dim)',
                    border: '1px solid var(--color-border)',
                  }}
                >{tool.tag}</span>
              </div>
              <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text)' }}>{tool.title}</h3>
              <p className="text-sm leading-relaxed mb-4" style={{ color: 'var(--color-text-dim)' }}>{tool.desc}</p>
              <div className="flex items-center gap-1 text-sm font-medium group-hover:gap-2 transition-all"
                style={{ color: 'var(--color-text-muted)' }}
              >
                Launch Tool <ChevronRight size={16} />
              </div>
            </motion.div>
          ))}

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5, duration: 0.5 }}
            onClick={onStart}
            className="tool-card group"
            style={{ border: '2px solid var(--color-text)' }}
          >
            <div className="tool-icon mb-4"><TrendingUp size={24} /></div>
            <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text)' }}>Full Financial Plan</h3>
            <p className="text-sm leading-relaxed mb-4" style={{ color: 'var(--color-text-dim)' }}>
              Complete AI analysis of your finances with SIP recommendations, goal planning, and personalized advice.
            </p>
            <div className="flex items-center gap-1 text-sm font-medium group-hover:gap-2 transition-all"
              style={{ color: 'var(--color-text)' }}
            >
              Get Started <ChevronRight size={16} />
            </div>
          </motion.div>
        </div>
      </section>

      <section className="relative z-10 page-container py-20">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4" style={{ color: 'var(--color-text)' }}>
            Three Steps to{' '}
            <span style={{ color: 'var(--color-text-dim)' }}>Financial Freedom</span>
          </h2>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          {[
            { step: '01', title: 'Enter Your Details', desc: 'Share your income, expenses, savings & financial goals' },
            { step: '02', title: 'AI Analyzes', desc: 'Our AI engine creates a personalized plan using Indian financial instruments' },
            { step: '03', title: 'Take Action', desc: 'Get actionable SIP, insurance & tax saving recommendations' },
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="text-center"
            >
              <div className="text-5xl font-extrabold opacity-20 mb-3" style={{ color: 'var(--color-text)' }}>{item.step}</div>
              <h3 className="text-xl font-semibold mb-2" style={{ color: 'var(--color-text)' }}>{item.title}</h3>
              <p className="text-sm" style={{ color: 'var(--color-text-dim)' }}>{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="relative z-10 page-container py-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="p-10 md:p-16 text-center relative overflow-hidden rounded-2xl"
          style={{ background: 'var(--color-text)', color: 'var(--color-surface)' }}
        >
          <div className="relative z-10">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Transform Your Finances?</h2>
            <p className="mb-8 max-w-lg mx-auto opacity-70">
              Join thousands of Indians taking control of their financial future with AI-powered guidance.
            </p>
            <button onClick={onStart}
              className="font-bold px-10 py-4 rounded-xl text-lg transition-colors shadow-xl cursor-pointer"
              style={{ background: 'var(--color-surface)', color: 'var(--color-text)' }}
            >
              Create My Financial Plan →
            </button>
          </div>
        </motion.div>
      </section>

      <footer className="relative z-10 text-center py-8" style={{ borderTop: '1px solid var(--color-border)' }}>
        <p className="text-sm" style={{ color: 'var(--color-text-dim)' }}>
          © 2026 WealthMentor.ai — AI Financial Mentor for India. Not SEBI registered investment advice.
        </p>
      </footer>
    </motion.div>
  )
}
