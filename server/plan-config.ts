/**
 * Server-side plan configuration — authoritative source of truth for pricing.
 * The client should NEVER determine price; the server always validates.
 */

export interface ServerPlanConfig {
  id: string
  name: string
  priceMonthly: number // in cents
  priceYearly: number // in cents
  currency: string
  generations: number
}

export const SERVER_PLANS: Record<string, ServerPlanConfig> = {
  free: {
    id: 'free',
    name: 'Free',
    priceMonthly: 0,
    priceYearly: 0,
    currency: 'USD',
    generations: 3,
  },
  creator: {
    id: 'creator',
    name: 'Creator',
    priceMonthly: 1900, // $19.00
    priceYearly: 19000, // $190.00
    currency: 'USD',
    generations: 50,
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    priceMonthly: 4900, // $49.00
    priceYearly: 49000, // $490.00
    currency: 'USD',
    generations: 200,
  },
}

export function getServerPlan(planId: string): ServerPlanConfig | undefined {
  return SERVER_PLANS[planId]
}

export function getPlanAmount(planId: string, interval: 'monthly' | 'yearly'): number {
  const plan = getServerPlan(planId)
  if (!plan) throw new Error(`Unknown plan: ${planId}`)
  return interval === 'yearly' ? plan.priceYearly : plan.priceMonthly
}
