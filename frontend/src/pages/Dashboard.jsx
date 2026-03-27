import { motion } from 'framer-motion'
import { ArrowLeft, TrendingUp, Home, Download } from 'lucide-react'
import HealthScore from '../components/HealthScore'
import PlanCards, { MonthlyBreakdown, RiskCards, TaxCard } from '../components/PlanCards'
import { SavingsChart, ProjectionChart } from '../components/Charts'
import AISuggestions from '../components/AISuggestions'
import ShimmerButton from '../components/ShimmerButton'

export default function Dashboard({ plan, userInput, onChat, onBack, onHome }) {
  const escapeCsv = (value) => {
    const str = value === null || value === undefined ? '' : String(value)
    return `"${str.replace(/"/g, '""')}"`
  }

  const handleDownloadCsv = () => {
    const rows = [['Section', 'Metric', 'Value']]

    const pushRow = (section, metric, value) => {
      rows.push([section, metric, value])
    }

    if (userInput) {
      pushRow('User Input', 'Age', userInput.age)
      pushRow('User Input', 'Monthly Income', userInput.income)
      pushRow('User Input', 'Monthly Expenses', userInput.expenses)
      pushRow('User Input', 'Current Savings', userInput.savings)
      pushRow('User Input', 'Existing Investments', userInput.investments)
      pushRow('User Goal', 'Goal Name', userInput.goal?.name)
      pushRow('User Goal', 'Goal Amount', userInput.goal?.amount)
      pushRow('User Goal', 'Goal Years', userInput.goal?.years)
    }

    pushRow('Summary', 'Health Score', plan.health_score)
    pushRow('Summary', 'Health Summary', plan.health_summary)
    pushRow('Summary', 'Monthly Savings', plan.monthly_savings)
    pushRow('Summary', 'SIP', plan.sip)
    pushRow('Summary', 'Emergency Fund', plan.emergency_fund)
    pushRow('Summary', 'Emergency Fund Gap', plan.emergency_fund_gap)

    if (plan.monthly_plan) {
      pushRow('Monthly Plan', 'Total Income', plan.monthly_plan.total_income)
      pushRow('Monthly Plan', 'Total Expenses', plan.monthly_plan.total_expenses)
      pushRow('Monthly Plan', 'Savings', plan.monthly_plan.savings)
      pushRow('Monthly Plan', 'Savings Rate', plan.monthly_plan.savings_rate)
      pushRow('Monthly Plan', 'SIP Amount', plan.monthly_plan.sip_amount)
      pushRow('Monthly Plan', 'Emergency Fund Contribution', plan.monthly_plan.emergency_fund_contribution)
      pushRow('Monthly Plan', 'Discretionary', plan.monthly_plan.discretionary)
    }

    if (plan.goal_plan) {
      pushRow('Goal Plan', 'Name', plan.goal_plan.name)
      pushRow('Goal Plan', 'Target Amount', plan.goal_plan.target_amount)
      pushRow('Goal Plan', 'Monthly Investment', plan.goal_plan.monthly_investment)
      pushRow('Goal Plan', 'Suggested Type', plan.goal_plan.suggested_type)
      pushRow('Goal Plan', 'Years', plan.goal_plan.years)
      pushRow('Goal Plan', 'Projected Value', plan.goal_plan.projected_value)
    }

    if (plan.risk_protection) {
      pushRow('Risk Protection', 'Life Insurance Cover', plan.risk_protection.life_insurance_cover)
      pushRow('Risk Protection', 'Health Insurance Cover', plan.risk_protection.health_insurance_cover)
      pushRow('Risk Protection', 'Emergency Fund Target', plan.risk_protection.emergency_fund_target)
      pushRow('Risk Protection', 'Emergency Fund Current', plan.risk_protection.emergency_fund_current)
      pushRow('Risk Protection', 'Emergency Fund Gap', plan.risk_protection.emergency_fund_gap)
    }

    if (plan.tax_optimization) {
      pushRow('Tax Optimization', 'Section 80C', plan.tax_optimization.section_80c)
      pushRow('Tax Optimization', 'Section 80D', plan.tax_optimization.section_80d)
      pushRow('Tax Optimization', 'NPS Benefit', plan.tax_optimization.nps_benefit)
      pushRow('Tax Optimization', 'HRA Benefit', plan.tax_optimization.hra_benefit)
    }

    plan.action_steps?.forEach((step, index) => {
      pushRow('Action Steps', `Step ${index + 1}`, step)
    })

    plan.advice?.forEach((item, index) => {
      pushRow('Advice', `Advice ${index + 1}`, item)
    })

    plan.investment_projections?.forEach((projection) => {
      pushRow('Investment Projection', `Year ${projection.year} Invested`, projection.invested)
      pushRow('Investment Projection', `Year ${projection.year} Projected Value`, projection.projected_value)
    })

    const csv = rows.map((row) => row.map(escapeCsv).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `financial-plan-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen relative pb-20"
    >
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[20%] w-[400px] h-[400px] rounded-full blur-[150px]"
          style={{ background: 'rgba(255,255,255,0.02)' }}
        />
      </div>

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between flex-wrap gap-3 py-5 page-container page-container-tight">
        <div className="flex items-center gap-4 min-w-0">
          <button onClick={onBack} className="p-2 rounded-lg cursor-pointer transition-colors"
            style={{ color: 'var(--color-text-muted)' }}>
            <ArrowLeft size={20} />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center"
              style={{ background: 'var(--color-text)' }}>
              <TrendingUp size={18} style={{ color: 'var(--color-surface)' }} />
            </div>
            <div className="min-w-0">
              <span className="text-lg font-bold" style={{ color: 'var(--color-text)' }}>Your Financial Plan</span>
              <p className="text-xs" style={{ color: 'var(--color-text-dim)' }}>Powered by AI</p>
            </div>
          </div>
        </div>
        <div className="navbar-actions flex items-center gap-3 shrink-0">
          <button
            onClick={handleDownloadCsv}
            className="btn-secondary text-sm px-4 py-2.5"
          >
            <Download size={16} />
            <span>Download CSV</span>
          </button>
          <ShimmerButton onClick={onChat} className="navbar-support">Support</ShimmerButton>
          <button onClick={onHome} className="p-2 rounded-lg transition-colors cursor-pointer"
            style={{ color: 'var(--color-text-muted)' }}>
            <Home size={20} />
          </button>
        </div>
      </header>

      {/* Dashboard Content */}
      <div className="relative z-10 page-container">

        {/* Health Score + Summary */}
        <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }} className="mb-8"
        >
          <div className="p-8 md:p-10 flex flex-col md:flex-row items-center gap-8 rounded-2xl"
            style={{ background: 'var(--color-text)', color: 'var(--color-surface)' }}
          >
            <HealthScore score={plan.health_score} />
            <div className="flex-1 text-center md:text-left">
              <h2 className="text-2xl font-bold mb-3">Financial Health Score</h2>
              <p className="leading-relaxed text-sm md:text-base opacity-80">
                {plan.health_summary}
              </p>
            </div>
          </div>
        </motion.section>

        {/* Core Metric Cards */}
        <section className="mb-8">
          <PlanCards plan={plan} />
        </section>

        {/* Charts Row */}
        <section className="grid lg:grid-cols-2 gap-5 mb-8">
          <SavingsChart data={plan.savings_vs_expenses} />
          <ProjectionChart projections={plan.investment_projections} />
        </section>

        {/* Details Grid */}
        <section className="grid lg:grid-cols-3 gap-5 mb-8">
          <MonthlyBreakdown plan={plan} />
          <RiskCards plan={plan} />
          <TaxCard plan={plan} />
        </section>

        {/* AI Suggestions */}
        <section className="mb-8">
          <AISuggestions advice={plan.advice} actionSteps={plan.action_steps} />
        </section>

        {/* Support CTA */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-8"
        >
          <div className="glass-card-static p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold mb-1" style={{ color: 'var(--color-text)' }}>Have Questions?</h3>
              <p className="text-sm" style={{ color: 'var(--color-text-dim)' }}>Chat with our AI mentor for follow-up advice personalized to your plan.</p>
            </div>
            <ShimmerButton onClick={onChat}>Support</ShimmerButton>
          </div>
        </motion.section>
      </div>
    </motion.div>
  )
}
