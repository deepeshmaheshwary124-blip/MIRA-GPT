import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import BlurryReveal, { BlurryStagger, BlurryItem } from '../components/BlurryReveal';
import { createCreativeBrief, type OrchestratorResult } from '../lib/ai/orchestrator';
import VideoAd from '../components/VideoAd';
import { generateVideo, isVideoConfigured } from '../lib/ai/replicate';

type State = 'idle' | 'brief' | 'generating' | 'result';

const PLACEHOLDERS = [
  'Make a UGC ad for my coffee brand on Instagram...',
  'Launch my new skincare serum on TikTok...',
  'Create a cinematic ad for these sneakers...',
  'Promote my app with a 15-second hook...',
  'Make a Black Friday campaign for my store...',
];

const GEN_MESSAGES = [
  'Understanding the brief...',
  'Analyzing target audience...',
  'Crafting the hook...',
  'Building the concept...',
  'Directing visual style...',
  'Compositing the creative...',
  'Polishing the final ad...',
];

const FEATURES = [
  { icon: 'M13 10V3L4 14h7v7l9-11h-7z', title: 'Prompt to Ad', desc: 'Type one sentence. Get a complete ad — strategy, script, visuals, and CTA.' },
  { icon: 'M23 7l-7 5 7 5V7z M1 5h15v14H1z', title: 'Video Ads', desc: 'Generate UGC-style video ads that look human-filmed, not AI-generated.' },
  { icon: 'M12 2l2.4 7.4H22l-6 4.4 2.3 7.2L12 16.6 5.7 21l2.3-7.2-6-4.4h7.6z', title: 'AI Strategy', desc: 'The Creative Director AI analyzes your product, audience, and angle before generating.' },
  { icon: 'M3 3h18v18H3z M3 9h18 M9 21V9', title: 'Multi-Scene Storyboard', desc: 'Every ad is a structured storyboard — hook, problem, solution, proof, CTA.' },
  { icon: 'M9 18V5l12-2v13 M9 13l12-2 M6 18a3 3 0 100 6 3 3 0 000-6z', title: 'Voice & Captions', desc: 'Natural narration with synchronized captions in multiple styles and languages.' },
  { icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3-2 3 2 3-2 3 2 3-2z', title: 'Brand Kits', desc: 'Save your brand colors, fonts, logo, and voice. Every ad stays on-brand.' },
];

const PLATFORMS = ['TikTok', 'Instagram Reels', 'YouTube Shorts', 'Facebook', 'Stories', 'YouTube Ads'];

export default function Home() {
  const [state, setState] = useState<State>('idle');
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState<OrchestratorResult | null>(null);
  const [genIndex, setGenIndex] = useState(0);
  const [error, setError] = useState('');
  const [placeholderIdx, setPlaceholderIdx] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIdx(i => (i + 1) % PLACEHOLDERS.length);
    }, 3500);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (state === 'generating') {
      setGenIndex(0);
      const interval = setInterval(() => {
        setGenIndex(i => {
          if (i >= GEN_MESSAGES.length - 1) {
            clearInterval(interval);
            return i;
          }
          return i + 1;
        });
      }, 700);
      return () => clearInterval(interval);
    }
  }, [state]);

  const handleSubmit = async () => {
    if (!prompt.trim()) return;
    setState('brief');
    setError('');
    setTimeout(() => scrollRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  const handleGenerate = async () => {
    setState('generating');
    setError('');
    try {
      const res = await createCreativeBrief(prompt);
      setResult(res);
      setTimeout(() => {
        setState('result');
        setTimeout(() => scrollRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
      }, 5000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Generation failed');
      setState('brief');
    }
  };

  const handleReset = () => {
    setState('idle');
    setPrompt('');
    setResult(null);
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="relative">
      {/* ===== HERO ===== */}
      <section className="min-h-screen flex flex-col items-center justify-center px-6 pt-16 pb-24 relative z-10">
        <BlurryReveal delay={0.1}>
          <div className="text-center mb-4">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs font-medium tracking-wider uppercase" style={{ color: 'var(--accent-light)' }}>
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
              AI Advertising Studio
            </span>
          </div>
        </BlurryReveal>

        <BlurryReveal delay={0.25} duration={0.8}>
          <h1 className="font-display text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold text-center leading-[0.95] tracking-tight max-w-5xl">
            <span className="gradient-text">One idea.</span>
            <br />
            <span className="gradient-text-blue">Complete ad.</span>
          </h1>
        </BlurryReveal>

        <BlurryReveal delay={0.45}>
          <p className="mt-6 text-lg md:text-xl text-center max-w-2xl leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            Type a single sentence. AI STUDIO turns it into a complete, professionally structured, ready-to-publish advertisement.
          </p>
        </BlurryReveal>

        {/* Prompt composer */}
        <BlurryReveal delay={0.65} className="w-full max-w-2xl mt-10">
          <div className="relative">
            <motion.div
              animate={{ boxShadow: prompt ? '0 0 40px rgba(59,130,246,0.15)' : '0 0 0px rgba(59,130,246,0)' }}
              className="glass-bright rounded-2xl p-2 border-glow"
            >
              <div className="flex items-center gap-2">
                <input
                  value={prompt}
                  onChange={e => setPrompt(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                  placeholder={PLACEHOLDERS[placeholderIdx]}
                  className="flex-1 px-4 py-4 bg-transparent text-base sm:text-lg outline-none"
                  style={{ color: 'var(--text)' }}
                />
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleSubmit}
                  className="px-5 sm:px-7 py-4 rounded-xl text-sm sm:text-base font-semibold text-white shrink-0"
                  style={{ background: 'var(--gradient-accent)' }}
                >
                  <span className="hidden sm:inline">Create Ad</span>
                  <svg className="sm:hidden" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </motion.button>
              </div>
            </motion.div>
          </div>
        </BlurryReveal>

        {/* Platform badges */}
        <BlurryReveal delay={0.85}>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <span className="text-xs" style={{ color: 'var(--text-dim)' }}>Optimized for</span>
            {PLATFORMS.map(p => (
              <span key={p} className="px-3 py-1 text-xs font-medium rounded-lg glass" style={{ color: 'var(--text-muted)' }}>
                {p}
              </span>
            ))}
          </div>
        </BlurryReveal>

        {/* Scroll hint */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--text-dim)" strokeWidth="2">
            <path d="M12 5v14M5 12l7 7 7-7" />
          </svg>
        </motion.div>
      </section>

      {/* ===== CREATIVE BRIEF / GENERATION / RESULT ===== */}
      <AnimatePresence mode="wait">
        {(state === 'brief' || state === 'generating' || state === 'result') && (
          <motion.div
            ref={scrollRef}
            initial={{ opacity: 0, y: 40, filter: 'blur(20px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -20, filter: 'blur(20px)' }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 px-6 pb-32"
          >
            <div className="max-w-3xl mx-auto">
              {state === 'brief' && (
                <BriefCard prompt={prompt} onGenerate={handleGenerate} error={error} />
              )}
              {state === 'generating' && <GeneratingView messages={GEN_MESSAGES} index={genIndex} />}
              {state === 'result' && result && <ResultView result={result} onReset={handleReset} />}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== HOW IT WORKS ===== */}
      {state === 'idle' && (
        <section className="relative z-10 px-6 py-20 md:py-32">
          <div className="max-w-7xl mx-auto">
            <BlurryReveal>
              <div className="text-center mb-16">
                <span className="text-xs uppercase tracking-wider font-semibold" style={{ color: 'var(--text-dim)' }}>How it works</span>
                <h2 className="mt-4 font-display text-3xl md:text-5xl font-bold tracking-tight">
                  From <span className="gradient-text-blue">prompt</span> to <span className="gradient-text-silver">finished ad</span>
                </h2>
                <p className="mt-4 text-lg max-w-xl mx-auto" style={{ color: 'var(--text-muted)' }}>
                  The Creative Director AI handles strategy, script, visuals, and editing — automatically.
                </p>
              </div>
            </BlurryReveal>

            <BlurryStagger className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { num: '01', title: 'Describe your ad', desc: 'Type what you want in plain English. No prompts, no templates, no complex settings.' },
                { num: '02', title: 'AI builds the strategy', desc: 'The Creative Director analyzes your product, audience, and angle — then writes the script, storyboard, and visual direction.' },
                { num: '03', title: 'Get a finished ad', desc: 'Receive a complete ad creative — image or video, with hooks, captions, and CTA. Ready to publish.' },
              ].map((step, i) => (
                <BlurryItem key={i}>
                  <motion.div whileHover={{ y: -6 }} className="glass rounded-2xl p-8 h-full">
                    <div className="font-display text-5xl font-bold mb-4 gradient-text-blue opacity-50">{step.num}</div>
                    <h3 className="text-xl font-semibold mb-2" style={{ color: 'var(--text)' }}>{step.title}</h3>
                    <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>{step.desc}</p>
                  </motion.div>
                </BlurryItem>
              ))}
            </BlurryStagger>
          </div>
        </section>
      )}

      {/* ===== FEATURES ===== */}
      {state === 'idle' && (
        <section className="relative z-10 px-6 py-20 md:py-32">
          <div className="max-w-7xl mx-auto">
            <BlurryReveal>
              <div className="text-center mb-16">
                <span className="text-xs uppercase tracking-wider font-semibold" style={{ color: 'var(--text-dim)' }}>Features</span>
                <h2 className="mt-4 font-display text-3xl md:text-5xl font-bold tracking-tight">
                  Everything you need to <span className="gradient-text">create ads that convert</span>
                </h2>
              </div>
            </BlurryReveal>

            <BlurryStagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {FEATURES.map((f, i) => (
                <BlurryItem key={i}>
                  <motion.div
                    whileHover={{ y: -4, scale: 1.02 }}
                    className="glass rounded-2xl p-8 h-full transition-all"
                  >
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-5" style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)' }}>
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--accent-light)" strokeWidth="2">
                        <path d={f.icon} />
                      </svg>
                    </div>
                    <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--text)' }}>{f.title}</h3>
                    <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>{f.desc}</p>
                  </motion.div>
                </BlurryItem>
              ))}
            </BlurryStagger>
          </div>
        </section>
      )}

      {/* ===== CTA ===== */}
      {state === 'idle' && (
        <section className="relative z-10 px-6 py-20 md:py-32">
          <BlurryReveal>
            <div className="max-w-3xl mx-auto text-center">
              <h2 className="font-display text-4xl md:text-6xl font-bold tracking-tight">
                Ready to create your <span className="gradient-text-blue">first ad?</span>
              </h2>
              <p className="mt-4 text-lg" style={{ color: 'var(--text-muted)' }}>
                It takes 60 seconds. No design skills needed. No credit card to start.
              </p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="mt-8 px-8 py-4 rounded-xl text-base font-semibold text-white"
                style={{ background: 'var(--gradient-accent)', boxShadow: '0 8px 32px rgba(59,130,246,0.3)' }}
              >
                Start Creating
              </motion.button>
              <div className="mt-6">
                <Link to="/pricing" className="text-sm transition-colors hover:text-blue-400" style={{ color: 'var(--text-muted)' }}>
                  or see pricing →
                </Link>
              </div>
            </div>
          </BlurryReveal>
        </section>
      )}
    </div>
  );
}

// ===== BRIEF CARD =====
function BriefCard({ prompt, onGenerate, error }: { prompt: string; onGenerate: () => void; error: string }) {
  const [brief, setBrief] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Parse the prompt locally for instant brief display
    const lower = prompt.toLowerCase();
    let parsed = {
      product: 'Your Product',
      platform: 'Instagram',
      format: 'UGC',
      duration: '15s',
      tone: 'Authentic',
      hook: 'What if one decision could change everything?',
      cta: 'Learn more',
      audience: 'Social media users 22-35',
      visual: 'Natural lighting, authentic, shot on phone',
    };

    if (lower.includes('coffee') || lower.includes('latte')) {
      parsed = { product: 'Coffee Brand', platform: 'Instagram', format: 'UGC', duration: '15s', tone: 'Warm, inviting', hook: 'Your mornings deserve better.', cta: 'Brew yours today', audience: 'Coffee lovers 22-35', visual: 'Cozy kitchen, warm morning light, steam from cup' };
    } else if (lower.includes('skin') || lower.includes('beauty') || lower.includes('serum')) {
      parsed = { product: 'Skincare Product', platform: 'TikTok', format: 'UGC', duration: '20s', tone: 'Clean, aspirational', hook: 'Your skin is telling a story.', cta: 'Start your ritual', audience: 'Skincare enthusiasts 18-30', visual: 'Minimal bathroom, soft daylight, serum on skin' };
    } else if (lower.includes('sneaker') || lower.includes('shoe')) {
      parsed = { product: 'Sneakers', platform: 'YouTube', format: 'Cinematic', duration: '30s', tone: 'Bold, energetic', hook: 'Every step is a statement.', cta: 'Shop the drop', audience: 'Streetwear fans 16-28', visual: 'Urban environment, dynamic camera, sneaker on asphalt' };
    } else if (lower.includes('perfume') || lower.includes('fragrance')) {
      parsed = { product: 'Perfume', platform: 'Instagram', format: 'Cinematic', duration: '15s', tone: 'Sensual, mysterious', hook: 'A scent that haunts.', cta: 'Discover the essence', audience: 'Luxury buyers 25-45', visual: 'Dark studio, dramatic side lighting, bottle with mist' };
    } else if (lower.includes('app') || lower.includes('mobile')) {
      parsed = { product: 'Mobile App', platform: 'TikTok', format: 'UGC', duration: '15s', tone: 'Fun, engaging', hook: 'This app just saved me 3 hours.', cta: 'Download free', audience: 'Productivity users 20-40', visual: 'Screen recording, phone in hand, natural setting' };
    }

    setBrief(parsed);
    setLoading(false);
  }, [prompt]);

  if (loading) {
    return (
      <div className="glass rounded-2xl p-12 flex items-center justify-center">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} className="w-8 h-8 border-2 rounded-full" style={{ borderColor: 'var(--accent)', borderTopColor: 'transparent' }} />
      </div>
    );
  }

  const items = [
    { label: 'Product', value: brief.product },
    { label: 'Platform', value: brief.platform },
    { label: 'Format', value: brief.format },
    { label: 'Duration', value: brief.duration },
    { label: 'Tone', value: brief.tone },
    { label: 'Hook', value: brief.hook },
    { label: 'CTA', value: brief.cta },
    { label: 'Audience', value: brief.audience },
  ];

  return (
    <div className="glass-bright rounded-2xl p-6 md:p-10 border-glow">
      <div className="flex items-center gap-2 mb-6">
        <span className="text-xs uppercase tracking-wider font-semibold" style={{ color: 'var(--accent-light)' }}>Your Creative Brief</span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
        {items.map((item, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, filter: 'blur(10px)', y: 10 }}
            animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
            transition={{ delay: i * 0.05, duration: 0.4 }}
          >
            <div className="text-xs uppercase tracking-wider mb-1" style={{ color: 'var(--text-dim)' }}>{item.label}</div>
            <div className="text-sm font-medium" style={{ color: 'var(--text)' }}>{item.value}</div>
          </motion.div>
        ))}
      </div>

      <div className="mt-6 p-4 rounded-xl" style={{ background: 'rgba(59,130,246,0.05)', border: '1px solid rgba(59,130,246,0.1)' }}>
        <div className="text-xs uppercase tracking-wider mb-1" style={{ color: 'var(--text-dim)' }}>Visual Direction</div>
        <div className="text-sm" style={{ color: 'var(--text-muted)' }}>{brief.visual}</div>
      </div>

      {error && (
        <div className="mt-4 text-sm" style={{ color: '#ef4444' }}>{error}</div>
      )}

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={onGenerate}
        className="w-full mt-8 py-4 rounded-xl text-base font-semibold text-white"
        style={{ background: 'var(--gradient-accent)', boxShadow: '0 4px 24px rgba(59,130,246,0.25)' }}
      >
        Generate Creative
      </motion.button>
    </div>
  );
}

