import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import BlurryReveal, { BlurryStagger, BlurryItem } from '../components/BlurryReveal';

interface FAQItem {
  question: string;
  answer: string;
}

const FAQS: FAQItem[] = [
  {
    question: 'What counts as a generation?',
    answer: 'A single generation includes creating a complete ad strategy, hook angles, script writing, visual storyboards, and platform-optimized formats based on your prompt.',
  },
  {
    question: 'Can I cancel anytime?',
    answer: 'Yes! You can upgrade, downgrade, or cancel your subscription at any time directly from your account settings with no hidden fees or commitments.',
  },
  {
    question: 'Do you offer refunds?',
    answer: 'We offer a 7-day money-back guarantee on all paid subscriptions if AI STUDIO does not fit your creative workflow.',
  },
  {
    question: 'What platforms are supported?',
    answer: 'We support TikTok, Instagram Reels, YouTube Shorts, Facebook, Instagram Feed, LinkedIn, and YouTube video ads with native aspect ratios.',
  },
  {
    question: 'Is there a team plan?',
    answer: 'Yes! The Pro plan includes up to 5 team seats with shared brand kits, workspace collaboration, and centralized account management.',
  },
];

interface FeatureComparisonRow {
  feature: string;
  free: string | boolean;
  creator: string | boolean;
  pro: string | boolean;
}

const COMPARISON_ROWS: FeatureComparisonRow[] = [
  { feature: 'Generations / Month', free: '3 / mo', creator: '100 / mo', pro: 'Unlimited' },
  { feature: 'Ad Types', free: 'Image Ads', creator: 'Image + UGC Ads', pro: 'All Platforms + Video Ads' },
  { feature: 'Export Quality', free: 'Standard Quality', creator: 'HD Quality', pro: '4K Ultra HD' },
  { feature: 'Watermark Removal', free: false, creator: true, pro: true },
  { feature: 'Brand Kit', free: false, creator: '1 Brand Kit', pro: 'Unlimited Kits' },
  { feature: 'Concept Variations', free: '1 Variation', creator: '5 Variations', pro: 'Unlimited Variations' },
  { feature: 'Platform Formats', free: 'Standard (1:1)', creator: 'All Social Ratios', pro: 'All Ratios + Custom' },
  { feature: 'Priority Rendering', free: false, creator: false, pro: true },
  { feature: 'Team Seats', free: '1 Seat', creator: '1 Seat', pro: 'Up to 5 Seats' },
  { feature: 'API Access', free: false, creator: false, pro: true },
];

