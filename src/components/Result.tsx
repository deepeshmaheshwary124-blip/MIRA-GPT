import { motion } from 'framer-motion'
import VideoAd from './VideoAd'
import type { ParsedBrief } from '../App'
import type { PerfLevel } from '../hooks/usePerformance'

interface ResultProps {
  brief: ParsedBrief
  videoUrl: string
  onNewAd: () => void
  perf?: PerfLevel
}

export default function Result({ brief, videoUrl, onNewAd, perf = 'high' }: ResultProps) {
  const blur = perf === 'high' ? 12 : perf === 'medium' ? 6 : 0
  const blurLarge = perf === 'high' ? 16 : perf === 'medium' ? 8 : 0
  const dur = perf === 'low' ? 0.5 : 0.8
  const ease = [0.16, 1, 0.3, 1] as const

  return (
    <motion.section
      initial={{ opacity: 0, y: 30, filter: `blur(${blur}px)` }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      exit={{ opacity: 0, y: -20, filter: `blur(${blur}px)` }}
      transition={{ duration: dur, ease }}
      className="relative min-h-screen pt-28 pb-16 px-5 sm:px-8"
    >
      <div className="max-w-5xl mx-auto">
        {/* Label */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="flex items-center gap-3 mb-8"
        >
          <div className="w-8 h-px bg-accent/60" />
          <span className="text-xs font-medium tracking-[0.25em] text-accent uppercase">
            Your ad is ready
          </span>
          <div className="w-8 h-px bg-accent/60" />
        </motion.div>

        <div className="grid lg:grid-cols-[1fr_320px] gap-8">
          {/* Video player */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, filter: `blur(${blurLarge}px)` }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            transition={{ delay: 0.3, duration: dur + 0.2, ease }}
          >
            <VideoAd videoUrl={videoUrl} brief={brief} />
          </motion.div>

          {/* Brief details */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="space-y-6"
          >
            {/* Product */}
            <div>
              <div className="text-xs text-muted tracking-wider uppercase mb-1">Product</div>
              <h2 className="text-xl font-light">{brief.product}</h2>
            </div>

            {/* Specs */}
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
              <div>
                <div className="text-xs text-muted tracking-wider uppercase mb-1">Platform</div>
                <div className="text-sm text-text">{brief.platform}</div>
              </div>
              <div>
                <div className="text-xs text-muted tracking-wider uppercase mb-1">Format</div>
                <div className="text-sm text-text">{brief.format}</div>
              </div>
              <div>
                <div className="text-xs text-muted tracking-wider uppercase mb-1">Duration</div>
                <div className="text-sm text-text">{brief.duration}</div>
              </div>
              <div>
                <div className="text-xs text-muted tracking-wider uppercase mb-1">Tone</div>
                <div className="text-sm text-text">{brief.tone}</div>
              </div>
            </div>

            {/* Hook */}
            <div className="pt-4 border-t border-border">
              <div className="text-xs text-muted tracking-wider uppercase mb-1">Hook</div>
              <p className="text-sm text-text italic leading-relaxed">"{brief.hook}"</p>
            </div>

            {/* CTA */}
            <div className="pt-4 border-t border-border">
              <div className="text-xs text-muted tracking-wider uppercase mb-1">Call to Action</div>
              <p className="text-sm text-accent">{brief.cta}</p>
            </div>

            {/* Audience */}
            {brief.audience && (
              <div className="pt-4 border-t border-border">
                <div className="text-xs text-muted tracking-wider uppercase mb-1">Audience</div>
                <p className="text-sm text-text">{brief.audience}</p>
              </div>
            )}

            {/* Script outline */}
            {brief.scriptOutline && brief.scriptOutline.length > 0 && (
              <div className="pt-4 border-t border-border">
                <div className="text-xs text-muted tracking-wider uppercase mb-2">Script</div>
                <ol className="space-y-2">
                  {brief.scriptOutline.map((scene, i) => (
                    <li key={i} className="text-sm text-muted leading-relaxed flex gap-2">
                      <span className="text-accent text-xs mt-0.5">{i + 1}</span>
                      <span>{scene}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* AI badge */}
            <div className="pt-4 border-t border-border flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-accent" />
              <span className="text-xs text-muted">
                {brief.usedAI ? 'Generated with AI (Groq)' : 'Generated with fallback engine'}
              </span>
            </div>
          </motion.div>
        </div>

        {/* New Ad button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.6 }}
          className="mt-10 flex justify-center"
        >
          <button
            onClick={onNewAd}
            className="bg-accent hover:bg-[#d4775a] text-bg font-medium text-sm px-6 py-3 rounded-xl transition-all duration-300 flex items-center gap-2 active:scale-95"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M23 4v6h-6" />
              <path d="M1 20v-6h6" />
              <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
            </svg>
            Create Another Ad
          </button>
        </motion.div>
      </div>
    </motion.section>
  )
}
