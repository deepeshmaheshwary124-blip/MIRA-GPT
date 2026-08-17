import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect, useRef } from 'react'
import { getSubscription, getPaymentStatus } from '../lib/api'
import { getPlan } from '../config/plans'
import type { PlanId } from '../config/plans'
import type { PerfLevel } from '../hooks/usePerformance'

type PaymentState = 'processing' | 'success' | 'cancelled' | 'failed'

interface PaymentStatusProps {
  tracker?: string
  state?: PaymentState
  userId?: string
  perf?: PerfLevel
  onBackHome: () => void
}

export default function PaymentStatus({ tracker, state: initialState, userId, perf = 'high', onBackHome }: PaymentStatusProps) {
  const [state, setState] = useState<PaymentState>(initialState || 'processing')
  const [planName, setPlanName] = useState<string>('')
  const [timeoutReached, setTimeoutReached] = useState(false)
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const blur = perf === 'high' ? 8 : 0

  useEffect(() => {
    if (state !== 'processing' || !tracker) return

    let elapsed = 0
    const maxWait = 30000 // 30 seconds

    const poll = async () => {
      elapsed += 3000
      if (elapsed >= maxWait) {
        setTimeoutReached(true)
        if (pollRef.current) clearInterval(pollRef.current)
        return
      }

      try {
        const result = await getPaymentStatus(tracker)
        if (result.status === 'succeeded') {
          const plan = getPlan((result.planId as PlanId) || 'creator')
          setPlanName(plan?.name || 'Creator')
          setState('success')
          if (pollRef.current) clearInterval(pollRef.current)
        } else if (result.status === 'failed') {
          setState('failed')
          if (pollRef.current) clearInterval(pollRef.current)
        }
      } catch {
        // Keep polling
      }
    }

    pollRef.current = setInterval(poll, 3000)
    // Also poll immediately
    poll()

    return () => {
      if (pollRef.current) clearInterval(pollRef.current)
    }
  }, [state, tracker])

  // Also try fetching subscription directly
  useEffect(() => {
    if (state !== 'processing' || !userId) return
    let elapsed = 0
    const interval = setInterval(async () => {
      elapsed += 3000
      if (elapsed >= 30000) {
        clearInterval(interval)
        return
      }
      try {
        const sub = await getSubscription(userId)
        if (sub.status === 'active' && sub.planId !== 'free') {
          const plan = getPlan(sub.planId as PlanId)
          setPlanName(plan?.name || 'Creator')
          setState('success')
          clearInterval(interval)
        }
      } catch {
        // Keep polling
      }
    }, 3000)

    return () => clearInterval(interval)
  }, [state, userId])

  return (
    <div className="min-h-screen flex items-center justify-center pt-24 px-5">
      <div className="max-w-md w-full text-center">
        <AnimatePresence mode="wait">
          {state === 'processing' && (
            <motion.div
              key="processing"
              initial={{ opacity: 0, y: 20, filter: `blur(${blur}px)` }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="relative w-20 h-20 mx-auto">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                  className="w-20 h-20 rounded-full border-2 border-border border-t-accent"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-3 h-3 rounded-full bg-accent animate-pulse" />
                </div>
              </div>
              <div>
                <h2 className="text-xl font-light mb-2">
                  {timeoutReached ? 'Still processing...' : 'Confirming your payment'}
                </h2>
                <p className="text-muted text-sm leading-relaxed">
                  {timeoutReached
                    ? 'Your payment is still being processed. You will be notified when it completes. You can continue using AI Studio.'
                    : 'Your payment is being confirmed. This usually takes a moment.'}
                </p>
              </div>
            </motion.div>
          )}

          {state === 'success' && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9, filter: `blur(${blur}px)` }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                className="w-20 h-20 mx-auto rounded-full bg-accent/10 flex items-center justify-center"
              >
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-accent">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </motion.div>
              <div>
                <h2 className="text-2xl font-light mb-2">
                  You're now on <span className="text-accent">{planName}</span>
                </h2>
                <p className="text-muted text-sm">Your subscription is active. Enjoy creating.</p>
              </div>
            </motion.div>
          )}

          {state === 'cancelled' && (
            <motion.div
              key="cancelled"
              initial={{ opacity: 0, y: 20, filter: `blur(${blur}px)` }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              <div className="w-20 h-20 mx-auto rounded-full bg-surface flex items-center justify-center">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-muted">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-light mb-2">Payment cancelled</h2>
                <p className="text-muted text-sm">No changes were made to your subscription.</p>
              </div>
            </motion.div>
          )}

          {state === 'failed' && (
            <motion.div
              key="failed"
              initial={{ opacity: 0, y: 20, filter: `blur(${blur}px)` }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              <div className="w-20 h-20 mx-auto rounded-full bg-destructive/10 flex items-center justify-center">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-destructive">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-light mb-2">Payment failed</h2>
                <p className="text-muted text-sm">We couldn't complete your payment. No changes were made to your subscription.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={onBackHome}
          className="mt-8 bg-accent hover:bg-[#d4775a] text-white text-sm font-medium px-6 py-3 rounded-xl transition-all duration-300 active:scale-95"
        >
          Back to Studio
        </button>
      </div>
    </div>
  )
}
