import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import BlurryReveal, { BlurryStagger, BlurryItem } from '../components/BlurryReveal';

export default function About() {
  const missions = [
    {
      title: 'One Idea to Complete Ad',
      description:
        'Transform raw concepts into production-ready video, image, and copy ad assets instantly with zero manual overhead.',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
        </svg>
      ),
      tag: 'AUTOMATION',
    },
    {
      title: 'Creative AI That Feels Human',
      description:
        'Powered by multimodal models trained on high-converting ad campaigns, preserving narrative nuance and genuine emotion.',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2a8 8 0 0 0-8 8c0 5.25 7 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
      ),
      tag: 'NARRATIVE',
    },
    {
      title: 'Made for Creators, Not Corporations',
      description:
        'Democratizing enterprise-grade ad creation so solo founders, indie creators, and boutique teams out-compete massive agency budgets.',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      ),
      tag: 'EMPOWERMENT',
    },
    {
      title: 'Built for Every Platform',
      description:
        'Seamlessly generate pixel-perfect aspect ratios and platform-tailored hooks for TikTok, Instagram Reels, YouTube Shorts, Meta, and LinkedIn.',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
          <line x1="8" y1="21" x2="16" y2="21" />
          <line x1="12" y1="17" x2="12" y2="21" />
        </svg>
      ),
      tag: 'OMNICHANNEL',
    },
  ];

  const stats = [
    { value: '10K+', label: 'Ads Created', desc: 'Across video, image, and text formats' },
    { value: '50+', label: 'Countries', desc: 'Global community of creators & brands' },
    { value: '4.9/5', label: 'Creator Rating', desc: 'Satisfaction rate across thousands of reviews' },
    { value: '< 60s', label: 'Avg Generation Time', desc: 'From prompt input to full asset export' },
  ];

  const values = [
    {
      number: '01',
      title: 'Authenticity over perfection',
      description:
        'Real conversion stems from genuine human resonance, not sterile corporate polished noise. We build models that preserve heart, edge, and personality in every output.',
    },
    {
      number: '02',
      title: 'Speed without compromise',
      description:
        'Speed is the ultimate unfair advantage in performance marketing. We eliminate days of tedious production so you can test, iterate, and scale winning campaigns in minutes.',
    },
    {
      number: '03',
      title: 'Creative freedom for all',
      description:
        'Budget size should never dictate the quality of your message. Every founder, creator, and storyteller deserves access to tier-one advertising infrastructure.',
    },
  ];

  return (
    <div className="relative min-h-screen pt-24 pb-16 overflow-hidden">
      {/* 1. HERO SECTION */}
      <section className="max-w-7xl mx-auto px-6 lg:px-10 py-20 lg:py-28 relative z-10">
        <BlurryReveal>
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border glass" style={{ borderColor: 'var(--border-bright)' }}>
              <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: 'var(--accent)' }} />
              <span className="text-xs font-semibold tracking-wider uppercase font-display" style={{ color: 'var(--silver)' }}>
                About AI STUDIO
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(59, 130, 246, 0.15)', color: 'var(--accent-light)' }}>
                One idea. Complete ad.
              </span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-tight gradient-text">
              We're building the future of advertising.
            </h1>

            <p className="text-lg sm:text-xl md:text-2xl leading-relaxed max-w-3xl mx-auto font-light" style={{ color: 'var(--text-muted)' }}>
              AI STUDIO democratizes high-impact creative production. We turn singular concepts into complete, platform-native ad campaigns across video, visual, and copy—in under 60 seconds.
            </p>

            <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
              <Link to="/">
                <motion.button
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  className="px-8 py-4 rounded-xl text-base font-semibold text-white shadow-lg transition-all flex items-center gap-3"
                  style={{ background: 'var(--gradient-accent)', boxShadow: '0 10px 30px var(--accent-glow)' }}
                >
                  <span>Experience the Studio</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </motion.button>
              </Link>
            </div>
          </div>
        </BlurryReveal>
      </section>

      {/* 2. MISSION SECTION */}
      <section className="max-w-7xl mx-auto px-6 lg:px-10 py-20 relative z-10">
        <BlurryReveal className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <p className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--text-dim)' }}>
            OUR MISSION
          </p>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight" style={{ color: 'var(--text)' }}>
            Redefining how stories are told and ads are created.
          </h2>
          <p className="text-sm sm:text-base" style={{ color: 'var(--text-muted)' }}>
            Built from the ground up to replace friction with instant creative flow.
          </p>
        </BlurryReveal>

        <BlurryStagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {missions.map((item, idx) => (
            <BlurryItem key={idx}>
              <motion.div
                whileHover={{ y: -4, scale: 1.02 }}
                transition={{ duration: 0.2 }}
                className="glass rounded-2xl p-8 h-full flex flex-col justify-between relative overflow-hidden group border border-transparent transition-all hover:border-blue-500/30"
              >
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center transition-colors group-hover:scale-110" style={{ background: 'rgba(59, 130, 246, 0.1)', color: 'var(--accent-light)' }}>
                      {item.icon}
                    </div>
                    <span className="text-[10px] font-bold tracking-widest px-2.5 py-1 rounded-full uppercase" style={{ background: 'rgba(255, 255, 255, 0.04)', color: 'var(--text-dim)' }}>
                      {item.tag}
                    </span>
                  </div>

                  <h3 className="font-display text-xl font-semibold tracking-tight" style={{ color: 'var(--text)' }}>
                    {item.title}
                  </h3>

                  <p className="text-sm leading-relaxed font-normal" style={{ color: 'var(--text-muted)' }}>
                    {item.description}
                  </p>
                </div>
              </motion.div>
            </BlurryItem>
          ))}
        </BlurryStagger>
      </section>

      {/* 3. STATS SECTION */}
      <section className="max-w-7xl mx-auto px-6 lg:px-10 py-20 relative z-10">
        <BlurryReveal className="text-center max-w-xl mx-auto mb-12">
          <p className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--text-dim)' }}>
            IMPACT AT A GLANCE
          </p>
        </BlurryReveal>

        <BlurryStagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, idx) => (
            <BlurryItem key={idx}>
              <motion.div
                whileHover={{ y: -4, scale: 1.02 }}
                className="glass rounded-2xl p-8 text-center relative overflow-hidden group border"
                style={{ borderColor: 'var(--border)' }}
              >
                <div className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mb-2 gradient-text-blue">
                  {stat.value}
                </div>
                <div className="text-base font-semibold mb-1" style={{ color: 'var(--text)' }}>
                  {stat.label}
                </div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {stat.desc}
                </div>
              </motion.div>
            </BlurryItem>
          ))}
        </BlurryStagger>
      </section>

      {/* 4. STORY SECTION */}
      <section className="max-w-7xl mx-auto px-6 lg:px-10 py-20 lg:py-32 relative z-10">
        <BlurryReveal>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Left column */}
            <div className="space-y-6">
              <p className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--text-dim)' }}>
                OUR STORY
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-tight" style={{ color: 'var(--text)' }}>
                Founded in 2026 to dismantle the traditional agency tax.
              </h2>

              <div className="space-y-4 text-base leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                <p>
                  In early 2026, we witnessed a recurring bottleneck: brilliant founders, small businesses, and agile growth teams were consistently held back by the astronomical costs and sluggish turnarounds of legacy ad agencies. Paying $20,000+ for a single ad bundle taking weeks to produce was no longer viable in a fast-moving digital ecosystem.
                </p>
                <p>
                  We asked a fundamental question: What if a creator could describe a single product concept, and an intelligent engine could instantly generate studio-quality video, cinematic visual assets, persuasive hooks, and ready-to-launch ad copy tailored for every major advertising channel?
                </p>
                <p>
                  That vision became <strong style={{ color: 'var(--text)' }}>AI STUDIO</strong>. Built with custom multimodal pipelines, real-time voice generation, and high-converting ad analytics, AI STUDIO puts full agency capabilities directly into the hands of anyone with a compelling idea.
                </p>
              </div>
            </div>

            {/* Right column: Visual Element */}
            <div className="relative">
              <motion.div
                whileHover={{ scale: 1.01 }}
                className="glass rounded-3xl p-8 lg:p-10 relative overflow-hidden border border-glow shadow-2xl"
                style={{
                  background: 'linear-gradient(135deg, rgba(12, 18, 30, 0.85) 0%, rgba(10, 22, 40, 0.95) 100%)',
                  borderColor: 'var(--border-bright)',
                }}
              >
                {/* Background ambient lighting */}
                <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full blur-3xl opacity-20 pointer-events-none" style={{ background: 'var(--accent)' }} />
                <div className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full blur-3xl opacity-15 pointer-events-none" style={{ background: 'var(--silver)' }} />

                <div className="relative z-10 space-y-6">
                  {/* Top visual node bar */}
                  <div className="flex items-center justify-between pb-6 border-b" style={{ borderColor: 'var(--border)' }}>
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 rounded-full bg-red-500/80" />
                      <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                      <div className="w-3 h-3 rounded-full bg-green-500/80" />
                    </div>
                    <span className="text-xs font-mono font-medium px-3 py-1 rounded-full glass" style={{ color: 'var(--accent-light)' }}>
                      ai-studio-engine // v2.6
                    </span>
                  </div>

                  {/* Flow items mock */}
                  <div className="space-y-4">
                    <div className="p-4 rounded-xl glass border flex items-center gap-4" style={{ borderColor: 'var(--border)' }}>
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ background: 'var(--gradient-accent)' }}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                          <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                        </svg>
                      </div>
                      <div className="overflow-hidden">
                        <div className="text-xs font-mono" style={{ color: 'var(--text-dim)' }}>01 // PROMPT INPUT</div>
                        <div className="text-sm font-semibold truncate" style={{ color: 'var(--text)' }}>"Ergonomic workspace chair for peak focus"</div>
                      </div>
                    </div>

                    <div className="flex justify-center">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: 'var(--accent)' }}>
                        <path d="M12 5v14M19 12l-7 7-7-7" />
                      </svg>
                    </div>

                    <div className="p-4 rounded-xl glass border flex items-center gap-4" style={{ borderColor: 'var(--border-bright)' }}>
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ background: 'rgba(59, 130, 246, 0.2)', color: 'var(--accent-light)' }}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <circle cx="12" cy="12" r="10" />
                          <path d="m10 15 5-3-5-3v6z" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <div className="text-xs font-mono" style={{ color: 'var(--accent-light)' }}>02 // MULTIMODAL SYNTHESIS</div>
                        <div className="text-sm font-semibold flex items-center justify-between" style={{ color: 'var(--text)' }}>
                          <span>Video, Voiceover & 4K Graphics</span>
                          <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-normal">Ready &lt;45s</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-center">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: 'var(--accent)' }}>
                        <path d="M12 5v14M19 12l-7 7-7-7" />
                      </svg>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      {['TikTok 9:16', 'Meta Feed 1:1', 'YouTube 16:9'].map((platform, i) => (
                        <div key={i} className="p-3 rounded-lg text-center glass border" style={{ borderColor: 'var(--border)' }}>
                          <div className="text-[10px] font-mono" style={{ color: 'var(--text-dim)' }}>EXPORT</div>
                          <div className="text-xs font-semibold" style={{ color: 'var(--silver)' }}>{platform}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </BlurryReveal>
      </section>

      {/* 5. VALUES SECTION */}
      <section className="max-w-7xl mx-auto px-6 lg:px-10 py-20 relative z-10">
        <BlurryReveal className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <p className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--text-dim)' }}>
            OUR VALUES
          </p>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight" style={{ color: 'var(--text)' }}>
            Guiding principles behind everything we build.
          </h2>
        </BlurryReveal>

        <BlurryStagger className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {values.map((val, idx) => (
            <BlurryItem key={idx}>
              <motion.div
                whileHover={{ y: -4, scale: 1.02 }}
                transition={{ duration: 0.2 }}
                className="glass rounded-2xl p-8 h-full flex flex-col justify-between relative overflow-hidden group border"
                style={{ borderColor: 'var(--border)' }}
              >
                <div className="space-y-4">
                  <span className="font-display text-3xl font-bold gradient-text-silver block mb-2">
                    {val.number}
                  </span>
                  <h3 className="font-display text-2xl font-bold tracking-tight" style={{ color: 'var(--text)' }}>
                    {val.title}
                  </h3>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                    {val.description}
                  </p>
                </div>
              </motion.div>
            </BlurryItem>
          ))}
        </BlurryStagger>
      </section>

      {/* 6. CTA SECTION */}
      <section className="max-w-7xl mx-auto px-6 lg:px-10 py-24 lg:py-32 relative z-10">
        <BlurryReveal>
          <div
            className="glass rounded-3xl p-10 md:p-16 text-center relative overflow-hidden border-glow shadow-2xl"
            style={{
              background: 'linear-gradient(135deg, rgba(12, 18, 30, 0.9) 0%, rgba(10, 22, 40, 0.95) 100%)',
            }}
          >
            {/* Ambient background orb */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
              <div className="w-[500px] h-[500px] rounded-full blur-3xl" style={{ background: 'var(--accent)' }} />
            </div>

            <div className="relative z-10 max-w-3xl mx-auto space-y-8">
              <span className="text-xs font-semibold tracking-widest uppercase px-4 py-1.5 rounded-full glass inline-block" style={{ color: 'var(--accent-light)', borderColor: 'var(--border-bright)' }}>
                THE STUDIO AWAITS
              </span>

              <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-tight gradient-text">
                Join the creative revolution.
              </h2>

              <p className="text-base sm:text-lg md:text-xl font-light leading-relaxed max-w-2xl mx-auto" style={{ color: 'var(--text-muted)' }}>
                Stop spending weeks and thousands on ad production. Turn your next idea into high-converting video, image, and copy ads in under 60 seconds.
              </p>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link to="/">
                  <motion.button
                    whileHover={{ scale: 1.04, y: -2 }}
                    whileTap={{ scale: 0.96 }}
                    className="w-full sm:w-auto px-9 py-4 rounded-xl text-base font-semibold text-white shadow-xl transition-all flex items-center justify-center gap-3"
                    style={{ background: 'var(--gradient-accent)', boxShadow: '0 12px 35px var(--accent-glow)' }}
                  >
                    <span>Launch AI Studio</span>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </motion.button>
                </Link>
                <Link to="/pricing">
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className="w-full sm:w-auto px-8 py-4 rounded-xl text-base font-medium glass transition-all"
                    style={{ color: 'var(--text)', borderColor: 'var(--border-bright)' }}
                  >
                    View Pricing Plans
                  </motion.button>
                </Link>
              </div>
            </div>
          </div>
        </BlurryReveal>
      </section>
    </div>
  );
}
