/**
 * Express server for AI STUDIO
 * Handles Safepay checkout, webhooks, and subscription management
 */
import express from 'express'
import cors from 'cors'
import { isConfigured as safepayConfigured, createPaymentSession, createAuthToken, generateCheckoutUrl, getPaymentStatus, verifyWebhookSignature } from './safepay'
import {
  getSubscriptionByUserId, createSubscription, updateSubscription,
  createPayment, getPaymentByTracker, updatePayment, getPaymentsByUserId,
  isEventProcessed, recordEvent, getCreditAccount, upsertCreditAccount,
  addCreditTransaction, runTransaction, db, generateId
} from './db'
import { getServerPlan, getPlanAmount } from './plan-config'
import { z } from 'zod'

const app = express()
const PORT = process.env.PORT || 3001

// CORS for Vite dev server
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true,
}))

// JSON parser for all routes EXCEPT webhook (webhook needs raw body)
app.use('/api/webhooks/safepay', express.raw({ type: 'application/json' }))
app.use('/api', express.json())

// Serve static files in production
app.use(express.static('dist'))

// ============ Health Check ============
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    safepay: safepayConfigured(),
    environment: process.env.SAFEPAY_ENVIRONMENT || 'sandbox',
  })
})

// ============ Checkout ============
const checkoutSchema = z.object({
  planId: z.enum(['creator', 'pro']),
  userId: z.string().min(1),
  billingInterval: z.enum(['monthly', 'yearly']).default('monthly'),
})

app.post('/api/checkout', async (req, res) => {
  try {
    const { planId, userId, billingInterval } = checkoutSchema.parse(req.body)

    if (!safepayConfigured()) {
      return res.status(503).json({
        error: 'Safepay is not configured. Set SAFEPAY_API_KEY and SAFEPAY_SECRET_KEY environment variables.',
      })
    }

    // Get price from server-side config (never trust client)
    const plan = getServerPlan(planId)
    if (!plan) {
      return res.status(400).json({ error: 'Invalid plan selected.' })
    }

    const amount = getPlanAmount(planId, billingInterval)

    // Create payment session with Safepay
    const session = await createPaymentSession({
      amount,
      currency: plan.currency,
      metadata: {
        plan_id: planId,
        user_id: userId,
        billing_interval: billingInterval,
      },
    })

    // Create auth token
    const authToken = await createAuthToken()

    // Generate checkout URL
    const baseUrl = process.env.APP_URL || `http://localhost:5173`
    const redirectUrl = `${baseUrl}/?tracker=${session.trackerToken}`
    const cancelUrl = `${baseUrl}/?cancelled=true`
    const checkoutUrl = generateCheckoutUrl(session.trackerToken, authToken, redirectUrl, cancelUrl)

    // Store payment record in DB
    createPayment(userId, planId, amount, plan.currency, session.trackerToken)

    // Create or update subscription as incomplete
    const existing = getSubscriptionByUserId(userId)
    if (!existing) {
      createSubscription(userId, planId)
    } else {
      updateSubscription(userId, { plan_id: planId, status: 'incomplete' })
    }

    res.json({ checkoutUrl, tracker: session.trackerToken })
  } catch (error: any) {
    console.error('Checkout error:', error.message)
    res.status(500).json({ error: 'Failed to create checkout session. Please try again.' })
  }
})

// ============ Webhook ============
app.post('/api/webhooks/safepay', async (req, res) => {
  try {
    const rawBody = req.body.toString('utf8')
    const signature = req.headers['x-sfpy-signature'] as string
    const timestamp = req.headers['x-sfpy-timestamp'] as string

    if (!signature || !timestamp) {
      console.warn('Webhook: missing signature or timestamp header')
      return res.status(401).send('Missing signature headers')
    }

    // Verify webhook signature
    if (!verifyWebhookSignature(rawBody, signature, timestamp)) {
      console.warn('Webhook: invalid signature')
      return res.status(401).send('Invalid signature')
    }

    // Parse the webhook payload
    const event = JSON.parse(rawBody)

    // Extract event ID for idempotency
    const providerEventId = event?.id || event?.data?.id || event?.event_id
    if (!providerEventId) {
      console.warn('Webhook: no event ID found')
      return res.status(400).send('No event ID')
    }

    // Idempotency check — reject if already processed
    if (isEventProcessed(providerEventId)) {
      console.log('Webhook: event already processed, skipping')
      return res.status(200).send('Already processed')
    }

    // Extract payment/subscription info from the event
    const eventType = event?.type || event?.event_type || 'unknown'
    const trackerToken = event?.data?.tracker || event?.tracker
    const paymentId = event?.data?.payment_id || event?.data?.id

    // Find the payment record
    let payment
    if (trackerToken) {
      payment = getPaymentByTracker(trackerToken)
    }

    if (!payment) {
      console.warn('Webhook: no matching payment found for tracker:', trackerToken)
      recordEvent(providerEventId, eventType, JSON.stringify({ warning: 'no matching payment' }))
      return res.status(200).send('No matching payment — event recorded')
    }

    // Process in a transaction
    runTransaction(() => {
      // Determine payment status from event
      const isSuccessful = eventType.includes('success') || eventType.includes('completed') || eventType.includes('paid') ||
                           event?.data?.status === 'succeeded' || event?.data?.status === 'completed'

      const isFailed = eventType.includes('fail') || eventType.includes('declined') ||
                       event?.data?.status === 'failed' || event?.data?.status === 'declined'

      if (isSuccessful) {
        // Update payment record
        updatePayment(payment.id, {
          status: 'succeeded',
          provider_payment_id: paymentId || null,
        })

        // Update subscription
        updateSubscription(payment.user_id, {
          status: 'active',
          plan_id: payment.plan_id || 'free',
          current_period_start: new Date().toISOString(),
          current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          cancel_at_period_end: 0,
        })

        // Allocate credits
        const plan = getServerPlan(payment.plan_id || 'free')
        if (plan) {
          upsertCreditAccount(payment.user_id, payment.plan_id || 'free', plan.generations)
          addCreditTransaction(payment.user_id, plan.generations, 'grant', `Subscription to ${plan.name} plan`)
        }
      } else if (isFailed) {
        updatePayment(payment.id, { status: 'failed' })
        updateSubscription(payment.user_id, { status: 'failed' })
      }

      // Record the event (idempotency)
      recordEvent(providerEventId, eventType, JSON.stringify({ tracker: trackerToken, payment_id: paymentId }))
    })

    console.log('Webhook processed:', eventType, 'for tracker:', trackerToken)
    res.status(200).send('OK')
  } catch (error: any) {
    console.error('Webhook error:', error.message)
    res.status(500).send('Webhook processing error')
  }
})

