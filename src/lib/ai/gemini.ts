import type { CreativeBrief } from './types'

// Gemini API client — reads key from Vite env variable
// NOTE: In production, API calls should go through a backend proxy to keep the key server-side
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || ''
const MODEL = 'gemini-1.5-flash'
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`

export const isConfigured = API_KEY.length > 10

const SYSTEM_PROMPT = `You are the Creative Director of an AI advertising studio called AI STUDIO.
Given a user's plain-language request, create a complete creative brief as JSON.

Respond ONLY with valid JSON in this exact shape:
{
  "product": "short product name",
  "platform": "Instagram | TikTok | YouTube | Facebook | LinkedIn | Google",
  "format": "UGC | Reel | Story | Static | Cinematic | Carousel | Pre-roll | Banner",
  "duration": "15s | 30s | 60s | — (for static)",
  "tone": "one or two words describing the emotional tone",
  "hook": "a compelling opening line for the ad, max 15 words",
  "cta": "a strong call-to-action, max 5 words",
  "audience": "target audience description, max 10 words",
  "visualDirection": "visual style description, max 15 words",
  "scriptOutline": ["3-5 short scene descriptions"]
}

Be creative but concise. Infer platform and format from context. If unsure, default to Instagram UGC.`

export async function generateBrief(prompt: string): Promise<CreativeBrief> {
  if (!isConfigured) {
    throw new Error('Gemini API key not configured. Set VITE_GEMINI_API_KEY in .env.local')
  }

  const response = await fetch(`${ENDPOINT}?key=${API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: `${SYSTEM_PROMPT}\n\nUser request: ${prompt}` }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.8,
        maxOutputTokens: 1024,
      },
    }),
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(errorData?.error?.message || `Gemini API error: ${response.status}`)
  }

  const data = await response.json()
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text

  if (!text) {
    throw new Error('Gemini returned empty response')
  }

  return JSON.parse(text) as CreativeBrief
}
