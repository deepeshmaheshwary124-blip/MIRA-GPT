import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import type { PerfLevel } from '../hooks/usePerformance'

interface HeroProps {
  onPromptSubmit: (prompt: string) => void
  marbleUrl: string
  perf?: PerfLevel
}

const PLACEHOLDERS = [
  'A cozy coffee brand for cold mornings...',
  'Luxury perfume inspired by midnight rain...',
  'Fresh skincare serum for morning glow...',
  'Street sneakers for the bold and restless...',
  'A craft beer for summer rooftops...',
]

const SUGGESTIONS = [
  'Coffee for cold mornings',
  'Luxury midnight perfume',
  'Skincare serum for morning glow',
  'Bold street sneakers',
]

export default function Hero({ onPromptSubmit, marbleUrl, perf = 'high' }: HeroProps) {
  const [prompt, setPrompt] = useState('')
  const [placeholderIdx, setPlaceholderIdx] = useState(0)
  const [showPlaceholder, setShowPlaceholder] = useState(true)
  const inputRef = useRef<HTMLInputElement>(null)

  const blur = perf === 'high' ? 10 : perf === 'medium' ? 4 : 0
  const blurLarge = perf === 'high' ? 20 : perf === 'medium' ? 8 : 0
  const dur = perf === 'low' ? 0.4 : 0.8
  const ease = [0.16, 1, 0.3, 1] as const

  useEffect(() => {
    if (prompt) {
      setShowPlaceholder(false)
      return
    }
    const interval = setInterval(() => {
      setPlaceholderIdx((prev) => (prev + 1) % PLACEHOLDERS.length)
    }, 3500)
    return () => clearInterval(interval)
  }, [prompt])

  const handleSubmit = () => {
    const value = prompt.trim() || PLACEHOLDERS[placeholderIdx]
    onPromptSubmit(value)
  }

  const handleSuggestion = (suggestion: string) => {
    setPrompt(suggestion)
    inputRef.current?.focus()
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 30, filter: `blur(${blur}px)` }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      exit={{ opacity: 0, y: -20, filter: `blur(${blur}px)` }}
      transition={{ duration: dur, ease }}
      className="relative min-h-screen flex items-center justify-center px-5 sm:px-8 pt-24 pb-16"
    >
      <div className="max-w-7xl w-full mx-auto grid lg:grid-cols-[1fr_0.9fr] gap-8 lg:gap-12 items-center">
        <div className="relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20, filter: `blur(${blur}px)` }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ delay: 0.2, duration: dur, ease }}
            className="flex items-center gap-3 mb-6 sm:mb-8"
          >
            <div className="w-8 h-px bg-accent/60" />
            <span className="text-xs font-medium tracking-[0.25em] text-muted uppercase">
              AI Advertising Studio
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30, filter: `blur(${blurLarge}px)` }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ delay: 0.35, duration: dur + 0.2, ease }}
            className="text-4xl sm:text-6xl lg:text-7xl font-light leading-[1.05] tracking-tight text-balance"
          >
            One prompt.
            <br />
            <span className="italic font-extralight text-accent">Any ad.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20, filter: `blur(${blur}px)` }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ delay: 0.5, duration: dur, ease }}
            className="mt-5 sm:mt-6 text-base sm:text-lg text-muted leading-relaxed max-w-md"
          >
            Describe your product in a sentence. Get a complete ad creative —
            concept, format, hook, and visual — in seconds.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 24, filter: `blur(${blur}px)` }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ delay: 0.65, duration: dur + 0.1, ease }}
            className="mt-8 sm:mt-10"
          >
            <div className="glass rounded-2xl p-2 flex items-center gap-2">
              <div className="flex-1 relative">
                <input
                  ref={inputRef}
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                  className="w-full bg-transparent px-4 py-3 text-text outline-none text-base"
                  autoComplete="off"
                />
                {showPlaceholder && !prompt && (
                  <motion.span
                    key={placeholderIdx}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4 }}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-muted pointer-events-none text-base"
                  >
                    {PLACEHOLDERS[placeholderIdx]}
                  </motion.span>
                )}
              </div>
              <button
                onClick={handleSubmit}
                className="bg-accent hover:bg-[#d4775a] text-bg font-medium text-sm px-5 sm:px-6 py-3 rounded-xl transition-all duration-300 whitespace-nowrap active:scale-95"
              >
                Create Ad
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {SUGGESTIONS.map((suggestion, i) => (
                <motion.button
                  key={suggestion}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 + i * 0.08, duration: 0.5 }}
                  onClick={() => handleSuggestion(suggestion)}
                  className="text-xs text-muted hover:text-text border border-border hover:border-[rgba(255,255,255,0.12)] rounded-full px-3.5 py-1.5 transition-all duration-300 active:scale-95"
                >
                  {suggestion}
                </motion.button>
              ))}
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9, filter: `blur(${blurLarge}px)` }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          transition={{ delay: 0.4, duration: dur + 0.6, ease }}
          className="relative hidden lg:block"
        >
          <div className="relative aspect-[3/4] w-full">
            <div className="absolute inset-0 radial-fade animate-breathe">
              <img
                src={marbleUrl}
                alt="Marble sculpture"
                loading="eager"
                className="w-full h-full object-cover rounded-2xl"
              />
            </div>
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-t from-bg via-transparent to-transparent" />
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 1 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 text-muted text-xs tracking-widest uppercase flex flex-col items-center gap-2"
      >
        <span>Scroll</span>
        <div className="w-px h-8 bg-gradient-to-b from-muted/50 to-transparent" />
      </motion.div>
    </motion.section>
  )
}
