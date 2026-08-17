import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { PLANS, getYearlySavingsPercent, isPaymentProviderConfigured } from '../config/plans'
import type { BillingInterval, PlanId } from '../config/plans'
import { useUser } from '../context/UserContext'
import type { PerfLevel } from '../hooks/usePerformance'

interface PricingPageProps {
  perf?: PerfLevel
  onNavigate: (page: string) => void
}

export default function PricingPage({ perf = 'high', onNavigate }: PricingPageProps) {
  const [interval, setInterval_] = useState<BillingInterval>('monthly')
  const [error, setError] = useState<string | null>(null)
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null)
  const { user, isAuthenticated, signIn, upgrade, checkoutLoading } = useUser()
  const blur = perf === 'high' ? 8 : 0
  const ease = [0.16, 1, 0.3, 1] as const
  const paymentConfigured = isPaymentProviderConfigured()

  const handleSelect = (planId: PlanId) => {
    setError(null)

    if (!isAuthenticated) {
      signIn('guest@aistudio.app', 'Guest')
      return
    }

    if (user?.planId === planId) return

    if (planId === 'free') return

    setLoadingPlan(planId)
    const result = upgrade(planId, interval)
    if (!result.success) {
      setError(result.message)
      setLoadingPlan(null)
    }
    // If success, the redirect happens automatically via UserContext
  }

  return (
    <div className="min-h-screen pt-32 pb-20 px-5 sm:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20, filter: `blur(${blur}px)` }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.8, ease }}
          className="text-center mb-12"
        >
          <span className="text-xs font-medium tracking-[0.25em] text-accent uppercase">
            Pricing
          </span>
          <h1 className="mt-4 text-4xl sm:text-6xl font-light leading-tight">
            Create more. <span className="italic text-accent">Advertise better.</span>
          </h1>
          <p className="mt-4 text-muted text-base sm:text-lg max-w-md mx-auto">
            Start free. Upgrade when you need more creative power.
          </p>
        </motion.div>

        {/* Billing toggle */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="flex items-center justify-center gap-4 mb-12"
        >
          <span className={`text-sm transition-colors ${interval === 'monthly' ? 'text-text' : 'text-muted'}`}>
            Monthly
          </span>
          <button
            onClick={() => setInterval_(interval === 'monthly' ? 'yearly' : 'monthly')}
            className="relative w-14 h-7 rounded-full bg-surface border border-border transition-colors active:scale-95"
            aria-label={`Switch to ${interval === 'monthly' ? 'yearly' : 'monthly'} billing`}
          >
            <motion.div
              layout
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              className={`absolute top-1 w-5 h-5 rounded-full bg-accent ${
                interval === 'yearly' ? 'right-1' : 'left-1'
              }`}
            />
          </button>
          <span className={`text-sm transition-colors ${interval === 'yearly' ? 'text-text' : 'text-muted'}`}>
            Yearly
          </span>
          {interval === 'yearly' && (
            <motion.span
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-xs text-accent bg-accent/10 rounded-full px-3 py-1"
            >
              Save up to 17%
            </motion.span>
          )}
        </motion.div>

        {/* Error message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-md mx-auto mb-8 text-center"
            >
              <div className="glass rounded-xl p-4 border border-border">
                <p className="text-sm text-muted">{error}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Plan cards */}
        <div className="grid md:grid-cols-3 gap-5 sm:gap-6 max-w-5xl mx-auto">
          {PLANS.map((plan, i) => {
            const price = interval === 'monthly' ? plan.price.monthly : plan.price.yearly
            const isCurrent = user?.planId === plan.id
            const savings = getYearlySavingsPercent(plan)
            const isLoading = loadingPlan === plan.id && checkoutLoading

            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 30, filter: `blur(${blur}px)` }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ delay: 0.3 + i * 0.1, duration: 0.8, ease }}
                whileHover={{ y: -4 }}
                className={`relative glass rounded-2xl p-6 sm:p-8 flex flex-col ${
                  plan.recommended ? 'border-accent/30' : ''
                }`}
              >
                {plan.recommended && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="text-xs font-medium tracking-wider uppercase text-bg bg-accent rounded-full px-4 py-1">
                      Recommended
                    </span>
                  </div>
                )}

                <div className="mb-6">
                  <h3 className="text-2xl font-light">{plan.name}</h3>
                  <p className="text-sm text-muted mt-1">{plan.tagline}</p>
                </div>

                <div className="mb-6">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={interval + plan.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.3 }}
                    >
                      <span className="text-4xl font-light">
                        ${price}
                      </span>
                      <span className="text-muted text-sm ml-1">
                        {price === 0 ? '/forever' : `/${interval === 'monthly' ? 'mo' : 'yr'}`}
                      </span>
                    </motion.div>
                  </AnimatePresence>
                  {interval === 'yearly' && savings > 0 && (
                    <p className="text-xs text-accent mt-1">Save {savings}%</p>
                  )}
                </div>

                <ul className="space-y-3 mb-8 flex-1">
                  {plan.features.map((feature, fi) => (
                    <li key={fi} className="flex items-start gap-3 text-sm text-muted">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-accent mt-0.5 shrink-0">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      {feature}
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => handleSelect(plan.id)}
                  disabled={isCurrent || isLoading}
                  className={`w-full py-3 rounded-xl text-sm font-medium transition-all duration-300 active:scale-95 flex items-center justify-center gap-2 ${
                    isCurrent
                      ? 'bg-surface text-muted border border-border cursor-default'
                      : isLoading
                      ? 'bg-accent/50 text-white cursor-wait'
                      : plan.recommended
                      ? 'bg-accent text-white hover:bg-[#d4775a]'
                      : 'glass text-text hover:bg-surface border border-border'
                  }`}
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                      Redirecting...
                    </>
                  ) : isCurrent ? (
                    'Current Plan'
                  ) : price === 0 ? (
                    'Get Started'
                  ) : (
                    'Upgrade'
                  )}
                </button>

                {!paymentConfigured && price > 0 && !isCurrent && (
                  <p className="text-xs text-dim text-center mt-3">
                    Checkout available soon
                  </p>
                )}
              </motion.div>
            )
          })}
        </div>

        {/* Back link */}
        <div className="text-center mt-12">
          <button
            onClick={() => onNavigate('home')}
            className="text-sm text-muted hover:text-text transition-colors duration-300 active:scale-95"
          >
            &larr; Back to studio
          </button>
        </div>
      </div>
    </div>
  )
}
