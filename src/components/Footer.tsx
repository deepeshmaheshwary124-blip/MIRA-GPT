import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function Footer() {
  return (
    <footer className="relative z-10 mt-32 border-t" style={{ borderColor: 'var(--border)', background: 'rgba(6,9,15,0.5)', backdropFilter: 'blur(20px)' }}>
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'var(--gradient-accent)' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                </svg>
              </div>
              <span className="font-display text-lg font-bold" style={{ color: 'var(--text)' }}>AI STUDIO</span>
            </div>
            <p className="text-sm leading-relaxed max-w-sm" style={{ color: 'var(--text-muted)' }}>
              One idea to a complete ad. The AI creative studio that turns a single prompt into a professionally structured, edited, ready-to-publish advertisement.
            </p>
            <div className="flex gap-3 mt-6">
              {['Twitter', 'Instagram', 'YouTube'].map((s) => (
                <motion.a
                  key={s}
                  href="#"
                  whileHover={{ y: -2 }}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg glass"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {s}
                </motion.a>
              ))}
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-xs uppercase tracking-wider font-semibold mb-4" style={{ color: 'var(--text-dim)' }}>Product</h4>
            <div className="space-y-2">
              {[
                { label: 'Ads Studio', path: '/' },
                { label: 'Pricing', path: '/pricing' },
                { label: 'Reviews', path: '/reviews' },
                { label: 'About', path: '/about' },
              ].map((l) => (
                <Link key={l.path} to={l.path}>
                  <div className="text-sm transition-colors hover:text-blue-400" style={{ color: 'var(--text-muted)' }}>
                    {l.label}
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-xs uppercase tracking-wider font-semibold mb-4" style={{ color: 'var(--text-dim)' }}>Company</h4>
            <div className="space-y-2">
              {['Careers', 'Blog', 'Privacy', 'Terms'].map((l) => (
                <a key={l} href="#">
                  <div className="text-sm transition-colors hover:text-blue-400" style={{ color: 'var(--text-muted)' }}>
                    {l}
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t flex flex-col md:flex-row justify-between items-center gap-4" style={{ borderColor: 'var(--border)' }}>
          <p className="text-xs" style={{ color: 'var(--text-dim)' }}>© 2026 AI STUDIO. All rights reserved.</p>
          <p className="text-xs" style={{ color: 'var(--text-dim)' }}>One idea. Complete ad.</p>
        </div>
      </div>
    </footer>
  );
}
