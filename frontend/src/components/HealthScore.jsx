import { useMemo } from 'react'
import { motion } from 'framer-motion'

export default function HealthScore({ score }) {
  const size = 180
  const stroke = 12
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const progress = (score / 100) * circumference
  const offset = circumference - progress

  const color = useMemo(() => {
    if (score >= 80) return { ring: '#22c55e', bg: 'rgba(34, 197, 94, 0.15)', label: 'Excellent' }
    if (score >= 60) return { ring: '#a3a3a3', bg: 'rgba(163, 163, 163, 0.15)', label: 'Good' }
    if (score >= 40) return { ring: '#f59e0b', bg: 'rgba(245, 158, 11, 0.15)', label: 'Fair' }
    return { ring: '#ef4444', bg: 'rgba(239, 68, 68, 0.15)', label: 'Needs Work' }
  }, [score])

  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 100, delay: 0.2 }}
      className="flex flex-col items-center"
    >
      <div className="score-ring" style={{ width: size, height: size }}>
        <svg width={size} height={size}>
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none"
            stroke="rgba(0, 0, 0, 0.15)" strokeWidth={stroke} />
          <motion.circle cx={size / 2} cy={size / 2} r={radius} fill="none"
            stroke={color.ring} strokeWidth={stroke} strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.5, ease: 'easeOut', delay: 0.5 }}
            style={{ filter: `drop-shadow(0 0 8px ${color.ring}40)` }}
          />
        </svg>
        <div className="score-value">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}>
            <span className="text-4xl font-extrabold" style={{ color: 'var(--color-surface)' }}>{score}</span>
            <span className="text-lg" style={{ color: 'rgba(0,0,0,0.4)' }}>/100</span>
          </motion.div>
        </div>
      </div>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2 }} className="mt-3 text-center"
      >
        <span className="text-sm font-semibold px-3 py-1 rounded-full"
          style={{ color: color.ring, background: color.bg }}
        >
          {color.label}
        </span>
      </motion.div>
    </motion.div>
  )
}
