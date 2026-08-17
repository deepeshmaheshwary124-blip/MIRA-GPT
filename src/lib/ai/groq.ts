import type { CreativeBrief } from './types'

// Groq API client — uses VITE_GROQ_API_KEY from .env.local
// NOTE: In production, proxy through a backend to keep the key server-side
const API_KEY = import.meta.env.VITE_GROQ_API_KEY || ''
const MODEL = 'groq/compound'
const ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions'

export const isConfigured = API_KEY.startsWith('gsk_')

const SYSTEM_PROMPT = `You are the Creative Director of an AI advertising studio called AI STUDIO.
Given a user's plain-language request, create a complete creative brief.

Respond with ONLY valid JSON (no markdown, no code blocks, no explanation) in this exact shape:
{
  "product": "short product name",
  "platform": "Instagram | TikTok | YouTube | Facebook | LinkedIn | Google",
  "format": "UGC | Reel | Story | Static | Cinematic | Carousel | Pre-roll | Banner",
  "duration": "15s | 30s | 60s | N/A",
  "tone": "one or two words describing the emotional tone",
  "hook": "a compelling opening line for the ad, max 15 words",
  "cta": "a strong call-to-action, max 5 words",
  "audience": "target audience description, max 10 words",
  "visualDirection": "visual style for image generation, be specific about lighting mood and composition, max 20 words",
  "scriptOutline": ["3-5 short scene descriptions"]
}
Infer platform and format from context. Be creative but concise.`

function extractJSON(text: string): any {
  // Try code block first
  const codeMatch = text.match(/```(?:json)?\s*\n?([\s\S]*?)\n?```/)
  if (codeMatch) {
    try { return JSON.parse(codeMatch[1]) } catch {}
  }
  // Try raw JSON
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start !== -1 && end > start) {
    try { return JSON.parse(text.substring(start, end + 1)) } catch {}
  }
  throw new Error('No valid JSON found in Groq response')
}

export async function generateBrief(prompt: string): Promise<CreativeBrief> {
  if (!isConfigured) {
    throw new Error('Groq API key not configured. Set VITE_GROQ_API_KEY in .env.local')
  }

  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: `User request: ${prompt}` },
      ],
      max_tokens: 600,
      temperature: 0.8,
    }),
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(errorData?.error?.message || `Groq API error: ${response.status}`)
  }

  const data = await response.json()
  const text = data?.choices?.[0]?.message?.content

  if (!text) {
    throw new Error('Groq returned empty response')
  }

  return extractJSON(text) as CreativeBrief
}
