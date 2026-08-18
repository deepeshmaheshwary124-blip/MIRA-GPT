import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import BlurryReveal, { BlurryStagger, BlurryItem } from '../components/BlurryReveal';

// Star Rating SVG Component
function StarRating({ rating = 5 }: { rating?: number }) {
  return (
    <div className="flex items-center gap-1.5" aria-label={`${rating} out of 5 stars`}>
      {[...Array(rating)].map((_, i) => (
        <svg
          key={i}
          width="18"
          height="18"
          viewBox="0 0 20 20"
          fill="#FBBF24"
          className="shrink-0 drop-shadow-[0_2px_4px_rgba(251,191,36,0.2)]"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

// Featured Reviews Data
const FEATURED_REVIEWS = [
  {
    id: 'sarah-chen',
    name: 'Sarah Chen',
    role: 'Content Creator',
    avatarInitials: 'SC',
    avatarStyle: 'gradient-blue',
    quote:
      'I used to spend 3 hours editing a single ad. Now I type one sentence and get a complete ad in 60 seconds. The UGC ads look like real phone footage — not AI.',
    rating: 5,
    highlight: '60s generation time',
  },
  {
    id: 'marcus-webb',
    name: 'Marcus Webb',
    role: 'E-commerce Founder',
    avatarInitials: 'MW',
    avatarStyle: 'gradient-silver',
    quote:
      'My ROAS went up 40% after switching to AI STUDIO. The hooks are genuinely better than what my agency was writing. And it costs 1/10th of what I was paying them.',
    rating: 5,
    highlight: '+40% ROAS increase',
  },
  {
    id: 'aisha-patel',
    name: 'Aisha Patel',
    role: 'Social Media Manager',
    avatarInitials: 'AP',
    avatarStyle: 'gradient-blue',
    quote:
      'The brand kit feature is a game-changer. Every ad stays on-brand automatically. My team can produce 10x more creative variations for A/B testing.',
    rating: 5,
    highlight: '10x creative output',
  },
];

// Wall of Love Reviews Data
const WALL_OF_LOVE = [
  {
    name: 'Liam Vance',
    role: 'Direct Response Marketer',
    avatarInitials: 'LV',
    avatarStyle: 'gradient-blue',
    quote:
      'AI STUDIO halved our customer acquisition cost in week one. The hook variations hit differently than anything else on the market.',
    rating: 5,
  },
  {
    name: 'Elena Rostova',
    role: 'Brand Strategist',
    avatarInitials: 'ER',
    avatarStyle: 'gradient-silver',
    quote:
      'The visual aesthetic is stunning. Our audience couldn’t tell the difference between studio footage and AI STUDIO output.',
    rating: 5,
  },
  {
    name: 'David Kihara',
    role: 'SaaS Growth Lead',
    avatarInitials: 'DK',
    avatarStyle: 'gradient-blue',
    quote:
      'We generated 40 video ad variants for a single product launch in under 20 minutes. Absolutely indispensable tool.',
    rating: 5,
  },
  {
    name: 'Maya Lin',
    role: 'TikTok Creator',
    avatarInitials: 'ML',
    avatarStyle: 'gradient-silver',
    quote:
      'The AI hook generator alone is worth 10x the monthly price. From scripting to final render in seconds.',
    rating: 5,
  },
  {
    name: 'James Thorne',
    role: 'Agency Owner',
    avatarInitials: 'JT',
    avatarStyle: 'gradient-blue',
    quote:
      'We scaled from managing 5 clients to 25 without hiring extra video editors. AI STUDIO is our secret growth weapon.',
    rating: 5,
  },
  {
    name: 'Sofia Rossi',
    role: 'DTC Founder',
    avatarInitials: 'SR',
    avatarStyle: 'gradient-silver',
    quote:
      'From idea to live campaign on Meta in minutes. Our conversion rates are up across all active acquisition channels.',
    rating: 5,
  },
];

// Use Cases Data
const USE_CASES = [
  {
    title: 'E-commerce product ads',
    desc: 'Turn product links or images into high-converting video and image ads optimized for Meta and TikTok.',
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
        <line x1="3" y1="6" x2="21" y2="6" />
        <path d="M16 10a4 4 0 0 1-8 0" />
      </svg>
    ),
  },
  {
    title: 'UGC content creation',
    desc: 'Generate authentic user-generated style footage and direct-to-camera testimonials without hiring creators.',
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
        <line x1="8" y1="21" x2="16" y2="21" />
        <line x1="12" y1="17" x2="12" y2="21" />
        <polygon points="10 8 16 10 10 12 10 8" fill="currentColor" />
      </svg>
    ),
  },
  {
    title: 'Social media campaigns',
    desc: 'Produce multi-platform campaign assets automatically formatted for TikTok, Reels, Shorts, and Stories.',
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
        <polyline points="16 6 12 2 8 6" />
        <line x1="12" y1="2" x2="12" y2="15" />
      </svg>
    ),
  },
  {
    title: 'App install ads',
    desc: 'Create high-energy app previews, feature walkthroughs, and gameplay highlights designed to drive downloads.',
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
        <line x1="12" y1="18" x2="12.01" y2="18" strokeWidth="3" />
      </svg>
    ),
  },
];

// Stats Data
const STATS = [
  { value: '10K+', label: 'creators' },
  { value: '50K+', label: 'ads generated' },
  { value: '4.9/5', label: 'avg rating' },
  { value: '120+', label: 'countries' },
];

export default function Reviews() {
  return (
    <div className="relative min-h-screen text-[var(--text)]">
      {/* Background Decorative Elements */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] pointer-events-none overflow-hidden z-0">
        <div className="blur-orb blur-orb-blue w-[500px] h-[500px] -top-24 left-1/4 opacity-20" />
        <div className="blur-orb blur-orb-silver w-[400px] h-[400px] top-32 right-10 opacity-15" />
      </div>

      {/* ===== HERO SECTION ===== */}
      <section className="relative z-10 pt-32 pb-16 md:pt-40 md:pb-24 px-6 lg:px-10 max-w-7xl mx-auto text-center">
        <BlurryReveal delay={0.1}>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border border-[var(--border)] text-xs font-semibold tracking-wider uppercase mb-6" style={{ color: 'var(--accent-light)' }}>
            <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
            AI STUDIO Testimonials
          </div>
        </BlurryReveal>

        <BlurryReveal delay={0.2} duration={0.8}>
          <h1 className="font-display text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight leading-[1.02] max-w-5xl mx-auto">
            <span className="gradient-text">Loved by creators worldwide.</span>
          </h1>
        </BlurryReveal>

        <BlurryReveal delay={0.35}>
          <p className="mt-6 text-lg sm:text-xl md:text-2xl max-w-3xl mx-auto leading-relaxed font-normal" style={{ color: 'var(--text-muted)' }}>
            Join 10,000+ creators using AI STUDIO to produce ads that convert.
          </p>
        </BlurryReveal>
      </section>

      {/* ===== STATS BAR ===== */}
      <section className="relative z-10 px-6 lg:px-10 max-w-7xl mx-auto pb-20 md:pb-28">
        <BlurryReveal delay={0.4}>
          <div className="glass rounded-2xl p-8 md:p-10 border border-[var(--border)] border-glow shadow-2xl">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-[var(--border)]">
              {STATS.map((stat, idx) => (
                <div key={idx} className={`${idx > 0 ? 'pt-6 md:pt-0' : ''} flex flex-col items-center justify-center`}>
                  <span className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight gradient-text-blue">
                    {stat.value}
                  </span>
                  <span className="mt-2 text-sm sm:text-base font-medium tracking-wide uppercase" style={{ color: 'var(--text-muted)' }}>
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </BlurryReveal>
      </section>

      {/* ===== FEATURED REVIEWS (3 Large Cards) ===== */}
      <section className="relative z-10 px-6 lg:px-10 max-w-7xl mx-auto py-12 md:py-20">
        <BlurryReveal>
          <div className="text-center mb-16">
            <span className="text-xs uppercase tracking-widest font-bold" style={{ color: 'var(--accent-light)' }}>
              Featured Stories
            </span>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight">
              Real results from <span className="gradient-text-silver">top advertisers</span>
            </h2>
          </div>
        </BlurryReveal>

        <BlurryStagger className="grid grid-cols-1 md:grid-cols-3 gap-8" stagger={0.15}>
          {FEATURED_REVIEWS.map((review) => (
            <BlurryItem key={review.id}>
              <motion.div
                whileHover={{ y: -4 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className="glass rounded-2xl p-8 flex flex-col justify-between h-full border border-[var(--border)] relative overflow-hidden group hover:border-[var(--accent)]/40 transition-colors shadow-lg"
              >
                {/* Decorative background glow on hover */}
                <div className="absolute -right-10 -top-10 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl group-hover:bg-blue-500/20 transition-all pointer-events-none" />

                <div>
                  {/* Rating & Highlight Badge */}
                  <div className="flex items-center justify-between mb-6 gap-2">
                    <StarRating rating={review.rating} />
                    <span className="text-xs px-2.5 py-1 rounded-full glass font-medium text-[var(--accent-light)] border border-[var(--border)]">
                      {review.highlight}
                    </span>
                  </div>

                  {/* Quote */}
                  <blockquote className="text-base sm:text-lg leading-relaxed mb-8 italic" style={{ color: 'var(--text)' }}>
                    “{review.quote}”
                  </blockquote>
                </div>

                {/* Author Info */}
                <div className="flex items-center gap-4 pt-6 border-t border-[var(--border)]">
                  {/* Avatar Circle */}
                  <div
                    className={`w-12 h-12 rounded-full shrink-0 flex items-center justify-center font-bold text-white text-base shadow-inner ${
                      review.avatarStyle === 'gradient-silver'
                        ? 'bg-gradient-to-br from-[#C0C8D4] to-[#64748B]'
                        : 'bg-gradient-to-br from-[#3B82F6] to-[#1D4ED8]'
                    }`}
                  >
                    {review.avatarInitials}
                  </div>

                  <div>
                    <h3 className="font-display font-semibold text-lg text-[var(--text)] leading-snug">
                      {review.name}
                    </h3>
                    <p className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
                      {review.role}
                    </p>
                  </div>
                </div>
              </motion.div>
            </BlurryItem>
          ))}
        </BlurryStagger>
      </section>

      {/* ===== WALL OF LOVE (Grid of 6 Cards) ===== */}
      <section className="relative z-10 px-6 lg:px-10 max-w-7xl mx-auto py-16 md:py-24">
        <BlurryReveal>
          <div className="text-center mb-16">
            <span className="text-xs uppercase tracking-widest font-bold" style={{ color: 'var(--text-dim)' }}>
              Wall of Love
            </span>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight">
              Trusted by <span className="gradient-text">thousands of teams</span>
            </h2>
            <p className="mt-4 text-base sm:text-lg max-w-xl mx-auto" style={{ color: 'var(--text-muted)' }}>
              See what creators, marketers, and agency leaders say about AI STUDIO.
            </p>
          </div>
        </BlurryReveal>

        <BlurryStagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" stagger={0.08}>
          {WALL_OF_LOVE.map((review, i) => (
            <BlurryItem key={i}>
              <motion.div
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="glass rounded-2xl p-6 sm:p-8 flex flex-col justify-between h-full border border-[var(--border)] hover:border-[var(--border-bright)] transition-colors shadow-md"
              >
                <div>
                  <div className="mb-4">
                    <StarRating rating={review.rating} />
                  </div>
                  <p className="text-sm sm:text-base leading-relaxed mb-6" style={{ color: 'var(--text)' }}>
                    “{review.quote}”
                  </p>
                </div>

                <div className="flex items-center gap-3.5 pt-4 border-t border-[var(--border)]">
                  <div
                    className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center font-bold text-white text-sm ${
                      review.avatarStyle === 'gradient-silver'
                        ? 'bg-gradient-to-br from-[#C0C8D4] to-[#64748B]'
                        : 'bg-gradient-to-br from-[#3B82F6] to-[#1D4ED8]'
                    }`}
                  >
                    {review.avatarInitials}
                  </div>
                  <div>
                    <h4 className="font-display font-semibold text-sm sm:text-base text-[var(--text)]">
                      {review.name}
                    </h4>
                    <p className="text-xs text-[var(--text-muted)]">{review.role}</p>
                  </div>
                </div>
              </motion.div>
            </BlurryItem>
          ))}
        </BlurryStagger>
      </section>

      {/* ===== USE CASES SECTION ===== */}
      <section className="relative z-10 px-6 lg:px-10 max-w-7xl mx-auto py-16 md:py-28">
        <BlurryReveal>
          <div className="text-center mb-16">
            <span className="text-xs uppercase tracking-widest font-bold" style={{ color: 'var(--accent-light)' }}>
              Versatile AI Generation
            </span>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight">
              How creators use <span className="gradient-text-blue">AI STUDIO</span>
            </h2>
            <p className="mt-4 text-base sm:text-lg max-w-2xl mx-auto" style={{ color: 'var(--text-muted)' }}>
              From high-performing ecommerce hooks to viral social campaigns — generate ads tailored for every format.
            </p>
          </div>
        </BlurryReveal>

        <BlurryStagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" stagger={0.1}>
          {USE_CASES.map((uc, i) => (
            <BlurryItem key={i}>
              <motion.div
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2 }}
                className="glass rounded-2xl p-7 flex flex-col justify-between h-full border border-[var(--border)] group hover:border-[var(--accent)]/50 transition-all shadow-md"
              >
                <div>
                  {/* Icon Container */}
                  <div className="w-12 h-12 rounded-xl glass border border-[var(--border)] flex items-center justify-center text-[var(--accent-light)] mb-6 group-hover:scale-110 group-hover:bg-[var(--accent)]/10 transition-all">
                    {uc.icon}
                  </div>

                  <h3 className="font-display font-bold text-lg sm:text-xl text-[var(--text)] mb-3">
                    {uc.title}
                  </h3>

                  <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                    {uc.desc}
                  </p>
                </div>
              </motion.div>
            </BlurryItem>
          ))}
        </BlurryStagger>
      </section>

      {/* ===== CTA SECTION ===== */}
      <section className="relative z-10 px-6 lg:px-10 max-w-7xl mx-auto py-20 md:py-32">
        <BlurryReveal>
          <div className="glass rounded-3xl p-10 sm:p-14 md:p-20 border border-[var(--border)] border-glow text-center relative overflow-hidden shadow-2xl">
            {/* Background Orbs inside CTA */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-3xl mx-auto">
              <span className="text-xs uppercase tracking-widest font-bold" style={{ color: 'var(--accent-light)' }}>
                One idea. Complete ad.
              </span>

              <h2 className="mt-4 font-display text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-tight">
                Start creating ads your <br className="hidden sm:inline" />
                <span className="gradient-text">audience will love.</span>
              </h2>

              <p className="mt-6 text-base sm:text-lg md:text-xl max-w-2xl mx-auto leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                Generate your first complete ad campaign in under 60 seconds with our AI Creative Director.
              </p>

              <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                  <Link
                    to="/"
                    className="inline-flex items-center justify-center gap-3 px-8 py-4 rounded-xl text-base font-semibold text-white shadow-lg shadow-blue-500/25 transition-all"
                    style={{ background: 'var(--gradient-accent)' }}
                  >
                    <span>Create Your First Ad</span>
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </Link>
                </motion.div>
              </div>
            </div>
          </div>
        </BlurryReveal>
      </section>
    </div>
  );
}