export default function Pricing() {
  const [isYearly, setIsYearly] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  return (
    <div className="relative min-h-screen py-16 sm:py-20">
      {/* ===== HERO SECTION ===== */}
      <section className="max-w-7xl mx-auto px-6 lg:px-10 text-center py-20">
        <BlurryReveal delay={0.1}>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs font-semibold tracking-wider uppercase mb-6" style={{ color: 'var(--accent-light)' }}>
            <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
            AI STUDIO &bull; One idea. Complete ad.
          </div>
        </BlurryReveal>

        <BlurryReveal delay={0.2} duration={0.8}>
          <h1 className="font-display text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight max-w-4xl mx-auto leading-tight">
            <span className="gradient-text">Pricing that scales with your creativity.</span>
          </h1>
        </BlurryReveal>

        <BlurryReveal delay={0.3}>
          <p className="mt-6 text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            Start free. Upgrade when you're ready. Cancel anytime.
          </p>
        </BlurryReveal>

        {/* ===== BILLING TOGGLE ===== */}
        <BlurryReveal delay={0.4}>
          <div className="mt-10 flex items-center justify-center gap-4">
            <span
              className={`text-sm font-medium transition-colors cursor-pointer ${!isYearly ? 'text-[var(--text)]' : 'text-[var(--text-muted)]'}`}
              onClick={() => setIsYearly(false)}
            >
              Monthly
            </span>

            <button
              onClick={() => setIsYearly(!isYearly)}
              className="relative w-14 h-8 rounded-full p-1 glass border border-[var(--border)] transition-colors focus:outline-none"
              aria-label="Toggle yearly billing"
            >
              <motion.div
                className="w-6 h-6 rounded-full"
                style={{ background: 'var(--gradient-accent)' }}
                animate={{ x: isYearly ? 24 : 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              />
            </button>

            <div className="flex items-center gap-2">
              <span
                className={`text-sm font-medium transition-colors cursor-pointer ${isYearly ? 'text-[var(--text)]' : 'text-[var(--text-muted)]'}`}
                onClick={() => setIsYearly(true)}
              >
                Yearly
              </span>
              <span className="px-2.5 py-1 text-xs font-bold rounded-full bg-blue-500/10 text-[var(--accent-light)] border border-blue-500/20">
                Save 20%
              </span>
            </div>
          </div>
        </BlurryReveal>
      </section>

      {/* ===== PRICING CARDS ===== */}
      <section className="max-w-7xl mx-auto px-6 lg:px-10 py-20">
        <BlurryStagger className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {/* FREE PLAN */}
          <BlurryItem className="flex">
            <motion.div
              whileHover={{ y: -4 }}
              className="w-full glass rounded-2xl p-8 flex flex-col justify-between border border-[var(--border)] relative"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display text-2xl font-bold" style={{ color: 'var(--text)' }}>
                    FREE
                  </h3>
                  <span className="text-xs uppercase tracking-wider px-3 py-1 rounded-full glass" style={{ color: 'var(--text-dim)' }}>
                    Starter
                  </span>
                </div>

                <div className="mb-8 flex items-baseline gap-1">
                  <span className="text-5xl font-bold font-display" style={{ color: 'var(--text)' }}>
                    $0
                  </span>
                  <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
                    /mo
                  </span>
                </div>

                <ul className="space-y-3.5 text-sm mb-8" style={{ color: 'var(--text)' }}>
                  <li className="flex items-center gap-3">
                    <CheckIcon />
                    <span>3 generations/month</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckIcon />
                    <span>image ads</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckIcon />
                    <span>watermark</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckIcon />
                    <span>standard quality</span>
                  </li>
                </ul>
              </div>

              <Link
                to="/"
                className="w-full py-3.5 px-6 rounded-xl font-semibold text-sm text-center transition-all duration-300 glass hover:bg-white/10 border border-[var(--border)] block"
                style={{ color: 'var(--text)' }}
              >
                Start Free
              </Link>
            </motion.div>
          </BlurryItem>

          {/* CREATOR PLAN */}
          <BlurryItem className="flex">
            <motion.div
              whileHover={{ y: -4 }}
              className="w-full glass rounded-2xl p-8 flex flex-col justify-between border border-[var(--border)] relative"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display text-2xl font-bold" style={{ color: 'var(--text)' }}>
                    CREATOR
                  </h3>
                  <span className="text-xs uppercase tracking-wider px-3 py-1 rounded-full glass text-[var(--accent-light)]">
                    Pro Choice
                  </span>
                </div>

                <div className="mb-8 flex items-baseline gap-1">
                  <span className="text-5xl font-bold font-display" style={{ color: 'var(--text)' }}>
                    ${isYearly ? '15' : '19'}
                  </span>
                  <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
                    /mo
                  </span>
                </div>

                <ul className="space-y-3.5 text-sm mb-8" style={{ color: 'var(--text)' }}>
                  <li className="flex items-center gap-3">
                    <CheckIcon />
                    <span>100 generations/month</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckIcon />
                    <span>image + UGC ads</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckIcon />
                    <span>no watermark</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckIcon />
                    <span>HD quality</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckIcon />
                    <span>brand kit</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckIcon />
                    <span>5 variations</span>
                  </li>
                </ul>
              </div>

              <a
                href="https://deepeshmaheshwary124-blip.github.io/MIRA-GPT/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-6 rounded-xl font-semibold text-sm text-center transition-all duration-300 glass hover:bg-white/10 border border-[var(--border)] block"
                style={{ color: 'var(--text)' }}
              >
                Choose Creator
              </a>
            </motion.div>
          </BlurryItem>

          {/* PRO PLAN */}
          <BlurryItem className="flex">
            <motion.div
              whileHover={{ y: -4 }}
              className="w-full glass-bright border-glow rounded-2xl p-8 flex flex-col justify-between relative md:scale-105 transition-transform duration-300"
            >
              {/* RECOMMENDED BADGE */}
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                <span
                  className="px-4 py-1 text-xs font-bold uppercase tracking-wider text-white rounded-full shadow-lg"
                  style={{ background: 'var(--gradient-accent)' }}
                >
                  Recommended
                </span>
              </div>

              <div>
                <div className="flex items-center justify-between mb-4 mt-2">
                  <h3 className="font-display text-2xl font-bold gradient-text">
                    PRO
                  </h3>
                  <span className="text-xs uppercase tracking-wider px-3 py-1 rounded-full bg-blue-500/20 text-[var(--accent-light)] font-medium">
                    Power Tier
                  </span>
                </div>

                <div className="mb-8 flex items-baseline gap-1">
                  <span className="text-5xl font-bold font-display" style={{ color: 'var(--text)' }}>
                    ${isYearly ? '39' : '49'}
                  </span>
                  <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
                    /mo
                  </span>
                </div>

                <ul className="space-y-3.5 text-sm mb-8" style={{ color: 'var(--text)' }}>
                  <li className="flex items-center gap-3">
                    <CheckIcon />
                    <span>Unlimited generations</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckIcon />
                    <span>video ads</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckIcon />
                    <span>all platforms</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckIcon />
                    <span>4K quality</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckIcon />
                    <span>priority rendering</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckIcon />
                    <span>team seats</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckIcon />
                    <span>API access</span>
                  </li>
                </ul>
              </div>

              <button
                type="button"
                className="w-full py-3.5 px-6 rounded-xl font-semibold text-sm text-center text-white transition-all duration-300 shadow-lg hover:opacity-90 block cursor-pointer"
                style={{ background: 'var(--gradient-accent)' }}
              >
                Choose Pro
              </button>
            </motion.div>
          </BlurryItem>
        </BlurryStagger>
      </section>

      {/* ===== FEATURE COMPARISON TABLE ===== */}
      <section className="max-w-7xl mx-auto px-6 lg:px-10 py-20">
        <BlurryReveal>
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
              Compare <span className="gradient-text-blue">plans & features</span>
            </h2>
            <p className="mt-3 text-base" style={{ color: 'var(--text-muted)' }}>
              A complete comparison of features across every plan.
            </p>
          </div>

          <div className="glass rounded-2xl overflow-hidden border border-[var(--border)] shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[640px]">
                <thead>
                  <tr className="border-b border-[var(--border)] bg-white/5">
                    <th className="p-5 font-display text-base font-semibold" style={{ color: 'var(--text)' }}>Features</th>
                    <th className="p-5 font-display text-base font-semibold text-center w-1/4" style={{ color: 'var(--text)' }}>Free</th>
                    <th className="p-5 font-display text-base font-semibold text-center w-1/4" style={{ color: 'var(--accent-light)' }}>Creator</th>
                    <th className="p-5 font-display text-base font-semibold text-center w-1/4" style={{ color: 'var(--text)' }}>
                      <span className="gradient-text">Pro</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)] text-sm">
                  {COMPARISON_ROWS.map((row, idx) => (
                    <tr key={idx} className="hover:bg-white/[0.02] transition-colors">
                      <td className="p-5 font-medium" style={{ color: 'var(--text)' }}>{row.feature}</td>
                      <td className="p-5 text-center" style={{ color: 'var(--text-muted)' }}>
                        {renderCellValue(row.free)}
                      </td>
                      <td className="p-5 text-center" style={{ color: 'var(--text-muted)' }}>
                        {renderCellValue(row.creator)}
                      </td>
                      <td className="p-5 text-center font-medium" style={{ color: 'var(--text)' }}>
                        {renderCellValue(row.pro)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </BlurryReveal>
      </section>

      {/* ===== FAQ SECTION ===== */}
      <section className="max-w-7xl mx-auto px-6 lg:px-10 py-20">
        <BlurryReveal>
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
              Frequently Asked <span className="gradient-text-silver">Questions</span>
            </h2>
            <p className="mt-3 text-base" style={{ color: 'var(--text-muted)' }}>
              Everything you need to know about AI STUDIO plans.
            </p>
          </div>

          <div className="max-w-3xl mx-auto space-y-4">
            {FAQS.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div
                  key={index}
                  className="glass rounded-xl border border-[var(--border)] overflow-hidden transition-colors"
                >
                  <button
                    onClick={() => toggleFaq(index)}
                    className="w-full p-6 text-left flex justify-between items-center gap-4 focus:outline-none"
                    aria-expanded={isOpen}
                  >
                    <span className="font-display text-lg font-semibold" style={{ color: 'var(--text)' }}>
                      {faq.question}
                    </span>
                    <motion.svg
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ duration: 0.3 }}
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="shrink-0"
                      style={{ color: 'var(--accent-light)' }}
                    >
                      <polyline points="6 9 12 15 18 9" />
                    </motion.svg>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: 'easeInOut' }}
                      >
                        <div
                          className="px-6 pb-6 text-sm leading-relaxed border-t border-[var(--border)] pt-4"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </BlurryReveal>
      </section>

      {/* ===== CTA SECTION ===== */}
      <section className="max-w-7xl mx-auto px-6 lg:px-10 py-20">
        <BlurryReveal>
          <div className="glass-bright border-glow rounded-3xl p-10 sm:p-16 text-center relative overflow-hidden">
            <div className="relative z-10 max-w-2xl mx-auto">
              <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight mb-4">
                Ready to create your <span className="gradient-text-blue">first ad?</span>
              </h2>
              <p className="text-base sm:text-lg mb-8 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                Turn your product ideas into high-converting campaigns in seconds with AI STUDIO.
              </p>
              <Link
                to="/"
                className="inline-block px-8 py-4 rounded-xl text-base font-semibold text-white shadow-xl hover:opacity-95 transition-all duration-300"
                style={{ background: 'var(--gradient-accent)' }}
              >
                Create Your First Ad
              </Link>
            </div>
          </div>
        </BlurryReveal>
      </section>
    </div>
  );
}

function CheckIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="var(--accent)"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function renderCellValue(value: string | boolean) {
  if (typeof value === 'boolean') {
    return value ? (
      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-500/20 text-[var(--accent-light)]">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </span>
    ) : (
      <span className="text-[var(--text-dim)]">&mdash;</span>
    );
  }
  return value;
}
