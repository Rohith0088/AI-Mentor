import { motion } from 'framer-motion'
import { Lightbulb, CheckCircle2, Sparkles } from 'lucide-react'

export default function AISuggestions({ advice, actionSteps }) {
  return (
    <div className="space-y-5">
      {/* Action Steps */}
      {actionSteps?.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className="glass-card-static p-6"
          style={{ borderLeft: '4px solid var(--color-text)' }}
        >
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: 'var(--color-surface-lighter)', color: 'var(--color-text)' }}>
              <Sparkles size={16} />
            </div>
            <h3 className="text-base font-semibold" style={{ color: 'var(--color-text)' }}>Top 5 Action Steps</h3>
          </div>
          <div className="space-y-3">
            {actionSteps.map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -15 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.2 + i * 0.1 }}
                className="flex items-start gap-3"
              >
                <div className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                  style={{ background: 'var(--color-text)', color: 'var(--color-surface)' }}>
                  <span className="text-xs font-bold">{i + 1}</span>
                </div>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>{step}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* AI Advice */}
      {advice?.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2 }}
          className="glass-card-static p-6"
          style={{ borderLeft: '4px solid var(--color-text-dim)' }}
        >
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: 'var(--color-surface-lighter)', color: 'var(--color-text)' }}>
              <Lightbulb size={16} />
            </div>
            <h3 className="text-base font-semibold" style={{ color: 'var(--color-text)' }}>AI Personalized Advice</h3>
          </div>
          <div className="space-y-3">
            {advice.map((point, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.4 + i * 0.08 }}
                className="flex items-start gap-3"
              >
                <CheckCircle2 size={16} className="shrink-0 mt-1" style={{ color: 'var(--color-text-dim)' }} />
                <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>{point}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  )
}
