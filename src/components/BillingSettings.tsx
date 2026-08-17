import { motion } from 'framer-motion'
import { useEffect } from 'react'
import { useUser } from '../context/UserContext'
import { getPlan, isPaymentProviderConfigured } from '../config/plans'
import { getUsagePercent } from '../lib/entitlements'
import type { PerfLevel } from '../hooks/usePerformance'

interface BillingSettingsProps {
  perf?: PerfLevel
  onUpgrade?: () => void
}

export default function BillingSettings({ perf = 'high', onUpgrade }: BillingSettingsProps) {
  const { user, cancelSubscription, paymentHistory, fetchPaymentHistory } = useUser()
  const blur = perf === 'high' ? 6 : 0
  const paymentConfigured = isPaymentProviderConfigured()

  useEffect(() => {
    if (user) {
      fetchPaymentHistory()
    }
  }, [user, fetchPaymentHistory])

  if (!user) {
    return (
      <div className="glass rounded-2xl p-8 text-center">
        <p className="text-muted text-sm">Sign in to view your billing settings.</p>
      </div>
    )
  }

  const plan = getPlan(user.planId)
  if (!plan) return null

  const percent = getUsagePercent(user)
  const remaining = plan.generations - user.generationsUsed

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, filter: `blur(${blur}px)` }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="glass rounded-2xl p-6 sm:p-8 space-y-6"
    >
      <div>
        <h2 className="text-xl font-light mb-1">Billing</h2>
        <p className="text-sm text-muted">Manage your subscription and usage</p>
      </div>

      {/* Current plan */}
      <div className="flex items-center justify-between py-4 border-t border-border">
        <div>
          <div className="text-xs text-muted tracking-wider uppercase mb-1">Current Plan</div>
          <div className="text-lg font-light">{plan.name}</div>
          <div className="text-sm text-muted">
            ${plan.price.monthly}/month
          </div>
        </div>
        <div className={`text-xs px-3 py-1 rounded-full ${
          user.status === 'active' ? 'bg-accent/10 text-accent' : 'bg-surface text-muted'
        }`}>
          {user.status}
        </div>
      </div>

      {/* Usage */}
      <div className="py-4 border-t border-border">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-muted tracking-wider uppercase">Usage This Period</span>
          <span className="text-sm text-text">{user.generationsUsed} / {plan.generations}</span>
        </div>
        <div className="h-2 rounded-full bg-surface overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${percent}%` }}
            transition={{ duration: 0.6 }}
            className="h-full rounded-full bg-accent"
          />
        </div>
        <p className="text-xs text-muted mt-2">{remaining} generations remaining</p>
      </div>

      {/* Renewal date */}
      {user.currentPeriodEnd && (
        <div className="py-4 border-t border-border">
          <span className="text-xs text-muted tracking-wider uppercase">Renews</span>
          <p className="text-sm text-text mt-1">
            {new Date(user.currentPeriodEnd).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>
      )}

      {/* Payment history */}
      {paymentHistory.length > 0 && (
        <div className="py-4 border-t border-border">
          <span className="text-xs text-muted tracking-wider uppercase">Payment History</span>
          <div className="mt-3 space-y-2">
            {paymentHistory.map((payment) => (
              <div key={payment.id} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                  <span className={`w-2 h-2 rounded-full ${
                    payment.status === 'succeeded' ? 'bg-accent' : 'bg-muted'
                  }`} />
                  <span className="text-text">
                    ${(payment.amount / 100).toFixed(2)} {payment.currency}
                  </span>
                </div>
                <span className="text-muted text-xs">
                  {new Date(payment.date).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Payment status */}
      {!paymentConfigured && (
        <div className="py-4 border-t border-border">
          <div className="flex items-center gap-2 text-sm text-muted">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-dim">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            Payment provider not configured. Checkout is currently unavailable.
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap gap-3 pt-4 border-t border-border">
        {plan.id !== 'pro' && (
          <button
            onClick={onUpgrade}
            className="bg-accent hover:bg-[#d4775a] text-white text-sm font-medium px-5 py-2.5 rounded-xl transition-all duration-300 active:scale-95"
          >
            Upgrade
          </button>
        )}
        {plan.id !== 'free' && (
          <button
            onClick={cancelSubscription}
            className="glass text-text text-sm px-5 py-2.5 rounded-xl border border-border hover:border-[rgba(255,255,255,0.12)] transition-all duration-300 active:scale-95"
          >
            Cancel Subscription
          </button>
        )}
      </div>
    </motion.div>
  )
}