// ===== GENERATING VIEW =====
function GeneratingView({ messages, index }: { messages: string[]; index: number }) {
  return (
    <div className="glass-bright rounded-2xl p-8 md:p-12 border-glow">
      <div className="flex flex-col items-center text-center">
        {/* Animated orb */}
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-20 h-20 rounded-full mb-8"
          style={{ background: 'var(--gradient-accent)', boxShadow: '0 0 60px rgba(59,130,246,0.4)' }}
        />
        <div className="h-8 mb-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -10, filter: 'blur(8px)' }}
              transition={{ duration: 0.4 }}
              className="text-lg font-medium"
              style={{ color: 'var(--text)' }}
            >
              {messages[index]}
            </motion.div>
          </AnimatePresence>
        </div>
        {/* Progress bar */}
        <div className="w-full max-w-xs h-1 rounded-full overflow-hidden" style={{ background: 'var(--bg-elevated)' }}>
          <motion.div
            animate={{ width: `${((index + 1) / messages.length) * 100}%` }}
            transition={{ duration: 0.5 }}
            className="h-full rounded-full"
            style={{ background: 'var(--gradient-accent)' }}
          />
        </div>
      </div>
    </div>
  );
}

// ===== RESULT VIEW =====
function ResultView({ result, onReset }: { result: OrchestratorResult; onReset: () => void }) {
  const [view, setView] = useState<'video' | 'image'>('video');
  const [videoUrl, setVideoUrl] = useState('');
  const [videoStatus, setVideoStatus] = useState<'idle' | 'generating' | 'ready' | 'error'>('idle');
  const [videoError, setVideoError] = useState('');
  const [videoProgress, setVideoProgress] = useState('');

  const handleGenerateVideo = async () => {
    if (!isVideoConfigured) {
      setVideoError('Video API key not configured');
      return;
    }
    setVideoStatus('generating');
    setVideoError('');
    setVideoProgress('Starting...');
    
    try {
      const isPortrait = result.brief.format === 'UGC' || result.brief.format === 'Reel' || result.brief.format === 'Story';
      const videoPrompt = `Professional advertising video for ${result.brief.product}. ${result.brief.visualDirection}. ${result.brief.tone} mood. Cinematic, high quality, professional production. ${result.brief.scriptOutline.join('. ')}.`;
      
      const res = await generateVideo({
        prompt: videoPrompt,
        aspectRatio: isPortrait ? '9:16' : '16:9',
        duration: 5,
        onProgress: (status, attempt) => {
          setVideoProgress(`${status}... (${attempt * 3}s)`);
        },
      });
      
      if (res.status === 'succeeded' && res.videoUrl) {
        setVideoUrl(res.videoUrl);
        setVideoStatus('ready');
      } else {
        setVideoStatus('error');
        setVideoError(res.error || 'Video generation failed');
      }
    } catch (err) {
      setVideoStatus('error');
      setVideoError(err instanceof Error ? err.message : 'Unknown error');
    }
  };

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 20, filter: 'blur(15px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: 0.6 }}>
        <div className="text-center mb-6">
          <span className="text-xs uppercase tracking-wider font-semibold" style={{ color: 'var(--accent-light)' }}>Your ad is ready</span>
          <h3 className="mt-2 font-display text-2xl font-bold" style={{ color: 'var(--text)' }}>
            {result.brief.product}
          </h3>
        </div>

        {/* Toggle: Video Ad / Static Image */}
        <div className="flex gap-2 mb-4 justify-center">
          <button
            onClick={() => setView('video')}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-all"
            style={view === 'video' ?
              { background: 'var(--gradient-accent)', color: '#fff' }
              : { background: 'transparent', color: 'var(--text-muted)', border: '1px solid var(--border)' }
            }
          >
            ▶ Video Ad
          </button>
          <button
            onClick={() => setView('image')}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-all"
            style={view === 'image' ?
              { background: 'var(--gradient-accent)', color: '#fff' }
              : { background: 'transparent', color: 'var(--text-muted)', border: '1px solid var(--border)' }
            }
          >
            📸 Static Image
          </button>
        </div>

        {/* Video Ad Player */}
        {view === 'video' && result.videoKeyframes.length > 0 && (
          <>
            <VideoAd 
              keyframes={result.videoKeyframes} 
              brief={result.brief}
              videoUrl={videoUrl}
              videoStatus={videoStatus}
            />
            {videoStatus === 'idle' && isVideoConfigured && (
              <div className="mt-4 text-center">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleGenerateVideo}
                  className="px-6 py-3 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2"
                  style={{ background: 'var(--gradient-accent)' }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M23 7l-7 5 7 5V7z M1 5h15v14H1z" />
                  </svg>
                  Generate Real AI Video
                </motion.button>
                <p className="mt-2 text-xs" style={{ color: 'var(--text-dim)' }}>
                  Kling v1.6 · 720p · 30fps · ~60 seconds
                </p>
              </div>
            )}
            {videoStatus === 'generating' && (
              <div className="mt-4 text-center">
                <div className="text-sm font-medium" style={{ color: 'var(--accent-light)' }}>
                  {videoProgress || 'Generating...'}
                </div>
                <p className="mt-1 text-xs" style={{ color: 'var(--text-dim)' }}>
                  Don't close this page — AI video generation in progress
                </p>
              </div>
            )}
            {videoStatus === 'error' && (
              <div className="mt-4 text-center">
                <div className="text-sm text-red-400">{videoError}</div>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleGenerateVideo}
                  className="mt-2 px-4 py-2 rounded-lg text-sm font-medium glass"
                  style={{ color: 'var(--text)' }}
                >
                  Try Again
                </motion.button>
              </div>
            )}
            {videoStatus === 'ready' && videoUrl && (
              <div className="mt-4 text-center">
                <motion.a
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  href={videoUrl}
                  download="ai-studio-video.mp4"
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2"
                  style={{ background: 'var(--gradient-accent)' }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" />
                  </svg>
                  Download Video
                </motion.a>
              </div>
            )}
          </>
        )}

        {/* Static Image View */}
        {view === 'image' && (
          <div className="relative rounded-2xl overflow-hidden glass-bright border-glow mx-auto" style={{ aspectRatio: '9/16', maxHeight: '70vh', maxWidth: '400px' }}>
            <img
              src={result.imageUrl}
              className="w-full h-full object-cover"
              alt="Generated ad"
              onError={(e) => { (e.target as HTMLImageElement).style.opacity = '0.5'; }}
            />
            <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent">
              <div className="text-sm font-semibold text-white mb-1">{result.brief.hook}</div>
              <div className="text-xs text-white/60">{result.brief.product} · {result.brief.platform} · {result.brief.format}</div>
            </div>
          </div>
        )}

        {/* Brief details */}
        <div className="mt-6 glass-bright rounded-2xl p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs uppercase tracking-wider mb-1" style={{ color: 'var(--text-dim)' }}>Hook</div>
              <div className="text-sm font-medium" style={{ color: 'var(--text)' }}>{result.brief.hook}</div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider mb-1" style={{ color: 'var(--text-dim)' }}>CTA</div>
              <div className="text-sm font-medium" style={{ color: 'var(--text)' }}>{result.brief.cta}</div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider mb-1" style={{ color: 'var(--text-dim)' }}>Format</div>
              <div className="text-sm font-medium" style={{ color: 'var(--text)' }}>{result.brief.format} · {result.brief.duration}</div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider mb-1" style={{ color: 'var(--text-dim)' }}>Platform</div>
              <div className="text-sm font-medium" style={{ color: 'var(--text)' }}>{result.brief.platform}</div>
            </div>
          </div>
          <div>
            <div className="text-xs uppercase tracking-wider mb-1" style={{ color: 'var(--text-dim)' }}>Visual Direction</div>
            <div className="text-sm" style={{ color: 'var(--text-muted)' }}>{result.brief.visualDirection}</div>
          </div>
          {result.brief.scriptOutline.length > 0 && (
            <div>
              <div className="text-xs uppercase tracking-wider mb-2" style={{ color: 'var(--text-dim)' }}>Storyboard</div>
              <div className="space-y-1">
                {result.brief.scriptOutline.map((scene, i) => (
                  <div key={i} className="flex items-center gap-3 text-sm" style={{ color: 'var(--text-muted)' }}>
                    <span className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold shrink-0" style={{ background: 'var(--accent)', color: '#fff' }}>{i + 1}</span>
                    {scene}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-wrap gap-3 justify-center">
          <motion.a
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            href={result.imageUrl}
            download="ai-studio-ad.jpg"
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
            style={{ background: 'var(--gradient-accent)' }}
          >
            Download Image
          </motion.a>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigator.clipboard?.writeText(result.imageUrl)}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold glass"
            style={{ color: 'var(--text)' }}
          >
            Share Link
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={onReset}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold glass"
            style={{ color: 'var(--text)' }}
          >
            Create New Ad
          </motion.button>
        </div>

        {result.usedAI && (
          <p className="mt-4 text-center text-xs" style={{ color: 'var(--text-dim)' }}>
            ✦ Generated with FLUX AI · {result.brief.format} format · {result.brief.duration}
          </p>
        )}
      </motion.div>
    </div>
  );
}
