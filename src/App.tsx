import { useState, useCallback, useEffect } from 'react'
import { AnimatePresence } from 'framer-motion'
import Scene3D from './components/Scene3D'
import Nav from './components/Nav'
import Hero from './components/Hero'
import CreativeBrief from './components/CreativeBrief'
import Generation from './components/Generation'
import Result from './components/Result'
import ScrollSections from './components/ScrollSections'
import Footer from './components/Footer'

export type AppState = 'hero' | 'brief' | 'generating' | 'result'

export interface ParsedBrief {
  product: string
  platform: string
  format: string
  duration: string
  tone: string
  hook: string
  cta: string
  imageKey: 'coffee' | 'perfume' | 'sneaker' | 'skincare'
  imageUrl: string
  prompt: string
}

interface PromptConfig {
  product: string
  platform: string
  format: string
  duration: string
  tone: string
  hook: string
  cta: string
  imageKey: ParsedBrief['imageKey']
  imageUrl: string
}

const IMAGE_URLS: Record<ParsedBrief['imageKey'], string> = {
  coffee:
    'https://media.base44.com/images/public/6a82dc427169726a6c37f7ba/9f0d9b34a_generated_image.png',
  perfume:
    'https://media.base44.com/images/public/6a82dc427169726a6c37f7ba/6b179867b_generated_image.png',
  sneaker:
    'https://media.base44.com/images/public/6a82dc427169726a6c37f7ba/e865306d4_generated_image.png',
  skincare: '',
}

const MARBLE_URL =
  'https://media.base44.com/images/public/6a82dc427169726a6c37f7ba/1e17548bb_generated_image.png'

const PROMPT_KEYWORDS: Record<string, PromptConfig> = {
  coffee: {
    product: 'Coffee',
    platform: 'Instagram',
    format: 'Reel',
    duration: '15s',
    tone: 'Warm, inviting, artisanal',
    hook: 'What if your morning ritual could feel like this?',
    cta: 'Brew yours today',
    imageKey: 'coffee',
    imageUrl: IMAGE_URLS.coffee,
  },
  skincare: {
    product: 'Skincare Serum',
    platform: 'TikTok',
    format: 'Video',
    duration: '20s',
    tone: 'Clean, clinical, aspirational',
    hook: 'Your skin is telling a story. Let\u2019s rewrite it.',
    cta: 'Start your ritual',
    imageKey: 'skincare',
    imageUrl: IMAGE_URLS.skincare,
  },
  sneaker: {
    product: 'Sneakers',
    platform: 'YouTube',
    format: 'Pre-roll',
    duration: '30s',
    tone: 'Bold, energetic, streetwise',
    hook: 'Every step is a statement.',
    cta: 'Drop available now',
    imageKey: 'sneaker',
    imageUrl: IMAGE_URLS.sneaker,
  },
  perfume: {
    product: 'Perfume',
    platform: 'Instagram',
    format: 'Story Ad',
    duration: '15s',
    tone: 'Sensual, mysterious, luxurious',
    hook: 'A scent that doesn\u2019t just linger. It haunts.',
    cta: 'Discover the essence',
    imageKey: 'perfume',
    imageUrl: IMAGE_URLS.perfume,
  },
}

function parsePrompt(prompt: string): ParsedBrief {
  const lower = prompt.toLowerCase()

  let match: PromptConfig | null = null

  if (lower.includes('coffee') || lower.includes('espresso') || lower.includes('latte') || lower.includes('cappuccino')) {
    match = PROMPT_KEYWORDS.coffee
  } else if (lower.includes('skin') || lower.includes('serum') || lower.includes('moistur') || lower.includes('beauty') || lower.includes('cream')) {
    match = PROMPT_KEYWORDS.skincare
  } else if (lower.includes('sneaker') || lower.includes('shoe') || lower.includes('trainer') || lower.includes('kick')) {
    match = PROMPT_KEYWORDS.sneaker
  } else if (lower.includes('perfume') || lower.includes('fragrance') || lower.includes('scent') || lower.includes('cologne') || lower.includes('parfum')) {
    match = PROMPT_KEYWORDS.perfume
  }

  // Default to coffee if no keyword matches
  if (!match) {
    match = PROMPT_KEYWORDS.coffee
  }

  return {
    product: match.product,
    platform: match.platform,
    format: match.format,
    duration: match.duration,
    tone: match.tone,
    hook: match.hook,
    cta: match.cta,
    imageKey: match.imageKey,
    imageUrl: match.imageUrl,
    prompt,
  }
}

export default function App() {
  const [appState, setAppState] = useState<AppState>('hero')
  const [brief, setBrief] = useState<ParsedBrief | null>(null)
  const [sceneIntensity, setSceneIntensity] = useState(0)

  const handlePromptSubmit = useCallback((prompt: string) => {
    const parsed = parsePrompt(prompt)
    setBrief(parsed)
    setAppState('brief')
    setSceneIntensity((prev) => Math.min(prev + 1, 5))
  }, [])

  const handleGenerate = useCallback(() => {
    setAppState('generating')
    setSceneIntensity((prev) => Math.min(prev + 2, 5))
  }, [])

  const handleGenerationComplete = useCallback(() => {
    setAppState('result')
  }, [])

  const handleNewAd = useCallback(() => {
    setAppState('hero')
    setBrief(null)
  }, [])

  useEffect(() => {
    if (appState === 'generating') {
      const timer = setTimeout(() => {
        handleGenerationComplete()
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [appState, handleGenerationComplete])

  return (
    <div className="relative min-h-screen bg-bg text-text overflow-hidden">
      {/* 3D Scene — fixed background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <Scene3D sceneIntensity={sceneIntensity} />
      </div>

      {/* Content layer */}
      <div className="relative z-10">
        <Nav />

        <main>
          <AnimatePresence mode="wait">
            {appState === 'hero' && (
              <Hero
                key="hero"
                onPromptSubmit={handlePromptSubmit}
                marbleUrl={MARBLE_URL}
              />
            )}
            {appState === 'brief' && brief && (
              <CreativeBrief
                key="brief"
                brief={brief}
                onGenerate={handleGenerate}
                onBack={() => setAppState('hero')}
              />
            )}
          </AnimatePresence>

          {/* Generation overlay — covers everything */}
          <AnimatePresence>
            {appState === 'generating' && <Generation key="generation" />}
          </AnimatePresence>

          {/* Result */}
          <AnimatePresence mode="wait">
            {appState === 'result' && brief && (
              <Result
                key="result"
                brief={brief}
                onNewAd={handleNewAd}
              />
            )}
          </AnimatePresence>
        </main>

        {/* Scroll sections only visible in hero state */}
        {appState === 'hero' && (
          <div id="scroll-sections">
            <ScrollSections />
          </div>
        )}

        <Footer />
      </div>
    </div>
  )
}
