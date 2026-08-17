# Safepay Payment Integration Setup

This guide explains how to configure Safepay payments for AI STUDIO.

## 1. Create a Safepay Merchant Account

1. Go to [https://getsafepay.com](https://getsafepay.com)
2. Sign up for a merchant account
3. Complete the verification process

## 2. Get Your API Credentials

You need two keys:

- **API Key** (public) — used to identify your merchant account
- **Secret Key** (secret) — used for server-side API authentication

### Sandbox (test mode):
1. Go to [https://sandbox.dashboard.getsafepay.com](https://sandbox.dashboard.getsafepay.com)
2. Navigate to Settings → API Keys
3. Copy your **API Key** and **Secret Key**

### Live (production):
1. Go to [https://dashboard.getsafepay.com](https://dashboard.getsafepay.com)
2. Navigate to Settings → API Keys
3. Copy your **API Key** and **Secret Key**

## 3. Configure Environment Variables

Create a `.env.local` file in the `ai-studio/` directory (this file is gitignored):

```bash
# Copy the example file
cp .env.example .env.local

# Edit .env.local with your credentials
```

Fill in these variables:

```
SAFEPAY_API_KEY=your_api_key_here
SAFEPAY_SECRET_KEY=your_secret_key_here
SAFEPAY_ENVIRONMENT=sandbox          # "sandbox" for testing, "production" for live
SAFEPAY_WEBHOOK_SECRET=your_webhook_secret_here
VITE_API_URL=/api
VITE_SAFEPAY_ENVIRONMENT=sandbox      # Must match SAFEPAY_ENVIRONMENT
APP_URL=http://localhost:5173         # Your app URL for Safepay redirects
```

## 4. Configure the Webhook URL

1. Go to your Safepay Dashboard (sandbox or live)
2. Navigate to Settings → Webhooks
3. Add a new webhook endpoint URL:
   - **Local development:** Use a tunnel like ngrok: `https://your-tunnel.ngrok.io/api/webhooks/safepay`
   - **Production:** `https://yourdomain.com/api/webhooks/safepay`
4. Copy the **Webhook Secret** provided by Safepay
5. Add it to your `.env.local` as `SAFEPAY_WEBHOOK_SECRET`

## 5. Install Dependencies

```bash
cd ai-studio
npm install
```

This installs both frontend and server dependencies (express, better-sqlite3, zod, cors).

## 6. Run Locally

You need two processes running:

### Option A: Run both together (recommended)
```bash
npm run dev:all
```

This starts:
- Vite dev server on `http://localhost:5173`
- Express API server on `http://localhost:3001`

### Option B: Run separately
```bash
# Terminal 1 — Frontend
npm run dev

# Terminal 2 — Backend
npm run server
```

The Vite dev server automatically proxies `/api/*` requests to the Express server.

## 7. Test a Payment

1. Open `http://localhost:5173` in your browser
2. Navigate to Pricing
3. Click "Upgrade" on the Creator or Pro plan
4. You'll be redirected to Safepay's hosted checkout page
5. Enter sandbox test card details (available in Safepay's sandbox dashboard)
6. Complete the payment
7. You'll be redirected back to AI STUDIO
8. The app shows "Your payment is being confirmed" while polling
9. Once the webhook confirms, it shows "You're now on Creator"

## 8. Verify the Webhook

1. After making a test payment, check the server console logs
2. You should see: `Webhook processed: [event_type] for tracker: [tracker_token]`
3. If the webhook doesn't arrive, verify your webhook URL is accessible
4. For local development, use ngrok to expose your server:
   ```bash
   ngrok http 3001
   ```
   Then set the ngrok URL in your Safepay dashboard webhook settings

## 9. Switch to Production

When ready to go live:

1. Update `.env.local`:
   ```
   SAFEPAY_ENVIRONMENT=production
   SAFEPAY_API_KEY=your_live_api_key
   SAFEPAY_SECRET_KEY=your_live_secret_key
   SAFEPAY_WEBHOOK_SECRET=your_live_webhook_secret
   VITE_SAFEPAY_ENVIRONMENT=production
   APP_URL=https://yourdomain.com
   ```

2. Build and run:
   ```bash
   npm run build:all
   npm start
   ```

3. The Express server serves both the API and the built frontend on port 3001

## Architecture

```
ai-studio/
  src/                  # Vite frontend (React + TypeScript)
    lib/api.ts          # API client for backend calls
    config/plans.ts     # Plan configuration (shared with server)
    context/UserContext.tsx  # User state + checkout flow
    components/
      PricingPage.tsx   # Plan selection → Safepay checkout
      PaymentStatus.tsx # Success/cancel/processing page
      BillingSettings.tsx # Subscription management
  server/               # Express backend
    index.ts            # Express app with all routes
    safepay.ts          # Safepay API client
    db.ts               # SQLite database
    plan-config.ts      # Server-side plan config (authoritative)
    data/               # SQLite database files (gitignored)
  .env.example          # Environment variable placeholders
  .env.local            # Your actual credentials (gitignored)
```

## Security Notes

- Secret keys are NEVER exposed to the browser
- All Safepay API calls happen server-side
- Webhook signatures are verified using HMAC-SHA256
- Payment records are idempotent (duplicate webhooks don't double-charge)
- No card data is stored or logged
- All amounts are validated server-side

## What Remains to Configure

Before going live, you need:

1. ✅ Code is ready — all routes, webhook handler, database, and UI are implemented
2. ⬜ Safepay merchant account (sign up at getsafepay.com)
3. ⬜ API credentials (API Key + Secret Key from dashboard)
4. ⬜ Webhook URL configured in Safepay dashboard
5. ⬜ Webhook secret from Safepay dashboard
6. ⬜ Set environment variables in `.env.local`

Once you have the Safepay credentials, just fill in `.env.local` and the integration is live.
