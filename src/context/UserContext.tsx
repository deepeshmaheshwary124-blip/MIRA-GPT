import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'
import type { PlanId } from '../config/plans'
import { PAYMENT_PROVIDER_CONFIGURED } from '../config/plans'
import { createCheckout, getSubscription, cancelSubscription as apiCancelSubscription, getPaymentHistory, type PaymentHistoryItem } from '../lib/api'

export interface User {
  id: string
  email: string
  name: string
  planId: PlanId
  billingInterval: 'monthly' | 'yearly'
  status: 'active' | 'canceled' | 'past_due' | 'trialing'
  currentPeriodEnd: string | null
  generationsUsed: number
}

interface UserContextValue {
  user: User | null
  isAuthenticated: boolean
  signIn: (email: string, name?: string) => void
  signOut: () => void
  upgrade: (planId: PlanId, interval: 'monthly' | 'yearly') => { success: boolean; message: string }
  cancelSubscription: () => void
  incrementUsage: () => void
  resetUsage: () => void
  refreshSubscription: () => Promise<void>
  paymentHistory: PaymentHistoryItem[]
  fetchPaymentHistory: () => Promise<void>
  checkoutLoading: boolean
}

const UserContext = createContext<UserContextValue | undefined>(undefined)

const STORAGE_KEY = 'ai-studio-user'

function createGuestUser(): User {
  return {
    id: 'guest-' + Math.random().toString(36).slice(2),
    email: 'guest@aistudio.app',
    name: 'Guest',
    planId: 'free',
    billingInterval: 'monthly',
    status: 'active',
    currentPeriodEnd: null,
    generationsUsed: 0,
  }
}

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [checkoutLoading, setCheckoutLoading] = useState(false)
  const [paymentHistory, setPaymentHistory] = useState<PaymentHistoryItem[]>([])

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        setUser(JSON.parse(stored))
      } catch {
        // invalid stored data, ignore
      }
    }
  }, [])

  const persistUser = (u: User | null) => {
    setUser(u)
    if (u) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(u))
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
  }

  const signIn = (email: string, name?: string) => {
    const newUser: User = {
      ...createGuestUser(),
      email,
      name: name || email.split('@')[0],
    }
    persistUser(newUser)
  }

  const signOut = () => {
    persistUser(null)
  }

  const upgrade = (planId: PlanId, interval: 'monthly' | 'yearly'): { success: boolean; message: string } => {
    if (!PAYMENT_PROVIDER_CONFIGURED) {
      return {
        success: false,
        message: 'Payment provider is not configured. Set Safepay environment variables to enable checkout.',
      }
    }

    if (!user) {
      return { success: false, message: 'Please sign in first.' }
    }

    // Fire-and-forget async checkout — redirect to Safepay
    setCheckoutLoading(true)
    createCheckout(planId, interval, user.id)
      .then((result) => {
        // Redirect to Safepay hosted checkout
        window.location.href = result.checkoutUrl
      })
      .catch((error) => {
        console.error('Checkout error:', error.message)
        setCheckoutLoading(false)
      })

    return { success: true, message: 'Redirecting to checkout...' }
  }

  const refreshSubscription = useCallback(async () => {
    if (!user) return
    try {
      const sub = await getSubscription(user.id)
      persistUser({
        ...user,
        planId: sub.planId as PlanId,
        status: sub.status as User['status'],
        currentPeriodEnd: sub.currentPeriodEnd,
        generationsUsed: sub.generationsUsed,
      })
    } catch {
      // Keep existing user data if API fails
    }
  }, [user])

  const fetchPaymentHistory = useCallback(async () => {
    if (!user) return
    try {
      const history = await getPaymentHistory(user.id)
      setPaymentHistory(history)
    } catch {
      // Keep empty history if API fails
    }
  }, [user])

  const cancelSubscription = () => {
    if (!user) return

    // Call API to cancel, then update local state
    apiCancelSubscription(user.id)
      .then(() => {
        persistUser({
          ...user,
          planId: 'free',
          status: 'canceled',
          currentPeriodEnd: null,
          billingInterval: 'monthly',
        })
      })
      .catch((error) => {
        console.error('Cancel error:', error.message)
        // Still update locally for UX
        persistUser({
          ...user,
          planId: 'free',
          status: 'canceled',
          currentPeriodEnd: null,
          billingInterval: 'monthly',
        })
      })
  }

  const incrementUsage = () => {
    if (!user) return
    persistUser({ ...user, generationsUsed: user.generationsUsed + 1 })
  }

  const resetUsage = () => {
    if (!user) return
    persistUser({ ...user, generationsUsed: 0 })
  }

  return (
    <UserContext.Provider
      value={{
        user,
        isAuthenticated: user !== null,
        signIn,
        signOut,
        upgrade,
        cancelSubscription,
        incrementUsage,
        resetUsage,
        refreshSubscription,
        paymentHistory,
        fetchPaymentHistory,
        checkoutLoading,
      }}
    >
      {children}
    </UserContext.Provider>
  )
}

export function useUser(): UserContextValue {
  const ctx = useContext(UserContext)
  if (!ctx) throw new Error('useUser must be used within UserProvider')
  return ctx
}
