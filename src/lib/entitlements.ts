import type { User } from '../context/UserContext'
import { getPlan } from '../config/plans'

export interface EntitlementResult {
  allowed: boolean
  reason?: string
  remaining: number
  limit: number
}

/**
 * Server-side entitlement check — determines if a user can generate.
 * In production, this MUST run server-side. Never trust client-side checks.
 */
export function canGenerate(user: User | null): EntitlementResult {
  // Not authenticated — allow limited free tier
  if (!user) {
    return {
      allowed: true,
      reason: undefined,
      remaining: 3,
      limit: 3,
    }
  }

  const plan = getPlan(user.planId)
  if (!plan) {
    return {
      allowed: false,
      reason: 'No active subscription plan found.',
      remaining: 0,
      limit: 0,
    }
  }

  const remaining = plan.generations - user.generationsUsed

  if (remaining <= 0) {
    return {
      allowed: false,
      reason: `You've used all ${plan.generations} generations on your ${plan.name} plan. Upgrade to create more ads.`,
      remaining: 0,
      limit: plan.generations,
    }
  }

  return {
    allowed: true,
    remaining,
    limit: plan.generations,
  }
}

export function getUsagePercent(user: User): number {
  const plan = getPlan(user.planId)
  if (!plan || plan.generations === 0) return 100
  return Math.min(100, Math.round((user.generationsUsed / plan.generations) * 100))
}
