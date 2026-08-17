import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

const NAV_LINKS = ['Create', 'Studio', 'Pricing']

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <motion.nav
      initial={{ y: -40, opacity: 0, filter: 'blur(8px)' }}
      animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled ? 'glass py-3' : 'py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold tracking-[0.2em] text-text">
            AI STUDIO
          </span>
        </div>

        <div className="hidden md:flex items-center gap-10">
          {NAV_LINKS.map((link) => (
            <a
              key={link}
              href="#"
              className="text-sm text-muted hover:text-text transition-colors duration-300"
            >
              {link}
            </a>
          ))}
        </div>

        <button className="text-sm text-text border border-border rounded-full px-5 py-1.5 hover:bg-surface hover:border-[rgba(255,255,255,0.12)] transition-all duration-300">
          Sign in
        </button>
      </div>
    </motion.nav>
  )
}
