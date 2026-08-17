/**
 * API client for AI STUDIO backend
 * All calls go through the Express server (proxied in dev via Vite)
 */

const API_BASE = import.meta.env.VITE_API_URL || '/api'

async function apiFetch(path: string, options?: RequestInit) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }))
    throw new Error(error.error || `API error: ${response.status}`)
  }

  return response.json()
}

export interface CheckoutResult {
  checkoutUrl: string
  tracker: string
}

export async function createCheckout(
  planId: string,
  billingInterval: 'monthly' | 'yearly',
  userId: string
): Promise<CheckoutResult> {
  return apiFetch('/checkout', {
    method: 'POST',
    body: JSON.stringify({ planId, userId, billingInterval }),
  })
}

export interface SubscriptionStatus {
  planId: string
  status: string
  currentPeriodEnd: string | null
  cancelAtPeriodEnd: boolean
  generationsUsed: number
  generationsLimit: number
}

export async function getSubscription(userId: string): Promise<SubscriptionStatus> {
  return apiFetch(`/subscription/${userId}`)
}

export async function cancelSubscription(userId: string): Promise<{ success: boolean; message: string }> {
  return apiFetch(`/subscription/${userId}/cancel`, { method: 'POST' })
}

export interface PaymentHistoryItem {
  id: string
  amount: number
  currency: string
  status: string
  planId: string | null
  date: string
}

export async function getPaymentHistory(userId: string): Promise<PaymentHistoryItem[]> {
  return apiFetch(`/payments/${userId}`)
}

export async function checkHealth(): Promise<{ status: string; safepay: boolean; environment: string }> {
  return apiFetch('/health')
}

export async function getPaymentStatus(tracker: string): Promise<{ status: string; planId?: string }> {
  return apiFetch(`/payment-status/${tracker}`)
}
