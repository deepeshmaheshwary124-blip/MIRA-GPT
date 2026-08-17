import { motion } from 'framer-motion'
import { useUser } from '../context/UserContext'
import { getPlan } from '../config/plans'
import { getUsagePercent } from '../lib/entitlements'

interface UsageIndicatorProps {
  onUpgrade?: () => void
}

export default function UsageIndicator({ onUpgrade }: UsageIndicatorProps) {
  const { user } = useUser()

  if (!user) return null

  const plan = getPlan(user.planId)
  if (!plan) return null

  const percent = getUsagePercent(user)
  const remaining = plan.generations - user.generationsUsed
  const isLow = remaining <= plan.generations * 0.2 // 20% or less remaining
  const isOutOfGenerations = remaining <= 0

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="glass rounded-xl px-4 py-3 flex items-center gap-3"
    >
      <div className="flex-1">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs text-muted">
            {user.generationsUsed} / {plan.generations} generations
          </span>
          <span className={`text-xs ${isOutOfGenerations ? 'text-destructive' : isLow ? 'text-accent' : 'text-dim'}`}>
            {remaining} left
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-surface overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${percent}%` }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className={`h-full rounded-full ${isOutOfGenerations ? 'bg-destructive' : isLow ? 'bg-accent' : 'bg-accent/60'}`}
          />
        </div>
      </div>
      {isOutOfGenerations && (
        <button
          onClick={onUpgrade}
          className="text-xs bg-accent text-white rounded-full px-3 py-1.5 hover:bg-[#d4775a] transition-colors duration-300 active:scale-95 whitespace-nowrap"
        >
          Upgrade
        </button>
      )}
    </motion.div>
  )
}
