import { useState, useCallback, useEffect, lazy, Suspense } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { usePerformance } from './hooks/usePerformance'
import { UserProvider, useUser } from './context/UserContext'
import { createCreativeBrief } from './lib/ai/orchestrator'
import { canGenerate } from './lib/entitlements'
import Nav from './components/Nav'
import Hero from './components/Hero'
import CreativeBrief from './components/CreativeBrief'
import Generation from './components/Generation'
import Result from './components/Result'
import ScrollSections from './components/ScrollSections'
import Footer from './components/Footer'
import PricingPage from './components/PricingPage'
import PaymentStatus from './components/PaymentStatus'

const Scene3D = lazy(() => import('./components/Scene3D'))

export type AppState = 'hero' | 'parsing' | 'brief' | 'generating' | 'result'
export type Page = 'home' | 'pricing' | 'payment-status'

export interface ParsedBrief {
  product: string
  platform: string
  format: string
  duration: string
  tone: string
  hook: string
  cta: string
  imageUrl: string
  prompt: string
  usedAI: boolean
  audience?: string
  visualDirection?: string
  scriptOutline?: string[]
}

type PaymentState = 'processing' | 'success' | 'cancelled' | 'failed'

const MARBLE_URL = 'https://media.base44.com/images/public/6a82dc427169726a6c37f7ba/1e17548bb_generated_image.png'

const PARSING_MESSAGES = [
  'Understanding your request...',
  'Analyzing the product...',
  'Crafting the creative brief...',
  'Finding the right hook...',
]

