import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const MESSAGES = [
  'Understanding the brief...',
  'Finding the hook...',
  'Building the concept...',
  'Directing the first scene...',
  'Polishing the creative...',
  'Almost there...',
]

export default function Generation() {
  const [messageIdx, setMessageIdx] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIdx((prev) => Math.min(prev + 1, MESSAGES.length - 1))
    }, 850)
    return () => clearInterval(interval)
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center glass-strong"
    >
      {/* Pulsing orb */}
      <div className="relative mb-12">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="w-24 h-24 rounded-full bg-accent animate-orb"
        />
        <div className="absolute inset-0 rounded-full bg-accent/20 blur-2xl" />
      </div>

      {/* Cycling messages */}
      <div className="h-7 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.p
            key={messageIdx}
            initial={{ opacity: 0, y: 15, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -15, filter: 'blur(6px)' }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="text-text text-base tracking-wide"
          >
            {MESSAGES[messageIdx]}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* Progress dots */}
      <div className="mt-8 flex items-center gap-2">
        {MESSAGES.map((_, i) => (
          <div
            key={i}
            className={`h-1 rounded-full transition-all duration-500 ${
              i <= messageIdx ? 'w-6 bg-accent' : 'w-1 bg-[rgba(255,255,255,0.1)]'
            }`}
          />
        ))}
      </div>
    </motion.div>
  )
}
