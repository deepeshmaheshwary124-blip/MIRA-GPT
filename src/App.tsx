import { useState, useCallback, useEffect, lazy, Suspense } from 'react'
import { AnimatePresence } from 'framer-motion'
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
import { motion } from 'framer-motion'

const Scene3D = lazy(() => import('./components/Scene3D'))

export type AppState = 'hero' | 'parsing' | 'brief' | 'generating' | 'result'
export type Page = 'home' | 'pricing'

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
}

const IMAGE_URLS = {
  coffee: 'https://media.base44.com/images/public/6a82dc427169726a6c37f7ba/9f0d9b34a_generated_image.png',
  perfume: 'https://media.base44.com/images/public/6a82dc427169726a6c37f7ba/6b179867b_generated_image.png',
  sneaker: 'https://media.base44.com/images/public/6a82dc427169726a6c37f7ba/e865306d4_generated_image.png',
}

const MARBLE_URL = 'https://media.base44.com/images/public/6a82dc427169726a6c37f7ba/1e17548bb_generated_image.png'

function getImageUrl(product: string): string {
  const p = product.toLowerCase()
  if (p.includes('coffee') || p.includes('latte') || p.includes('cafe')) return IMAGE_URLS.coffee
  if (p.includes('sneaker') || p.includes('shoe') || p.includes('fashion')) return IMAGE_URLS.sneaker
  if (p.includes('perfume') || p.includes('fragrance') || p.includes('scent')) return IMAGE_URLS.perfume
  if (p.includes('skin') || p.includes('beauty')) return IMAGE_URLS.coffee
  return IMAGE_URLS.coffee
}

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
  const [sceneIntensity, setSceneIntensity] = useState(0)
  const [parsingMsg, setParsingMsg] = useState(0)
  const [limitMessage, setLimitMessage] = useState<string | null>(null)
  const perf = usePerformance()
  const { user, incrementUsage } = useUser()

  // Parse prompt using AI orchestrator (Gemini when configured, fallback otherwise)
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
      imageUrl: getImageUrl(result.brief.product),
      prompt,
      usedAI: result.usedAI,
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

  const handleNewAd = useCallback(() => {
    setAppState('hero')
    setBrief(null)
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

  // Auto-advance parsing messages
  useEffect(() => {
    if (appState !== 'parsing') return
    const interval = setInterval(() => {
      setParsingMsg((prev) => Math.min(prev + 1, PARSING_MESSAGES.length - 1))
    }, 700)
    return () => clearInterval(interval)
  }, [appState])

  // Auto-complete generation
  useEffect(() => {
    if (appState === 'generating') {
      const timer = setTimeout(() => {
        setAppState('result')
        setSceneIntensity(0.5)
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [appState])

  return (
    <div className="relative min-h-screen bg-bg text-text overflow-hidden">
      {/* 3D Scene */}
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

      {/* Content */}
      <div className="relative z-10">
        <Nav onNavigate={handleNavigate} showUsage={page === 'home' && appState === 'hero'} onUpgrade={() => handleNavigate('pricing')} />

        {page === 'pricing' ? (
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
              {appState === 'generating' && <Generation key="generation" perf={perf} />}
            </AnimatePresence>

            <AnimatePresence mode="wait">
              {appState === 'result' && brief && (
                <Result key="result" brief={brief} onNewAd={handleNewAd} perf={perf} />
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

            {appState === 'hero' && (
              <ScrollSections perf={perf} onNavigate={handleNavigate} />
            )}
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
