import { motion } from 'framer-motion'

export default function Footer() {
  return (
    <motion.footer
      initial={{ opacity: 0, filter: 'blur(8px)' }}
      whileInView={{ opacity: 1, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-10 border-t border-border"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-12 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold tracking-[0.2em] text-text">
            AI STUDIO
          </span>
        </div>
        <p className="text-muted text-sm tracking-wide italic">
          One prompt. Any ad.
        </p>
        <div className="flex items-center gap-6">
          {['Privacy', 'Terms', 'Contact'].map((link) => (
            <a
              key={link}
              href="#"
              className="text-xs text-muted hover:text-text transition-colors duration-300"
            >
              {link}
            </a>
          ))}
        </div>
      </div>
    </motion.footer>
  )
}