function AppContent() {
  const [page, setPage] = useState<Page>('home')
  const [appState, setAppState] = useState<AppState>('hero')
  const [brief, setBrief] = useState<ParsedBrief | null>(null)
  const [videoUrl, setVideoUrl] = useState<string | null>(null)
  const [sceneIntensity, setSceneIntensity] = useState(0)
  const [parsingMsg, setParsingMsg] = useState(0)
  const [limitMessage, setLimitMessage] = useState<string | null>(null)
  const [paymentState, setPaymentState] = useState<PaymentState>('processing')
  const [paymentTracker, setPaymentTracker] = useState<string | undefined>(undefined)
  const perf = usePerformance()
  const { user, incrementUsage, refreshSubscription } = useUser()

  // Check URL params on mount for payment redirect
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const tracker = params.get('tracker')
    const cancelled = params.get('cancelled')

    if (tracker) {
      setPaymentTracker(tracker)
      setPaymentState('processing')
      setPage('payment-status')
      // Try to refresh subscription from server
      if (user) {
        refreshSubscription()
      }
    } else if (cancelled) {
      setPaymentState('cancelled')
      setPage('payment-status')
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Parse prompt using AI orchestrator (Groq for text, Pollinations for images)
  const handlePromptSubmit = useCallback(async (prompt: string) => {
    setAppState('parsing')
    setSceneIntensity(2)
    setParsingMsg(0)

    const result = await createCreativeBrief(prompt)

    const parsed: ParsedBrief = {
      product: result.brief.product,
      platform: result.brief.platform,
      format: result.brief.format,
      duration: result.brief.duration,
      tone: result.brief.tone,
      hook: result.brief.hook,
      cta: result.brief.cta,
      imageUrl: result.imageUrl,
      prompt,
      usedAI: result.usedAI,
      audience: result.brief.audience,
      visualDirection: result.brief.visualDirection,
      scriptOutline: result.brief.scriptOutline,
    }

    setBrief(parsed)
    setAppState('brief')
    setSceneIntensity(1)
  }, [])

  // Check entitlements before generating
  const handleGenerate = useCallback(() => {
    const entitlement = canGenerate(user)
    if (!entitlement.allowed) {
      setLimitMessage(entitlement.reason || 'You have reached your generation limit.')
      return
    }
    setAppState('generating')
    setSceneIntensity(4)
    incrementUsage()
  }, [user, incrementUsage])

  // Called when video composition is complete
  const handleVideoComplete = useCallback((url: string) => {
    setVideoUrl(url)
    setAppState('result')
    setSceneIntensity(0.5)
  }, [])

  const handleNewAd = useCallback(() => {
    setAppState('hero')
    setBrief(null)
    setVideoUrl(null)
    setLimitMessage(null)
    setSceneIntensity(0)
  }, [])

  const handleNavigate = useCallback((target: string) => {
    if (target === 'pricing') {
      setPage('pricing')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      setPage('home')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [])

  const handleBackFromPayment = useCallback(() => {
    setPage('home')
    setAppState('hero')
    setPaymentTracker(undefined)
    setPaymentState('processing')
    // Clean URL
    window.history.replaceState({}, '', window.location.pathname)
  }, [])

  useEffect(() => {
    if (appState !== 'parsing') return
    const interval = setInterval(() => {
      setParsingMsg((prev) => Math.min(prev + 1, PARSING_MESSAGES.length - 1))
    }, 700)
    return () => clearInterval(interval)
  }, [appState])

  return (
    <div className="relative min-h-screen bg-bg text-text overflow-hidden">
      <div className="fixed inset-0 z-0 pointer-events-none">
        {perf === 'low' ? (
          <div className="absolute inset-0" style={{
            background: 'radial-gradient(ellipse at 70% 50%, rgba(194,107,78,0.08) 0%, transparent 50%), radial-gradient(ellipse at 30% 30%, rgba(91,122,158,0.05) 0%, transparent 50%), #08080A',
          }} />
        ) : (
          <Suspense fallback={<div className="absolute inset-0" style={{ background: '#08080A' }} />}>
            <Scene3D sceneIntensity={sceneIntensity} perf={perf} />
          </Suspense>
        )}
      </div>

      <div className="relative z-10">
        <Nav onNavigate={handleNavigate} showUsage={page === 'home' && appState === 'hero'} onUpgrade={() => handleNavigate('pricing')} />

        {page === 'payment-status' ? (
          <PaymentStatus
            tracker={paymentTracker}
            state={paymentState}
            userId={user?.id}
            perf={perf}
            onBackHome={handleBackFromPayment}
          />
        ) : page === 'pricing' ? (
          <PricingPage perf={perf} onNavigate={handleNavigate} />
        ) : (
          <main>
            <AnimatePresence mode="wait">
              {appState === 'hero' && (
                <Hero key="hero" onPromptSubmit={handlePromptSubmit} marbleUrl={MARBLE_URL} perf={perf} />
              )}
              {appState === 'parsing' && (
                <motion.div
                  key="parsing"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="min-h-screen flex items-center justify-center pt-24"
                >
                  <div className="text-center">
                    <div className="w-20 h-20 mx-auto mb-8 rounded-full bg-accent animate-orb" />
                    <motion.p
                      key={parsingMsg}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-text text-base"
                    >
                      {PARSING_MESSAGES[parsingMsg]}
                    </motion.p>
                    <p className="text-muted text-xs mt-2">AI Studio is thinking</p>
                  </div>
                </motion.div>
              )}
              {appState === 'brief' && brief && (
                <CreativeBrief key="brief" brief={brief} onGenerate={handleGenerate} onBack={() => setAppState('hero')} perf={perf} />
              )}
            </AnimatePresence>

            <AnimatePresence>
              {appState === 'generating' && brief && (
                <Generation
                  key="generation"
                  brief={brief}
                  onComplete={handleVideoComplete}
                  perf={perf}
                />
              )}
            </AnimatePresence>

            <AnimatePresence mode="wait">
              {appState === 'result' && brief && videoUrl && (
                <Result key="result" brief={brief} videoUrl={videoUrl} onNewAd={handleNewAd} perf={perf} />
              )}
            </AnimatePresence>

            {/* Limit reached message */}
            <AnimatePresence>
              {limitMessage && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-[100] flex items-center justify-center glass-strong"
                >
                  <div className="text-center max-w-md mx-auto px-6">
                    <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-destructive/10 flex items-center justify-center">
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-destructive">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                      </svg>
                    </div>
                    <h3 className="text-xl font-light mb-2">Generation limit reached</h3>
                    <p className="text-muted text-sm mb-6">{limitMessage}</p>
                    <div className="flex gap-3 justify-center">
                      <button onClick={() => handleNavigate('pricing')} className="bg-accent hover:bg-[#d4775a] text-white text-sm font-medium px-5 py-2.5 rounded-xl transition-all duration-300 active:scale-95">
                        Upgrade
                      </button>
                      <button onClick={() => setLimitMessage(null)} className="glass text-text text-sm px-5 py-2.5 rounded-xl border border-border active:scale-95">
                        Go back
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {appState === 'hero' && <ScrollSections perf={perf} onNavigate={handleNavigate} />}
          </main>
        )}

        <Footer perf={perf} />
      </div>
    </div>
  )
}

export default function App() {
  return (
    <UserProvider>
      <AppContent />
    </UserProvider>
  )
}
