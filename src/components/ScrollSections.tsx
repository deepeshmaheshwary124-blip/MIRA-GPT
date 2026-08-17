import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const STEPS = [
  {
    number: '01',
    title: 'Understand',
    description:
      'Your prompt is parsed into a complete creative brief — platform, format, tone, hook, and call-to-action — all inferred from a single sentence.',
  },
  {
    number: '02',
    title: 'Create',
    description:
      'The studio generates a full ad concept, directing visual style, composition, and messaging to match your brand and platform perfectly.',
  },
  {
    number: '03',
    title: 'Deliver',
    description:
      'Receive a polished, production-ready creative — ready to download, share, or iterate with variations in seconds.',
  },
]

const AD_TYPES = [
  'Reel',
  'Story Ad',
  'Pre-roll',
  'Carousel',
  'Display',
  'Short',
  'Banner',
  'Bumper',
  'Sponsored',
  'UGC',
  'Shoppable',
  'Branded',
]

function useRevealAnimation() {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      const elements = ref.current?.querySelectorAll('.blur-reveal')
      elements?.forEach((el) => {
        gsap.to(el, {
          opacity: 1,
          filter: 'blur(0px)',
          y: 0,
          duration: 1.2,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
        })
      })
    }, ref)

    return () => ctx.revert()
  }, [])

  return ref
}

export default function ScrollSections() {
  const ref = useRevealAnimation()

  return (
    <section ref={ref} className="relative z-10">
      {/* How it works */}
      <div className="max-w-6xl mx-auto px-6 sm:px-8 py-24 sm:py-32">
        <div className="blur-reveal mb-16 text-center">
          <span className="text-xs font-medium tracking-[0.25em] text-muted uppercase">
            How it works
          </span>
          <h2 className="mt-4 text-3xl sm:text-5xl font-light leading-tight">
            From sentence to <span className="italic text-accent">finished ad</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {STEPS.map((step) => (
            <div key={step.number} className="blur-reveal">
              <div className="glass rounded-2xl p-8 h-full">
                <div className="text-accent text-sm font-medium tracking-wider mb-4">
                  {step.number}
                </div>
                <h3 className="text-xl font-light mb-3 text-text">{step.title}</h3>
                <p className="text-muted text-sm leading-relaxed">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Every format */}
      <div className="max-w-6xl mx-auto px-6 sm:px-8 py-24 sm:py-32 border-t border-border">
        <div className="blur-reveal mb-12 text-center">
          <span className="text-xs font-medium tracking-[0.25em] text-muted uppercase">
            Every format
          </span>
          <h2 className="mt-4 text-3xl sm:text-5xl font-light leading-tight">
            Built for <span className="italic text-accent">every channel</span>
          </h2>
        </div>

        <div className="blur-reveal flex flex-wrap justify-center gap-3">
          {AD_TYPES.map((type) => (
            <div
              key={type}
              className="glass rounded-full px-5 py-2.5 text-sm text-muted hover:text-text transition-colors duration-300"
            >
              {type}
            </div>
          ))}
        </div>
      </div>

      {/* Creative Workspace */}
      <div className="max-w-6xl mx-auto px-6 sm:px-8 py-24 sm:py-32 border-t border-border">
        <div className="blur-reveal mb-12 text-center">
          <span className="text-xs font-medium tracking-[0.25em] text-muted uppercase">
            Creative Workspace
          </span>
          <h2 className="mt-4 text-3xl sm:text-5xl font-light leading-tight">
            A studio that <span className="italic text-accent">thinks with you</span>
          </h2>
        </div>

        {/* 3-panel layout preview */}
        <div className="blur-reveal">
          <div className="glass rounded-2xl overflow-hidden">
            <div className="grid lg:grid-cols-[200px_1fr_240px] min-h-[480px]">
              {/* Left nav */}
              <div className="border-r border-border p-5 hidden lg:block">
                <div className="text-xs text-muted tracking-wider uppercase mb-4">
                  Projects
                </div>
                <div className="space-y-2">
                  {['Campaign A', 'Q3 Launch', 'Holiday Set', 'Test Variants'].map(
                    (name, i) => (
                      <div
                        key={name}
                        className={`text-sm px-3 py-2 rounded-lg transition-colors ${
                          i === 0
                            ? 'bg-accent/10 text-accent'
                            : 'text-muted hover:text-text'
                        }`}
                      >
                        {name}
                      </div>
                    )
                  )}
                </div>
                <div className="mt-6 pt-6 border-t border-border">
                  <div className="text-xs text-muted tracking-wider uppercase mb-3">
                    Assets
                  </div>
                  <div className="space-y-1.5">
                    {['Images', 'Video', 'Copy'].map((asset) => (
                      <div
                        key={asset}
                        className="text-sm text-muted hover:text-text cursor-pointer transition-colors"
                      >
                        {asset}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Center preview */}
              <div className="p-6 flex items-center justify-center">
                <div className="w-full max-w-xs aspect-[3/4] glass rounded-xl overflow-hidden relative">
                  <div className="absolute inset-0 bg-gradient-to-br from-accent/10 via-transparent to-[#5B7A9E]/10" />
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                    <div className="w-16 h-16 rounded-full glass flex items-center justify-center mb-4">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-accent">
                        <polygon points="5 3 19 12 5 21 5 3" />
                      </svg>
                    </div>
                    <p className="text-text text-sm leading-snug italic">
                      Preview
                    </p>
                    <p className="text-muted text-xs mt-2">
                      Your generated creative
                    </p>
                  </div>
                </div>
              </div>

              {/* Right controls */}
              <div className="border-t lg:border-t-0 lg:border-l border-border p-5">
                <div className="text-xs text-muted tracking-wider uppercase mb-4">
                  Controls
                </div>
                <div className="space-y-5">
                  <div>
                    <div className="text-xs text-muted mb-2">Format</div>
                    <div className="glass rounded-lg px-3 py-2 text-sm text-text">
                      Reel
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted mb-2">Tone</div>
                    <div className="glass rounded-lg px-3 py-2 text-sm text-text">
                      Warm
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted mb-2">Duration</div>
                    <div className="glass rounded-lg px-3 py-2 text-sm text-text">
                      15s
                    </div>
                  </div>
                  <button className="w-full bg-accent text-bg text-sm font-medium py-2.5 rounded-lg hover:bg-[#d4775a] transition-colors duration-300">
                    Regenerate
                  </button>
                </div>
              </div>
            </div>

            {/* Variations grid at bottom */}
            <div className="border-t border-border p-5">
              <div className="text-xs text-muted tracking-wider uppercase mb-3">
                Variations
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="aspect-square glass rounded-lg flex items-center justify-center hover:bg-surface transition-colors duration-300"
                  >
                    <div className="w-6 h-6 rounded border border-border" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
