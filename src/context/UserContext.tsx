import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import type { PlanId } from '../config/plans'
import { PAYMENT_PROVIDER_CONFIGURED } from '../config/plans'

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
  upgrade: (_planId: PlanId, _interval: 'monthly' | 'yearly') => { success: boolean; message: string }
  cancelSubscription: () => void
  incrementUsage: () => void
  resetUsage: () => void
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

  const upgrade = (_planId: PlanId, _interval: 'monthly' | 'yearly'): { success: boolean; message: string } => {
    if (!PAYMENT_PROVIDER_CONFIGURED) {
      return {
        success: false,
        message: 'Payment provider is not configured yet. Checkout is currently unavailable. Please check back soon or contact support.',
      }
    }
    return { success: false, message: 'Checkout not available.' }
  }

  const cancelSubscription = () => {
    if (!user) return
    persistUser({
      ...user,
      planId: 'free',
      status: 'canceled',
      currentPeriodEnd: null,
      billingInterval: 'monthly',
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
