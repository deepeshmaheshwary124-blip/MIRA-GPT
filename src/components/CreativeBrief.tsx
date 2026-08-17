import { motion } from 'framer-motion'
import type { ParsedBrief } from '../App'

interface CreativeBriefProps {
  brief: ParsedBrief
  onGenerate: () => void
  onBack: () => void
}

const BRIEF_FIELDS: { key: keyof ParsedBrief; label: string }[] = [
  { key: 'platform', label: 'Platform' },
  { key: 'format', label: 'Format' },
  { key: 'duration', label: 'Duration' },
  { key: 'tone', label: 'Tone' },
  { key: 'hook', label: 'Hook' },
  { key: 'cta', label: 'CTA' },
]

const container = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { staggerChildren: 0.08 } },
  exit: { opacity: 0, transition: { duration: 0.3 } },
}

const item = {
  initial: { opacity: 0, y: 20, filter: 'blur(8px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as const } },
  exit: { opacity: 0, y: -10, filter: 'blur(8px)', transition: { duration: 0.3 } },
}

export default function CreativeBrief({ brief, onGenerate, onBack }: CreativeBriefProps) {
  return (
    <motion.section
      variants={container}
      initial="initial"
      animate="animate"
      exit="exit"
      className="relative min-h-screen flex items-center justify-center px-6 sm:px-8 pt-24"
    >
      <div className="max-w-2xl w-full mx-auto">
        <motion.button
          variants={item}
          onClick={onBack}
          className="mb-6 text-sm text-muted hover:text-text transition-colors duration-300 flex items-center gap-2"
        >
          <span>&larr;</span> Back
        </motion.button>

        <motion.div variants={item} className="mb-2">
          <span className="text-xs font-medium tracking-[0.25em] text-accent uppercase">
            Creative Brief
          </span>
        </motion.div>

        <motion.h2
          variants={item}
          className="text-3xl sm:text-4xl font-light leading-tight mb-2"
        >
          {brief.product}
        </motion.h2>

        <motion.p variants={item} className="text-muted text-sm mb-8 max-w-lg leading-relaxed">
          {brief.prompt}
        </motion.p>

        {/* 2x3 grid of brief fields */}
        <motion.div
          variants={item}
          className="glass rounded-2xl p-6 sm:p-8"
        >
          <div className="grid grid-cols-2 gap-x-8 gap-y-6">
            {BRIEF_FIELDS.map(({ key, label }) => (
              <div key={label}>
                <div className="text-xs text-muted tracking-wider uppercase mb-2">
                  {label}
                </div>
                <div className="text-sm text-text leading-snug">
                  {brief[key] as string}
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Generate button */}
        <motion.div variants={item} className="mt-8 flex justify-center">
          <button
            onClick={onGenerate}
            className="bg-accent hover:bg-[#d4775a] text-bg font-medium text-sm px-8 py-4 rounded-xl transition-all duration-300 flex items-center gap-3 group"
          >
            Generate Creative
            <span className="transform group-hover:translate-x-1 transition-transform duration-300">
              &rarr;
            </span>
          </button>
        </motion.div>
      </div>
    </motion.section>
  )
}
