/**
 * SQLite Database Setup
 * Uses better-sqlite3 for synchronous, simple database operations
 */
import Database from 'better-sqlite3'
import { mkdirSync } from 'fs'
import { join, dirname } from 'path'
import { randomUUID } from 'crypto'

const DB_PATH = join(__dirname, 'data', 'aistudio.db')

// Ensure directory exists
mkdirSync(dirname(DB_PATH), { recursive: true })

const db = new Database(DB_PATH)

// Enable WAL mode and foreign keys
db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS subscriptions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    provider TEXT NOT NULL DEFAULT 'safepay',
    provider_customer_id TEXT,
    provider_subscription_id TEXT,
    plan_id TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'incomplete',
    current_period_start TEXT,
    current_period_end TEXT,
    cancel_at_period_end INTEGER DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON subscriptions(user_id);
  CREATE UNIQUE INDEX IF NOT EXISTS idx_subscriptions_provider_sub ON subscriptions(provider_subscription_id) WHERE provider_subscription_id IS NOT NULL;

  CREATE TABLE IF NOT EXISTS payments (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    provider TEXT NOT NULL DEFAULT 'safepay',
    provider_payment_id TEXT,
    tracker_token TEXT,
    amount INTEGER NOT NULL,
    currency TEXT NOT NULL DEFAULT 'USD',
    status TEXT NOT NULL DEFAULT 'pending',
    plan_id TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_payments_user_id ON payments(user_id);
  CREATE UNIQUE INDEX IF NOT EXISTS idx_payments_provider_pay ON payments(provider_payment_id) WHERE provider_payment_id IS NOT NULL;
  CREATE INDEX IF NOT EXISTS idx_payments_tracker ON payments(tracker_token);

  CREATE TABLE IF NOT EXISTS payment_events (
    id TEXT PRIMARY KEY,
    provider TEXT NOT NULL DEFAULT 'safepay',
    provider_event_id TEXT UNIQUE,
    event_type TEXT,
    processed_at TEXT,
    payload_metadata TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS credit_accounts (
    id TEXT PRIMARY KEY,
    user_id TEXT UNIQUE NOT NULL,
    balance INTEGER NOT NULL DEFAULT 0,
    plan_id TEXT NOT NULL DEFAULT 'free',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS credit_transactions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    amount INTEGER NOT NULL,
    type TEXT NOT NULL,
    description TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_credit_tx_user_id ON credit_transactions(user_id);
`)

// Helper functions
export function generateId(): string {
  return randomUUID()
}

// Subscription helpers
export interface SubscriptionRecord {
  id: string
  user_id: string
  provider: string
  provider_customer_id: string | null
  provider_subscription_id: string | null
  plan_id: string
  status: string
  current_period_start: string | null
  current_period_end: string | null
  cancel_at_period_end: number
  created_at: string
  updated_at: string
}

export function getSubscriptionByUserId(userId: string): SubscriptionRecord | undefined {
  return db.prepare('SELECT * FROM subscriptions WHERE user_id = ? ORDER BY updated_at DESC LIMIT 1').get(userId) as SubscriptionRecord | undefined
}

export function createSubscription(userId: string, planId: string): SubscriptionRecord {
  const id = generateId()
  db.prepare(`
    INSERT INTO subscriptions (id, user_id, plan_id, status)
    VALUES (?, ?, ?, 'incomplete')
  `).run(id, userId, planId)
  return getSubscriptionByUserId(userId)!
}

export function updateSubscription(userId: string, updates: Partial<SubscriptionRecord>): void {
  const sub = getSubscriptionByUserId(userId)
  if (!sub) return

  const fields = Object.keys(updates).filter(k => k !== 'id' && k !== 'user_id' && k !== 'created_at')
  if (fields.length === 0) return

  const setClause = fields.map(f => `${f} = @${f}`).join(', ')
  const params: any = { ...updates, updated_at: new Date().toISOString() }
  db.prepare(`UPDATE subscriptions SET ${setClause}, updated_at = @updated_at WHERE id = @id`).run({ ...params, id: sub.id })
}

// Payment helpers
export interface PaymentRecord {
  id: string
  user_id: string
  provider: string
  provider_payment_id: string | null
  tracker_token: string | null
  amount: number
  currency: string
  status: string
  plan_id: string | null
  created_at: string
  updated_at: string
}

export function createPayment(userId: string, planId: string, amount: number, currency: string, trackerToken: string): PaymentRecord {
  const id = generateId()
  db.prepare(`
    INSERT INTO payments (id, user_id, plan_id, amount, currency, status, tracker_token)
    VALUES (?, ?, ?, ?, ?, 'pending', ?)
  `).run(id, userId, planId, amount, currency, trackerToken)
  return db.prepare('SELECT * FROM payments WHERE id = ?').get(id) as PaymentRecord
}

export function getPaymentByTracker(trackerToken: string): PaymentRecord | undefined {
  return db.prepare('SELECT * FROM payments WHERE tracker_token = ?').get(trackerToken) as PaymentRecord | undefined
}

export function updatePayment(paymentId: string, updates: Partial<PaymentRecord>): void {
  const fields = Object.keys(updates).filter(k => k !== 'id' && k !== 'created_at')
  if (fields.length === 0) return
  const setClause = fields.map(f => `${f} = @${f}`).join(', ')
  const params: any = { ...updates, updated_at: new Date().toISOString() }
  db.prepare(`UPDATE payments SET ${setClause}, updated_at = @updated_at WHERE id = @id`).run({ ...params, id: paymentId })
}

export function getPaymentsByUserId(userId: string): PaymentRecord[] {
  return db.prepare('SELECT * FROM payments WHERE user_id = ? ORDER BY created_at DESC').all(userId) as PaymentRecord[]
}

// Payment event helpers (idempotency)
export function isEventProcessed(providerEventId: string): boolean {
  const row = db.prepare('SELECT 1 FROM payment_events WHERE provider_event_id = ?').get(providerEventId)
  return Boolean(row)
}

export function recordEvent(providerEventId: string, eventType: string, metadata?: string): void {
  const id = generateId()
  db.prepare(`
    INSERT INTO payment_events (id, provider_event_id, event_type, processed_at, payload_metadata)
    VALUES (?, ?, ?, datetime('now'), ?)
  `).run(id, providerEventId, eventType, metadata || null)
}

// Credit helpers
export function getCreditAccount(userId: string): { balance: number; plan_id: string } | undefined {
  return db.prepare('SELECT balance, plan_id FROM credit_accounts WHERE user_id = ?').get(userId) as { balance: number; plan_id: string } | undefined
}

export function upsertCreditAccount(userId: string, planId: string, balance: number): void {
  db.prepare(`
    INSERT INTO credit_accounts (id, user_id, balance, plan_id)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(user_id) DO UPDATE SET balance = excluded.balance, plan_id = excluded.plan_id, updated_at = datetime('now')
  `).run(generateId(), userId, balance, planId)
}

export function addCreditTransaction(userId: string, amount: number, type: string, description: string): void {
  db.prepare(`
    INSERT INTO credit_transactions (id, user_id, amount, type, description)
    VALUES (?, ?, ?, ?, ?)
  `).run(generateId(), userId, amount, type, description)
}

// Run a function inside a transaction
export function runTransaction<T>(fn: () => T): T {
  return db.transaction(fn)()
}

export { db }
