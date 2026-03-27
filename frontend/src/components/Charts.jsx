import { motion } from 'framer-motion'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  AreaChart, Area, CartesianGrid, Legend
} from 'recharts'

const formatINR = (num) => {
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(1)}Cr`
  if (num >= 100000) return `₹${(num / 100000).toFixed(1)}L`
  if (num >= 1000) return `₹${(num / 1000).toFixed(1)}K`
  return `₹${num}`
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="glass-card-static px-4 py-3 text-sm">
      <p className="font-medium mb-1" style={{ color: 'var(--color-text)' }}>{label}</p>
      {payload.map((entry, i) => (
        <p key={i} style={{ color: entry.color }} className="text-xs">
          {entry.name}: ₹{new Intl.NumberFormat('en-IN').format(Math.round(entry.value))}
        </p>
      ))}
    </div>
  )
}

export function SavingsChart({ data }) {
  if (!data) return null

  const chartData = [
    { name: 'Income', amount: data.income, fill: '#ffffff' },
    { name: 'Expenses', amount: data.expenses, fill: '#a3a3a3' },
    { name: 'Savings', amount: data.savings, fill: '#737373' },
    { name: 'SIP', amount: data.investments_monthly, fill: '#525252' },
    { name: 'Emergency', amount: data.emergency_fund, fill: '#404040' },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6 }}
      className="glass-card-static p-6"
    >
      <h3 className="text-base font-semibold mb-1" style={{ color: 'var(--color-text)' }}>Monthly Overview</h3>
      <p className="text-xs mb-5" style={{ color: 'var(--color-text-dim)' }}>Income vs Expenses vs Investments</p>
      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} barSize={40}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis
              dataKey="name"
              tick={{ fill: '#737373', fontSize: 12 }}
              axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
              tickLine={false}
            />
            <YAxis
              tickFormatter={formatINR}
              tick={{ fill: '#737373', fontSize: 11 }}
              axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
            <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
              {chartData.map((entry, i) => (
                <motion.rect key={i} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  )
}

export function ProjectionChart({ projections }) {
  if (!projections?.length) return null

  const chartData = projections.map((p) => ({
    year: `Year ${p.year}`,
    invested: p.invested,
    projected: p.projected_value,
  }))

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.8 }}
      className="glass-card-static p-6"
    >
      <h3 className="text-base font-semibold mb-1" style={{ color: 'var(--color-text)' }}>Investment Growth Projection</h3>
      <p className="text-xs mb-5" style={{ color: 'var(--color-text-dim)' }}>Invested amount vs projected value (@12% p.a.)</p>
      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="projectedGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ffffff" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#ffffff" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="investedGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#737373" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#737373" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis
              dataKey="year"
              tick={{ fill: '#737373', fontSize: 11 }}
              axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
              tickLine={false}
              interval={Math.max(0, Math.floor(chartData.length / 6))}
            />
            <YAxis
              tickFormatter={formatINR}
              tick={{ fill: '#737373', fontSize: 11 }}
              axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: '12px', color: '#737373' }}
              iconType="circle"
              iconSize={8}
            />
            <Area
              type="monotone"
              dataKey="projected"
              name="Projected Value"
              stroke="#ffffff"
              strokeWidth={2.5}
              fill="url(#projectedGrad)"
              dot={false}
              activeDot={{ r: 4, fill: '#ffffff' }}
            />
            <Area
              type="monotone"
              dataKey="invested"
              name="Amount Invested"
              stroke="#737373"
              strokeWidth={2}
              fill="url(#investedGrad)"
              dot={false}
              activeDot={{ r: 4, fill: '#737373' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  )
}
