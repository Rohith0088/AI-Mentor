import { motion } from 'framer-motion'
import { Wallet, TrendingUp, Shield, PiggyBank, Target, ArrowUpRight } from 'lucide-react'

const formatINR = (num) => {
  if (num === undefined || num === null) return '₹0'
  return '₹' + new Intl.NumberFormat('en-IN').format(Math.round(num))
}

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.3 + i * 0.1, duration: 0.5 },
  }),
}

export default function PlanCards({ plan }) {
  const cards = [
    {
      icon: <Wallet size={22} />,
      title: 'Monthly Savings',
      value: formatINR(plan.monthly_savings),
      sub: `${plan.monthly_plan?.savings_rate?.toFixed(1)}% savings rate`,
    },
    {
      icon: <TrendingUp size={22} />,
      title: 'SIP Recommendation',
      value: formatINR(plan.sip),
      sub: plan.goal_plan?.suggested_type || 'Equity Mutual Funds via SIP',
    },
    {
      icon: <Shield size={22} />,
      title: 'Emergency Fund',
      value: formatINR(plan.emergency_fund),
      sub: plan.emergency_fund_gap > 0
        ? `Gap: ${formatINR(plan.emergency_fund_gap)}`
        : '✓ Fully funded',
    },
    {
      icon: <Target size={22} />,
      title: plan.goal_plan?.name || 'Goal',
      value: formatINR(plan.goal_plan?.monthly_investment),
      sub: `${formatINR(plan.goal_plan?.target_amount)} in ${plan.goal_plan?.years} yrs`,
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, i) => (
        <motion.div
          key={i}
          custom={i}
          initial="hidden"
          animate="visible"
          variants={cardVariants}
          className="glass-card p-5 group"
        >
          <div className="flex items-start justify-between mb-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'var(--color-surface-lighter)', color: 'var(--color-text)' }}
            >
              {card.icon}
            </div>
            <ArrowUpRight size={16} className="group-hover:opacity-100 opacity-40 transition-opacity" style={{ color: 'var(--color-text-dim)' }} />
          </div>
          <h3 className="text-sm font-medium mb-1" style={{ color: 'var(--color-text-muted)' }}>{card.title}</h3>
          <p className="text-2xl font-bold mb-1" style={{ color: 'var(--color-text)' }}>{card.value}</p>
          <p className="text-xs" style={{ color: 'var(--color-text-dim)' }}>{card.sub}</p>
        </motion.div>
      ))}
    </div>
  )
}

export function MonthlyBreakdown({ plan }) {
  const items = [
    { label: 'Total Income', value: plan.monthly_plan?.total_income, color: '#22c55e' },
    { label: 'Total Expenses', value: plan.monthly_plan?.total_expenses, color: '#ef4444' },
    { label: 'SIP Investment', value: plan.monthly_plan?.sip_amount, color: 'var(--color-text)' },
    { label: 'Emergency Fund', value: plan.monthly_plan?.emergency_fund_contribution, color: 'var(--color-text-muted)' },
    { label: 'Discretionary', value: plan.monthly_plan?.discretionary, color: 'var(--color-text-dim)' },
  ]

  return (
    <div className="glass-card-static p-6">
      <div className="flex items-center gap-2 mb-5">
        <PiggyBank size={18} style={{ color: 'var(--color-text)' }} />
        <h3 className="text-base font-semibold" style={{ color: 'var(--color-text)' }}>Monthly Allocation</h3>
      </div>
      <div className="space-y-3">
        {items.map((item, i) => (
          <div key={i} className="flex items-center justify-between">
            <span className="text-sm" style={{ color: 'var(--color-text-dim)' }}>{item.label}</span>
            <span className="text-sm font-semibold" style={{ color: item.color }}>{formatINR(item.value)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function RiskCards({ plan }) {
  const risk = plan.risk_protection
  if (!risk) return null

  return (
    <div className="glass-card-static p-6">
      <div className="flex items-center gap-2 mb-5">
        <Shield size={18} style={{ color: 'var(--color-text)' }} />
        <h3 className="text-base font-semibold" style={{ color: 'var(--color-text)' }}>Risk & Protection</h3>
      </div>
      <div className="space-y-3">
        <div className="flex justify-between">
          <span className="text-sm" style={{ color: 'var(--color-text-dim)' }}>Life Insurance Cover</span>
          <span className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>{formatINR(risk.life_insurance_cover)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-sm" style={{ color: 'var(--color-text-dim)' }}>Health Insurance Cover</span>
          <span className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>{formatINR(risk.health_insurance_cover)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-sm" style={{ color: 'var(--color-text-dim)' }}>Emergency Fund Target</span>
          <span className="text-sm font-semibold" style={{ color: '#22c55e' }}>{formatINR(risk.emergency_fund_target)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-sm" style={{ color: 'var(--color-text-dim)' }}>Emergency Fund Gap</span>
          <span className="text-sm font-semibold" style={{ color: risk.emergency_fund_gap > 0 ? '#ef4444' : '#22c55e' }}>
            {risk.emergency_fund_gap > 0 ? formatINR(risk.emergency_fund_gap) : '✓ Covered'}
          </span>
        </div>
      </div>
    </div>
  )
}

export function TaxCard({ plan }) {
  const tax = plan.tax_optimization
  if (!tax) return null

  return (
    <div className="glass-card-static p-6">
      <div className="flex items-center gap-2 mb-5">
        <PiggyBank size={18} style={{ color: 'var(--color-text)' }} />
        <h3 className="text-base font-semibold" style={{ color: 'var(--color-text)' }}>Tax Optimization</h3>
      </div>
      <div className="space-y-4">
        {[
          { label: 'Section 80C', value: tax.section_80c },
          { label: 'Section 80D', value: tax.section_80d },
          { label: 'NPS Benefit', value: tax.nps_benefit },
          { label: 'HRA Benefit', value: tax.hra_benefit },
        ].map((item, i) => (
          <div key={i}>
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--color-text-muted)' }}>{item.label}</span>
            <p className="text-sm mt-1 leading-relaxed" style={{ color: 'var(--color-text-dim)' }}>{item.value}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
