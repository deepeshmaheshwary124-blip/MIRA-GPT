import type { CreativeBrief } from './types'
import { isConfigured as groqConfigured, generateBrief as groqGenerate } from './groq'
import { generateAdImage, generateVideoAd } from './pollinations'

export { groqConfigured }

// Fallback keyword matching — used when Groq is not configured
const FALLBACK_BRIEFS: Record<string, CreativeBrief> = {
  coffee: {
    product: 'Coffee',
    platform: 'Instagram',
    format: 'UGC',
    duration: '15s',
    tone: 'Warm, inviting',
    hook: 'What if your morning ritual could feel like this?',
    cta: 'Brew yours today',
    audience: 'Coffee lovers, 22-35',
    visualDirection: 'Cozy kitchen, warm morning light, steam rising from latte cup',
    scriptOutline: ['Close-up of latte art', 'Steam rising in morning light', 'Person takes first sip, smiles'],
  },
  skincare: {
    product: 'Skincare Serum',
    platform: 'TikTok',
    format: 'UGC',
    duration: '20s',
    tone: 'Clean, aspirational',
    hook: 'Your skin is telling a story. Let\u2019s rewrite it.',
    cta: 'Start your ritual',
    audience: 'Skincare enthusiasts, 18-30',
    visualDirection: 'Minimal bathroom, soft daylight, serum droplets on skin',
    scriptOutline: ['Apply serum droplets', 'Massage into skin', 'Glow reveal in natural light'],
  },
  sneaker: {
    product: 'Sneakers',
    platform: 'YouTube',
    format: 'Cinematic',
    duration: '30s',
    tone: 'Bold, energetic',
    hook: 'Every step is a statement.',
    cta: 'Drop available now',
    audience: 'Streetwear fans, 16-28',
    visualDirection: 'Urban environment, dynamic camera, sneaker on asphalt',
    scriptOutline: ['Sneaker reveal from shadow', 'Walking shot on asphalt', 'Jump cut to product on pedestal'],
  },
  perfume: {
    product: 'Perfume',
    platform: 'Instagram',
    format: 'Cinematic',
    duration: '15s',
    tone: 'Sensual, mysterious',
    hook: 'A scent that doesn\u2019t just linger. It haunts.',
    cta: 'Discover the essence',
    audience: 'Luxury fragrance buyers, 25-45',
    visualDirection: 'Dark studio, dramatic side lighting, perfume bottle with mist',
    scriptOutline: ['Bottle emerges from shadow', 'Light catches glass facet', 'Mist of fragrance in backlight'],
  },
}

function fallbackParse(prompt: string): CreativeBrief {
  const lower = prompt.toLowerCase()
  if (lower.includes('coffee') || lower.includes('latte') || lower.includes('cafe')) return FALLBACK_BRIEFS.coffee
  if (lower.includes('skin') || lower.includes('beauty') || lower.includes('serum')) return FALLBACK_BRIEFS.skincare
  if (lower.includes('sneaker') || lower.includes('shoe') || lower.includes('fashion')) return FALLBACK_BRIEFS.sneaker
  if (lower.includes('perfume') || lower.includes('fragrance') || lower.includes('luxury')) return FALLBACK_BRIEFS.perfume
  return FALLBACK_BRIEFS.coffee
}

export interface OrchestratorResult {
  brief: CreativeBrief
  imageUrl: string
  videoKeyframes: string[]
  usedAI: boolean
  error?: string
}

/**
 * Creative Director — takes a user prompt and produces a creative brief + image + video keyframes.
 * Uses Groq for text generation, Pollinations.ai FLUX model for image generation.
 * Falls back to keyword matching if Groq is unavailable.
 */
export async function createCreativeBrief(prompt: string): Promise<OrchestratorResult> {
  let brief: CreativeBrief
  let usedAI = false
  let error: string | undefined

  if (groqConfigured) {
    try {
      brief = await groqGenerate(prompt)
      usedAI = true
    } catch (err) {
      console.warn('Groq generation failed, using fallback:', err)
      brief = fallbackParse(prompt)
      error = err instanceof Error ? err.message : 'AI generation failed'
    }
  } else {
    brief = fallbackParse(prompt)
  }

  // Generate high-quality image using FLUX model
  const imageUrl = generateAdImage(brief)

  // Generate video keyframes (3 scenes for the animated video ad)
  const video = generateVideoAd(brief)

  return {
    brief,
    imageUrl,
    videoKeyframes: video.keyframes,
    usedAI,
    error,
  }
}
