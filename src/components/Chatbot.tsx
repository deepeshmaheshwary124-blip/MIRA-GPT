import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Message {
  role: 'user' | 'bot';
  text: string;
}

const quickPrompts = [
  'Make my hook stronger',
  'More Gen-Z tone',
  'Shorter ad (15s)',
  'Add emotional angle',
];

const botResponses: Record<string, string> = {
  hook: "Here are 3 stronger hooks for your ad:\n\n1. 'Stop scrolling if you've ever...' (curiosity gap)\n2. 'I was today years old when...' (relatable)\n3. 'This changed how I ___ forever' (transformation)\n\nWant me to rewrite the script with any of these?",
  tone: "Got it — switching to a Gen-Z tone. I'll use shorter sentences, trending phrases, and a conversational delivery. The CTA will be more direct too.\n\nWant to preview the updated script?",
  shorter: "Condensed to 15 seconds. Here's the new structure:\n\n• Hook (2s) — grab attention\n• Problem (3s) — relatable pain\n• Solution (5s) — product demo\n• CTA (5s) — direct ask\n\nMuch tighter. Want me to generate it?",
  emotional: "Adding emotional resonance. I'll weave in a personal story angle — showing how the product impacted someone's daily life.\n\nThe music will shift to something warmer, and the pacing will slow for key moments.\n\nReady to generate?",
  default: "I can help you refine your ad creative. Try asking me to:\n\n• Make the hook stronger\n• Change the tone (Gen-Z, premium, funny)\n• Adjust the length\n• Add emotional depth\n• Improve the CTA\n\nWhat would you like to do?",
};

function getResponse(text: string): string {
  const t = text.toLowerCase();
  if (t.includes('hook')) return botResponses.hook;
  if (t.includes('gen') || t.includes('tone') || t.includes('young')) return botResponses.tone;
  if (t.includes('short') || t.includes('15') || t.includes('quick')) return botResponses.shorter;
  if (t.includes('emotion') || t.includes('feel') || t.includes('story')) return botResponses.emotional;
  return botResponses.default;
}

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { role: 'bot', text: "Hey — I'm Studio AI. I help you refine your ad creatives in real-time. What are you working on?" },
  ]);
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, typing]);

  const send = (text: string) => {
    if (!text.trim()) return;
    setMessages(prev => [...prev, { role: 'user', text }]);
    setInput('');
    setTyping(true);
    setTimeout(() => {
      setMessages(prev => [...prev, { role: 'bot', text: getResponse(text) }]);
      setTyping(false);
    }, 1200);
  };

  return (
    <>
      {/* Floating button */}
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 1, duration: 0.5, type: 'spring' }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full flex items-center justify-center shadow-2xl"
        style={{ background: 'var(--gradient-accent)', boxShadow: '0 8px 32px rgba(59,130,246,0.4)' }}
      >
        <AnimatePresence mode="wait">
          {open ? (
            <motion.svg key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <path d="M18 6L6 18M6 6l12 12" />
            </motion.svg>
          ) : (
            <motion.svg key="open" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
              <path d="M12 2C6.48 2 2 6.48 2 12c0 1.54.36 2.99.97 4.29L2 22l5.71-.97C9.01 21.64 10.46 22 12 22c5.52 0 10-4.48 10-10S17.52 2 12 2z" />
              <circle cx="9" cy="12" r="1" fill="white" />
              <circle cx="15" cy="12" r="1" fill="white" />
            </motion.svg>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Chat panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 20, scale: 0.95, filter: 'blur(10px)' }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-24 right-6 z-50 w-[calc(100vw-3rem)] sm:w-96 h-[500px] max-h-[70vh] rounded-2xl flex flex-col overflow-hidden glass-bright"
            style={{ boxShadow: '0 20px 60px rgba(0,0,0,0.5)', border: '1px solid var(--border-bright)' }}
          >
            {/* Header */}
            <div className="px-4 py-3 flex items-center gap-3 border-b" style={{ borderColor: 'var(--border)' }}>
              <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'var(--gradient-accent)' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                </svg>
              </div>
              <div>
                <div className="text-sm font-semibold" style={{ color: 'var(--text)' }}>Studio AI</div>
                <div className="text-xs flex items-center gap-1.5" style={{ color: 'var(--text-muted)' }}>
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400" /> Online
                </div>
              </div>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 space-y-3">
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10, filter: 'blur(5px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ duration: 0.3 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className="max-w-[80%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap"
                    style={
                      msg.role === 'user'
                        ? { background: 'var(--gradient-accent)', color: 'white', borderBottomRightRadius: '4px' }
                        : { background: 'var(--bg-elevated)', color: 'var(--text)', borderBottomLeftRadius: '4px' }
                    }
                  >
                    {msg.text}
                  </div>
                </motion.div>
              ))}
              {typing && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                  <div className="px-4 py-3 rounded-2xl glass" style={{ borderBottomLeftRadius: '4px' }}>
                    <div className="flex gap-1">
                      {[0, 1, 2].map(i => (
                        <motion.div
                          key={i}
                          animate={{ y: [0, -6, 0] }}
                          transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ background: 'var(--accent-light)' }}
                        />
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Quick prompts */}
            {messages.length <= 1 && (
              <div className="px-4 pb-2 flex flex-wrap gap-2">
                {quickPrompts.map(p => (
                  <button
                    key={p}
                    onClick={() => send(p)}
                    className="px-3 py-1.5 text-xs rounded-lg glass transition-all hover:scale-105"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <div className="p-3 border-t" style={{ borderColor: 'var(--border)' }}>
              <div className="flex items-center gap-2">
                <input
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && send(input)}
                  placeholder="Ask Studio AI..."
                  className="flex-1 px-3.5 py-2.5 text-sm rounded-xl outline-none glass"
                  style={{ color: 'var(--text)', border: '1px solid var(--border)' }}
                />
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => send(input)}
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: 'var(--gradient-accent)' }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                    <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
                  </svg>
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
