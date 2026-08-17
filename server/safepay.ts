/**
 * Safepay API Client
 * Direct HTTP calls to Safepay REST API (no SDK dependency)
 * Docs: https://safepay-docs.netlify.app/
 */

const API_KEY = process.env.SAFEPAY_API_KEY || ''
const SECRET_KEY = process.env.SAFEPAY_SECRET_KEY || ''
const ENVIRONMENT = process.env.SAFEPAY_ENVIRONMENT || 'sandbox'
const WEBHOOK_SECRET = process.env.SAFEPAY_WEBHOOK_SECRET || ''

const HOSTS = {
  sandbox: 'https://sandbox.api.getsafepay.com',
  production: 'https://api.getsafepay.com',
} as const

const CHECKOUT_HOSTS = {
  sandbox: 'https://sandbox.api.getsafepay.com',
  production: 'https://api.getsafepay.com',
} as const

function getHost(): string {
  return HOSTS[ENVIRONMENT as keyof typeof HOSTS] || HOSTS.sandbox
}

export function isConfigured(): boolean {
  return Boolean(API_KEY && SECRET_KEY)
}

export interface PaymentSessionParams {
  amount: number // in lowest denomination (cents)
  currency: string // e.g. "USD"
  metadata?: Record<string, string>
}

export interface PaymentSessionResult {
  trackerToken: string
  raw: any
}

/**
 * Step 1: Create a payment session (tracker)
 * POST /order/payments/v3/
 */
export async function createPaymentSession(params: PaymentSessionParams): Promise<PaymentSessionResult> {
  const response = await fetch(`${getHost()}/order/payments/v3/`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${SECRET_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      merchant_api_key: API_KEY,
      intent: 'CYBERSOURCE',
      mode: 'payment',
      entry_mode: 'raw',
      currency: params.currency,
      amount: params.amount,
      metadata: params.metadata || {},
      include_fees: false,
    }),
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`Safepay session setup failed: ${response.status}`)
  }

  const data = await response.json()
  const trackerToken = data?.data?.tracker?.token

  if (!trackerToken) {
    throw new Error('Safepay: no tracker token in response')
  }

  return { trackerToken, raw: data }
}

/**
 * Step 2: Create an authentication token (passport)
 * POST /client/passport/v1/token
 */
export async function createAuthToken(): Promise<string> {
  const response = await fetch(`${getHost()}/client/passport/v1/token`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${SECRET_KEY}`,
      'Content-Type': 'application/json',
    },
  })

  if (!response.ok) {
    throw new Error(`Safepay auth token failed: ${response.status}`)
  }

  const data = await response.json()
  const token = data?.data

  if (!token || typeof token !== 'string') {
    throw new Error('Safepay: no auth token in response')
  }

  return token
}

/**
 * Step 3: Generate the hosted checkout URL
 */
export function generateCheckoutUrl(
  tracker: string,
  authToken: string,
  redirectUrl: string,
  cancelUrl: string
): string {
  const host = CHECKOUT_HOSTS[ENVIRONMENT as keyof typeof CHECKOUT_HOSTS] || CHECKOUT_HOSTS.sandbox
  const params = new URLSearchParams({
    tracker,
    tbt: authToken,
    environment: ENVIRONMENT,
    source: 'hosted',
    redirect_url: redirectUrl,
    cancel_url: cancelUrl,
  })
  return `${host}/order/checkout?${params.toString()}`
}

/**
 * Get payment status by tracker token
 * GET /reporter/api/v1/payments/{tracker}
 */
export async function getPaymentStatus(tracker: string): Promise<any> {
  const response = await fetch(`${getHost()}/reporter/api/v1/payments/${tracker}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${SECRET_KEY}`,
    },
  })

  if (!response.ok) {
    throw new Error(`Safepay status check failed: ${response.status}`)
  }

  return response.json()
}

/**
 * Verify webhook signature using HMAC-SHA256
 * Signature is computed over: `{timestamp}.{raw_body}`
 * Webhook secret is base64-encoded, decode to get HMAC key
 */
export function verifyWebhookSignature(
  rawBody: string,
  signature: string,
  timestamp: string
): boolean {
  if (!WEBHOOK_SECRET) {
    return false
  }

  try {
    const key = Buffer.from(WEBHOOK_SECRET, 'base64')
    const message = `${timestamp}.${rawBody}`
    const expectedSignature = crypto.createHmac('sha256', key).update(message).digest('hex')

    // Use timing-safe comparison
    const sigBuffer = Buffer.from(signature)
    const expectedBuffer = Buffer.from(expectedSignature)

    if (sigBuffer.length !== expectedBuffer.length) {
      return false
    }

    return crypto.timingSafeEqual(sigBuffer, expectedBuffer)
  } catch {
    return false
  }
}

// Node.js crypto module
import * as crypto from 'crypto'
