import { motion } from 'framer-motion'
import type { ParsedBrief } from '../App'
import type { PerfLevel } from '../hooks/usePerformance'

interface ResultProps {
  brief: ParsedBrief
  onNewAd: () => void
  perf?: PerfLevel
}

export default function Result({ brief, onNewAd, perf = 'high' }: ResultProps) {
  const blur = perf === 'high' ? 12 : perf === 'medium' ? 6 : 0
  const blurLarge = perf === 'high' ? 16 : perf === 'medium' ? 8 : 0
  const dur = perf === 'low' ? 0.5 : 0.8
  const ease = [0.16, 1, 0.3, 1] as const

  const fadeUp = {
    initial: { opacity: 0, y: 30, filter: `blur(${blur}px)` },
    animate: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: dur, ease } },
    exit: { opacity: 0, y: -20, filter: `blur(${blur}px)`, transition: { duration: 0.4 } },
  }

  return (
    <motion.section
      {...fadeUp}
      className="relative min-h-screen flex items-center justify-center px-5 sm:px-8 pt-24 pb-16"
    >
      <div className="max-w-4xl w-full mx-auto flex flex-col items-center">
        {/* Label */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="flex items-center gap-3 mb-6"
        >
          <div className="w-8 h-px bg-accent/60" />
          <span className="text-xs font-medium tracking-[0.25em] text-accent uppercase">
            Your ad is ready
          </span>
          <div className="w-8 h-px bg-accent/60" />
        </motion.div>

        {/* Ad image */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92, filter: `blur(${blurLarge}px)` }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          transition={{ delay: 0.3, duration: dur + 0.2, ease }}
          className="relative max-w-md w-full aspect-[3/4] glass rounded-2xl overflow-hidden"
        >
          <img
            src={brief.imageUrl}
            alt={`${brief.product} ad creative`}
            loading="eager"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-bg/60 via-transparent to-transparent" />

          {/* Hook overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-6">
            <p className="text-text text-lg font-light italic leading-snug">
              {brief.hook}
            </p>
            <p className="text-accent text-sm mt-2 tracking-wide">{brief.cta}</p>
          </div>
        </motion.div>

        {/* Action buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          <button className="glass hover:bg-surface text-text text-sm px-5 py-2.5 rounded-xl transition-all duration-300 flex items-center gap-2 active:scale-95">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Download
          </button>
          <button className="glass hover:bg-surface text-text text-sm px-5 py-2.5 rounded-xl transition-all duration-300 flex items-center gap-2 active:scale-95">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
            </svg>
            Share
          </button>
          <button
            onClick={onNewAd}
            className="bg-accent hover:bg-[#d4775a] text-bg font-medium text-sm px-5 py-2.5 rounded-xl transition-all duration-300 flex items-center gap-2 active:scale-95"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M23 4v6h-6" />
              <path d="M1 20v-6h6" />
              <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
            </svg>
            New Ad
          </button>
        </motion.div>

        {/* Brief summary */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.6 }}
          className="mt-6 text-muted text-xs tracking-wide"
        >
          {brief.product} &middot; {brief.platform} &middot; {brief.format} &middot; {brief.duration}
        </motion.p>
      </div>
    </motion.section>
  )
}
