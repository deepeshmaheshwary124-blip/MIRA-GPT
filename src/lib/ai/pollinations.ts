// Pollinations.ai image generation client — no API key needed
// Generates AI images via URL: https://image.pollinations.ai/prompt/{prompt}

export const isConfigured = true // Pollinations is always available

interface ImageOptions {
  width?: number
  height?: number
  nologo?: boolean
  seed?: number
}

const ASPECT_RATIOS: Record<string, { width: number; height: number }> = {
  // Vertical formats
  'UGC': { width: 1080, height: 1920 },
  'Reel': { width: 1080, height: 1920 },
  'Story': { width: 1080, height: 1920 },
  // Square
  'Static': { width: 1080, height: 1080 },
  'Carousel': { width: 1080, height: 1080 },
  // Horizontal
  'Pre-roll': { width: 1920, height: 1080 },
  'Banner': { width: 1920, height: 1080 },
  'Cinematic': { width: 1920, height: 1080 },
}

/**
 * Generates an AI image URL using Pollinations.ai
 * The image is generated on-the-fly when the URL is loaded
 */
export function generateImageUrl(prompt: string, format: string = 'UGC', options: ImageOptions = {}): string {
  const dims = ASPECT_RATIOS[format] || { width: 1080, height: 1350 }
  const width = options.width || dims.width
  const height = options.height || dims.height
  const seed = options.seed || Math.floor(Math.random() * 1000000)
  const nologo = options.nologo !== false
  const encoded = encodeURIComponent(prompt)

  return `https://image.pollinations.ai/prompt/${encoded}?width=${width}&height=${height}&nologo=${nologo}&seed=${seed}`
}

/**
 * Builds a detailed image prompt from a creative brief
 */
export function generateAdImage(brief: {
  product: string
  visualDirection: string
  tone: string
  format: string
  platform: string
}): string {
  const styleMap: Record<string, string> = {
    'UGC': 'shot on iPhone, authentic, relatable, natural lighting, smartphone photography',
    'Reel': 'vertical cinematic, vibrant, social media aesthetic',
    'Story': 'vertical, minimal, clean, social media story format',
    'Cinematic': 'cinematic lighting, professional, dramatic, high-end commercial photography',
    'Static': 'clean product photography, studio lighting, editorial',
    'Carousel': 'clean product photography, bright, minimal',
    'Pre-roll': 'wide cinematic, professional video production aesthetic',
    'Banner': 'wide format, clean composition, advertising design',
  }

  const style = styleMap[brief.format] || styleMap['Static']
  const prompt = `Professional advertising creative for ${brief.product}. ${brief.visualDirection}. ${brief.tone} mood. ${style}. High quality, no text overlay, no watermark.`

  return generateImageUrl(prompt, brief.format)
}
