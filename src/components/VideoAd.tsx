import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { CreativeBrief } from '../lib/ai/types'

interface VideoAdProps {
  keyframes: string[]
  brief: CreativeBrief
  onComplete?: () => void
}

type AdPhase = 'intro' | 'scene1' | 'scene2' | 'scene3' | 'cta'

const PHASE_DURATION: Record<AdPhase, number> = {
  intro: 2500,
  scene1: 3000,
  scene2: 3000,
  scene3: 3000,
  cta: 2000,
}

const PHASES: AdPhase[] = ['intro', 'scene1', 'scene2', 'scene3', 'cta']

/**
 * VideoAd — renders an animated "video ad" from AI-generated keyframes.
 * Uses Ken Burns effect (slow zoom + pan), crossfades, and text overlays
 * to create a cinematic ad that looks professionally filmed.
 */
export default function VideoAd({ keyframes, brief, onComplete }: VideoAdProps) {
  const [phaseIdx, setPhaseIdx] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const [progress, setProgress] = useState(0)
  const [loadedFrames, setLoadedFrames] = useState<Set<number>>(new Set())
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const phase = PHASES[phaseIdx]
  const totalDuration = PHASE_DURATION.intro + PHASE_DURATION.scene1 + PHASE_DURATION.scene2 + PHASE_DURATION.scene3 + PHASE_DURATION.cta

  // Preload keyframes
  useEffect(() => {
    keyframes.forEach((url, i) => {
      const img = new Image()
      img.onload = () => setLoadedFrames(prev => new Set(prev).add(i))
      img.src = url
    })
  }, [keyframes])

  // Phase progression
  useEffect(() => {
    if (!isPlaying) return
    if (phaseIdx >= PHASES.length) {
      onComplete?.()
      return
    }
    const currentPhase = PHASES[phaseIdx]
    timerRef.current = setTimeout(() => {
      setPhaseIdx(prev => prev + 1)
    }, PHASE_DURATION[currentPhase])
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [phaseIdx, isPlaying, onComplete])

  // Progress bar
  useEffect(() => {
    if (!isPlaying) return
    const elapsed = PHASES.slice(0, phaseIdx).reduce((sum, p) => sum + PHASE_DURATION[p], 0)
    const phaseElapsed = elapsed
    progressRef.current = setInterval(() => {
      const now = Date.now()
      const startTime = now - (Date.now() - phaseElapsed)
      const pct = Math.min(100, ((now - startTime) / totalDuration) * 100)
      setProgress(pct)
    }, 50)
    return () => {
      if (progressRef.current) clearInterval(progressRef.current)
    }
  }, [phaseIdx, isPlaying, totalDuration])

  const restart = useCallback(() => {
    setPhaseIdx(0)
    setProgress(0)
    setIsPlaying(true)
  }, [])

  // Ken Burns variants for each scene
  const kenBurnsVariants = [
    { scale: 1, x: 0, y: 0 },
    { scale: 1.15, x: '2%', y: '-1%' },
    { scale: 1.1, x: '-3%', y: '2%' },
    { scale: 1.2, x: '1%', y: '1%' },
  ]

  const currentKeyframe = phaseIdx > 0 && phaseIdx <= 3 ? keyframes[phaseIdx - 1] : keyframes[0]
  const isPortrait = brief.format === 'UGC' || brief.format === 'Reel' || brief.format === 'Story'

  return (
    <div
      className="relative w-full overflow-hidden rounded-2xl border"
      style={{
        aspectRatio: isPortrait ? '9/16' : '16/9',
        maxHeight: isPortrait ? '600px' : '420px',
        background: '#000',
        borderColor: 'rgba(59,130,246,0.2)',
      }}
    >
      {/* Keyframe images with Ken Burns effect */}
      <AnimatePresence mode="sync">
        {phaseIdx > 0 && phaseIdx <= 3 && loadedFrames.has(phaseIdx - 1) && (
          <motion.div
            key={`scene-${phaseIdx}`}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{
              opacity: 1,
              scale: kenBurnsVariants[phaseIdx]?.scale || 1.1,
              x: kenBurnsVariants[phaseIdx]?.x || 0,
              y: kenBurnsVariants[phaseIdx]?.y || 0,
            }}
            exit={{ opacity: 0 }}
            transition={{
              opacity: { duration: 0.8, ease: 'easeInOut' },
              scale: { duration: PHASE_DURATION.scene1 / 1000, ease: 'easeOut' },
              x: { duration: PHASE_DURATION.scene1 / 1000, ease: 'easeOut' },
              y: { duration: PHASE_DURATION.scene1 / 1000, ease: 'easeOut' },
            }}
            className="absolute inset-0 w-full h-full"
          >
            <img
              src={currentKeyframe}
              alt={`Scene ${phaseIdx}`}
              className="w-full h-full object-cover"
            />
            {/* Cinematic color grading overlay */}
            <div className="absolute inset-0" style={{
              background: 'linear-gradient(180deg, rgba(0,0,0,0) 40%, rgba(0,0,0,0.6) 100%)',
            }} />
            {/* Blue tint for cinematic feel */}
            <div className="absolute inset-0 mix-blend-color opacity-20" style={{
              background: 'linear-gradient(135deg, #000428 0%, #004e92 100%)',
            }} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading state for keyframes */}
      {phaseIdx > 0 && phaseIdx <= 3 && !loadedFrames.has(phaseIdx - 1) && (
        <div className="absolute inset-0 flex items-center justify-center" style={{ background: '#0a0a0a' }}>
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="w-10 h-10 border-2 rounded-full"
            style={{ borderColor: 'rgba(59,130,246,0.2)', borderTopColor: '#3b82f6' }}
          />
        </div>
      )}

      {/* INTRO PHASE */}
      <AnimatePresence>
        {phase === 'intro' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0 flex flex-col items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #000428 0%, #004e92 50%, #000428 100%)' }}
          >
            <motion.div
              initial={{ scale: 0.8, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="text-center"
            >
              <div className="text-xs uppercase tracking-[0.3em] mb-3 text-white/60">
                {brief.platform} Ad · {brief.duration}
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-white px-6">
                {brief.product}
              </div>
            </motion.div>
            {/* Subtle grain effect */}
            <div className="absolute inset-0 opacity-10" style={{
              backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=http://www.w3.org/2000/svg width=100 height=100%3E%3Cfilter id=n%3E%3CfeTurbulence type=fractalNoise baseFrequency=0.9/%3E%3C/filter%3E%3Crect width=100 height=100 filter=url(%23n) opacity=0.5/%3E%3C/svg%3E")',
            }} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* TEXT OVERLAYS for each scene */}
      <AnimatePresence>
        {phase === 'scene1' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.6 }}
            className="absolute bottom-8 left-6 right-6"
          >
            <div className="text-white text-lg sm:text-xl font-semibold drop-shadow-2xl">
              {brief.hook}
            </div>
          </motion.div>
        )}
        {phase === 'scene2' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.6 }}
            className="absolute top-8 left-6 right-6"
          >
            <div className="text-white text-base sm:text-lg font-medium drop-shadow-2xl">
              {brief.scriptOutline[1] || brief.visualDirection}
            </div>
          </motion.div>
        )}
        {phase === 'scene3' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.6 }}
            className="absolute bottom-8 left-6 right-6"
          >
            <div className="text-white text-base sm:text-lg drop-shadow-2xl">
              {brief.scriptOutline[2] || `For ${brief.audience}`}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CTA PHASE */}
      <AnimatePresence>
        {phase === 'cta' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0 flex flex-col items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #000428 0%, #004e92 100%)' }}
          >
            <motion.div
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-3xl sm:text-4xl font-bold text-white mb-4"
            >
              {brief.cta}
            </motion.div>
            <motion.div
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-sm uppercase tracking-[0.3em] text-white/60"
            >
              {brief.product}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Progress bar */}
      <div className="absolute bottom-0 left-0 right-0 h-1" style={{ background: 'rgba(255,255,255,0.1)' }}>
        <motion.div
          className="h-full"
          style={{
            width: `${progress}%`,
            background: 'linear-gradient(90deg, #3b82f6, #60a5fa)',
          }}
        />
      </div>

      {/* Play/Pause + Restart controls */}
      <div className="absolute top-4 right-4 flex gap-2">
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className="w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md border border-white/20"
          style={{ background: 'rgba(0,0,0,0.4)' }}
        >
          {isPlaying ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="white">
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="white">
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
        </button>
        <button
          onClick={restart}
          className="w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md border border-white/20"
          style={{ background: 'rgba(0,0,0,0.4)' }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
            <path d="M1 4v6h6M3.51 9a9 9 0 1 1 .51 5.36" />
          </svg>
        </button>
      </div>

      {/* "AI GENERATED" badge */}
      <div className="absolute top-4 left-4 px-2 py-1 rounded-md text-[10px] font-medium uppercase tracking-wider backdrop-blur-md border border-white/10" style={{ background: 'rgba(0,0,0,0.4)', color: 'rgba(255,255,255,0.7)' }}>
        ✦ AI Studio
      </div>
    </div>
  )
}
