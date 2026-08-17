// Centralized plan configuration — single source of truth for all pricing
export type PlanId = 'free' | 'creator' | 'pro'
export type BillingInterval = 'monthly' | 'yearly'

export interface PlanConfig {
  id: PlanId
  name: string
  tagline: string
  price: { monthly: number; yearly: number }
  generations: number
  features: string[]
  exportQuality: string
  watermark: boolean
  priority: boolean
  recommended?: boolean
  safepayProductId?: string
}

export const PLANS: PlanConfig[] = [
  {
    id: 'free',
    name: 'Free',
    tagline: 'Try it out',
    price: { monthly: 0, yearly: 0 },
    generations: 3,
    features: [
      '3 AI ad generations per month',
      'Basic UGC ads',
      'Basic image ads',
      'Standard templates',
      '720p exports',
      'Watermarked exports',
    ],
    exportQuality: '720p',
    watermark: true,
    priority: false,
  },
  {
    id: 'creator',
    name: 'Creator',
    tagline: 'For independent creators',
    price: { monthly: 19, yearly: 190 },
    generations: 50,
    features: [
      '50 AI ad generations per month',
      'UGC ads',
      'Facebook/Instagram ads',
      'Promotional ads',
      'Product ads',
      'Higher-quality generation',
      '1080p exports',
      'No watermark',
      'Premium templates',
      'Priority generation',
    ],
    exportQuality: '1080p',
    watermark: false,
    priority: true,
    recommended: true,
  },
  {
    id: 'pro',
    name: 'Pro',
    tagline: 'For teams and agencies',
    price: { monthly: 49, yearly: 490 },
    generations: 200,
    features: [
      '200 AI ad generations per month',
      'Everything in Creator',
      'Advanced AI ad generation',
      'Multiple ad variations',
      'Advanced customization',
      '4K exports where supported',
      'Brand kits',
      'Commercial usage',
      'Priority generation',
      'Advanced creative controls',
    ],
    exportQuality: '4K',
    watermark: false,
    priority: true,
  },
]

export function getPlan(id: PlanId): PlanConfig | undefined {
  return PLANS.find((p) => p.id === id)
}

export function getYearlySavingsPercent(plan: PlanConfig): number {
  if (plan.price.monthly === 0) return 0
  return Math.round((1 - plan.price.yearly / (plan.price.monthly * 12)) * 100)
}

// Payment provider status — checks if Safepay environment is configured
export function isPaymentProviderConfigured(): boolean {
  return Boolean(import.meta.env.VITE_SAFEPAY_ENVIRONMENT)
}

// Backward-compatible export (computed once at module load)
export const PAYMENT_PROVIDER_CONFIGURED = isPaymentProviderConfigured()