// ============ Subscription Status ============
app.get('/api/subscription/:userId', (req, res) => {
  try {
    const { userId } = req.params
    const sub = getSubscriptionByUserId(userId)
    const creditAccount = getCreditAccount(userId)

    if (!sub) {
      return res.json({
        planId: 'free',
        status: 'active',
        currentPeriodEnd: null,
        generationsUsed: 0,
        generationsLimit: 3,
      })
    }

    const plan = getServerPlan(sub.plan_id)
    const generationsLimit = plan?.generations || 3
    const balance = creditAccount?.balance ?? generationsLimit

    // Calculate usage (limit - remaining balance = used)
    const generationsUsed = Math.max(0, generationsLimit - balance)

    res.json({
      planId: sub.plan_id,
      status: sub.status,
      currentPeriodEnd: sub.current_period_end,
      cancelAtPeriodEnd: Boolean(sub.cancel_at_period_end),
      generationsUsed,
      generationsLimit,
    })
  } catch (error: any) {
    console.error('Subscription fetch error:', error.message)
    res.status(500).json({ error: 'Failed to fetch subscription status.' })
  }
})

// ============ Cancel Subscription ============
app.post('/api/subscription/:userId/cancel', (req, res) => {
  try {
    const { userId } = req.params
    updateSubscription(userId, {
      status: 'cancelled',
      cancel_at_period_end: 1,
    })
    res.json({ success: true, message: 'Subscription will be cancelled at the end of the current period.' })
  } catch (error: any) {
    console.error('Cancel error:', error.message)
    res.status(500).json({ error: 'Failed to cancel subscription.' })
  }
})

// ============ Payment History ============
app.get('/api/payments/:userId', (req, res) => {
  try {
    const { userId } = req.params
    const payments = getPaymentsByUserId(userId)
    res.json(payments.map(p => ({
      id: p.id,
      amount: p.amount,
      currency: p.currency,
      status: p.status,
      planId: p.plan_id,
      date: p.created_at,
    })))
  } catch (error: any) {
    console.error('Payment history error:', error.message)
    res.status(500).json({ error: 'Failed to fetch payment history.' })
  }
})

// ============ Payment Status Check ============
app.get('/api/payment-status/:tracker', async (req, res) => {
  try {
    const { tracker } = req.params
    const payment = getPaymentByTracker(tracker)

    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' })
    }

    // If we have a Safepay config, also check the live status
    if (safepayConfigured()) {
      try {
        const safepayStatus = await getPaymentStatus(tracker)
        const status = safepayStatus?.data?.status || safepayStatus?.data?.state

        // If Safepay shows success but our DB doesn't, update it
        if (status && (status.includes('success') || status.includes('completed') || status === 'PAID' || status === 'SUCCEEDED')) {
          if (payment.status !== 'succeeded') {
            runTransaction(() => {
              updatePayment(payment.id, { status: 'succeeded' })
              updateSubscription(payment.user_id, {
                status: 'active',
                plan_id: payment.plan_id || 'free',
                current_period_start: new Date().toISOString(),
                current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
              })
              const plan = getServerPlan(payment.plan_id || 'free')
              if (plan) {
                upsertCreditAccount(payment.user_id, payment.plan_id || 'free', plan.generations)
                addCreditTransaction(payment.user_id, plan.generations, 'grant', `Subscription to ${plan.name} plan`)
              }
            })
            return res.json({ status: 'succeeded' })
          }
        }
      } catch (e) {
        // Fall through to return DB status
      }
    }

    res.json({ status: payment.status, planId: payment.plan_id })
  } catch (error: any) {
    console.error('Payment status error:', error.message)
    res.status(500).json({ error: 'Failed to check payment status.' })
  }
})

// ============ Catch-all: serve index.html for SPA routes ============
app.get('*', (_req, res) => {
  res.sendFile('index.html', { root: 'dist' })
})

app.listen(PORT, () => {
  console.log(`AI STUDIO server running on port ${PORT}`)
  console.log(`Safepay: ${safepayConfigured() ? 'configured (' + (process.env.SAFEPAY_ENVIRONMENT || 'sandbox') + ')' : 'NOT configured'}`)
})
