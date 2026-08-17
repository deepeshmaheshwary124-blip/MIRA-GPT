import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useUser } from '../context/UserContext'
import UsageIndicator from './UsageIndicator'

interface NavProps {
  onNavigate?: (page: string) => void
  showUsage?: boolean
  onUpgrade?: () => void
}

const NAV_LINKS = [
  { label: 'Create', page: 'home' },
  { label: 'Pricing', page: 'pricing' },
  { label: 'Studio', page: 'home' },
]

export default function Nav({ onNavigate, showUsage, onUpgrade }: NavProps) {
  const [scrolled, setScrolled] = useState(false)
  const { isAuthenticated, signIn, signOut } = useUser()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <motion.nav
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled ? 'glass py-3' : 'py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 flex items-center justify-between gap-4">
        <button
          onClick={() => onNavigate?.('home')}
          className="text-sm font-semibold tracking-[0.2em] text-text hover:opacity-80 transition-opacity active:scale-95"
        >
          AI STUDIO
        </button>

        <div className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <button
              key={link.label}
              onClick={() => onNavigate?.(link.page)}
              className="text-sm text-muted hover:text-text transition-colors duration-300 active:scale-95"
            >
              {link.label}
            </button>
          ))}
          {showUsage && (
            <div className="w-48">
              <UsageIndicator onUpgrade={onUpgrade} />
            </div>
          )}
        </div>

        <button
          onClick={() => (isAuthenticated ? signOut() : signIn('user@aistudio.app', 'Creator'))}
          className="text-sm text-text border border-border rounded-full px-4 sm:px-5 py-1.5 hover:bg-surface hover:border-[rgba(255,255,255,0.12)] transition-all duration-300 active:scale-95"
        >
          {isAuthenticated ? 'Sign out' : 'Sign in'}
        </button>
      </div>
    </motion.nav>
  )
}
