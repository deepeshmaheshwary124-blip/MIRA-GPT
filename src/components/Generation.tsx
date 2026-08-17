import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { composeVideoAd } from '../lib/video/composer'
import { playNarration } from '../lib/audio/tts'
import type { ParsedBrief } from '../App'
import type { PerfLevel } from '../hooks/usePerformance'

interface GenerationProps {
  brief: ParsedBrief
  onComplete: (videoUrl: string) => void
  perf?: PerfLevel
}

const GENERATION_MESSAGES = [
  'Understanding the brief...',
  'Directing the first scene...',
  'Composing the visual...',
  'Generating voiceover...',
  'Adding background music...',
  'Polishing the creative...',
  'Almost there...',
]

export default function Generation({ brief, onComplete, perf = 'high' }: GenerationProps) {
  const [progress, setProgress] = useState(0)
  const [message, setMessage] = useState(0)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const blur = perf === 'high' ? 8 : 0

  useEffect(() => {
    let cancelled = false
    const duration = parseInt(brief.duration) || 15

    // Start narration during video composition
    const narrationText = `${brief.hook}. ${brief.product}. ${brief.cta}`
    const narration = playNarration(narrationText)

    // Start video composition
    composeVideoAd(
      {
        imageUrl: brief.imageUrl,
        hook: brief.hook,
        cta: brief.cta,
        product: brief.product,
        tone: brief.tone,
        format: brief.format,
        duration,
        narrationText,
      },
      (p) => {
        if (!cancelled) {
          setProgress(p)
          setMessage(Math.min(Math.floor(p * GENERATION_MESSAGES.length), GENERATION_MESSAGES.length - 1))
        }
      },
      (canvas) => {
        if (!cancelled && canvasRef.current) {
          const ctx = canvasRef.current.getContext('2d')
          if (ctx) {
            ctx.drawImage(canvas, 0, 0, canvasRef.current.width, canvasRef.current.height)
          }
        }
      }
    )
      .then((result) => {
        if (!cancelled) {
          onComplete(result.videoUrl)
        }
      })
      .catch((err) => {
        console.error('Video composition failed:', err)
        if (!cancelled) {
          // Fallback: pass the image URL as "video" so Result can still show something
          onComplete(brief.imageUrl)
        }
      })

    return () => {
      cancelled = true
      narration.audio.pause()
    }
  }, [brief, onComplete])

  return (
    <motion.div
      initial={{ opacity: 0, filter: `blur(${blur}px)` }}
      animate={{ opacity: 1, filter: 'blur(0px)' }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      className="min-h-screen flex items-center justify-center pt-24 px-5"
    >
      <div className="max-w-sm w-full text-center">
        {/* Live preview canvas */}
        <div className="relative mx-auto mb-8" style={{ maxWidth: '260px' }}>
          <canvas
            ref={canvasRef}
            width={270}
            height={480}
            className="rounded-2xl glass"
            style={{ aspectRatio: '9/16', width: '100%', background: '#08080A' }}
          />
          <div className="absolute inset-0 rounded-2xl ring-1 ring-[rgba(255,255,255,0.06)] pointer-events-none" />

          {/* Live badge */}
          <div className="absolute top-3 left-3 flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            <span className="text-xs text-accent tracking-wider uppercase">Composing</span>
          </div>
        </div>

        {/* Progress message */}
        <motion.p
          key={message}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-text text-base"
        >
          {GENERATION_MESSAGES[message]}
        </motion.p>

        {/* Progress bar */}
        <div className="mt-6 mx-auto max-w-xs h-1 rounded-full bg-surface overflow-hidden">
          <motion.div
            animate={{ width: `${progress * 100}%` }}
            transition={{ duration: 0.3 }}
            className="h-full bg-accent rounded-full"
          />
        </div>
        <p className="text-muted text-xs mt-2">{Math.round(progress * 100)}%</p>

        {/* Narration indicator */}
        <div className="mt-4 flex items-center justify-center gap-2">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted">
            <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z" />
            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
            <line x1="12" y1="19" x2="12" y2="23" />
          </svg>
          <span className="text-xs text-muted">Narration playing</span>
        </div>
      </div>
    </motion.div>
  )
}
