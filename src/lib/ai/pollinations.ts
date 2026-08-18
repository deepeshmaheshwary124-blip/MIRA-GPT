// Pollinations.ai image generation client — FLUX model, no API key needed
// Generates photorealistic AI images via URL with the FLUX model

export const isConfigured = true // Pollinations is always available

interface ImageOptions {
  width?: number
  height?: number
  nologo?: boolean
  seed?: number
  model?: string
  enhance?: boolean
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
 * Generates a high-quality AI image URL using Pollinations.ai with FLUX model
 * FLUX produces photorealistic results that look like professional photography
 */
export function generateImageUrl(prompt: string, format: string = 'UGC', options: ImageOptions = {}): string {
  const dims = ASPECT_RATIOS[format] || { width: 1080, height: 1350 }
  const width = options.width || dims.width
  const height = options.height || dims.height
  const seed = options.seed || Math.floor(Math.random() * 1000000)
  const nologo = options.nologo !== false
  const model = options.model || 'flux'
  const enhance = options.enhance !== false
  const encoded = encodeURIComponent(prompt)

  return `https://image.pollinations.ai/prompt/${encoded}?model=${model}&width=${width}&height=${height}&nologo=${nologo}&seed=${seed}&enhance=${enhance}`
}

/**
 * Generates multiple image URLs for a video ad sequence (keyframes)
 * Each keyframe represents a "scene" in the ad
 */
export function generateVideoKeyframes(
  basePrompt: string,
  format: string = 'UGC',
  count: number = 3
): string[] {
  const seeds: number[] = []
  for (let i = 0; i < count; i++) {
    seeds.push(Math.floor(Math.random() * 1000000) + i * 1000)
  }
  return seeds.map((seed, i) => {
    const scenePrompts = [
      `${basePrompt}, wide establishing shot, cinematic`,
      `${basePrompt}, medium shot, closer detail, cinematic`,
      `${basePrompt}, close-up detail shot, cinematic`,
    ]
    return generateImageUrl(scenePrompts[i] || scenePrompts[0], format, { seed, model: 'flux', enhance: true })
  })
}

/**
 * Builds a detailed image prompt from a creative brief
 * Uses professional photography language for photorealistic results
 */
export function generateAdImage(brief: {
  product: string
  visualDirection: string
  tone: string
  format: string
  platform: string
}): string {
  const styleMap: Record<string, string> = {
    'UGC': 'shot on iPhone 15 Pro, authentic UGC content, natural lighting, shallow depth of field, smartphone photography, real person holding product, lifestyle, relatable',
    'Reel': 'vertical cinematic composition, vibrant colors, social media reel aesthetic, dynamic angle, professional mobile cinematography',
    'Story': 'vertical composition, minimal clean aesthetic, Instagram story format, bright natural light, modern',
    'Cinematic': 'cinematic lighting, shot on ARRI Alexa, anamorphic lens, professional color grading, dramatic atmosphere, high-end commercial production, film still',
    'Static': 'professional product photography, studio lighting, softbox, seamless background, editorial quality, Hasselblad, 100mm macro lens, sharp detail',
    'Carousel': 'professional product photography, bright even lighting, clean white background, e-commerce quality, overhead angle',
    'Pre-roll': 'wide cinematic framing, professional video production, 35mm film look, shallow depth of field, color graded',
    'Banner': 'wide format advertising composition, clean design, professional lighting, commercial photography',
  }

  const toneMap: Record<string, string> = {
    'Premium / Luxury': 'luxury aesthetic, elegant, sophisticated, gold accents, marble surfaces, soft golden hour light',
    'Playful / Energetic': 'vibrant colors, energetic, bright, dynamic, fun, colorful, youthful',
    'Minimal / Clean': 'minimalist, clean composition, negative space, soft diffused light, Scandinavian design',
    'Bold / Dramatic': 'dramatic lighting, high contrast, bold colors, striking composition, moody atmosphere',
    'Warm / Authentic': 'warm tones, natural light, cozy, authentic, inviting, soft shadows',
    'Technical / Professional': 'clean studio environment, technical, precise, professional, well-lit, organized',
  }

  const style = styleMap[brief.format] || styleMap['Static']
  const tone = toneMap[brief.tone] || ''
  const prompt = `Professional advertising creative for ${brief.product}. ${brief.visualDirection}. ${tone}. ${style}. Ultra high quality, 4K, sharp focus, no text, no watermark, no logo, photorealistic.`

  return generateImageUrl(prompt, brief.format, { model: 'flux', enhance: true })
}

/**
 * Builds a video ad keyframe sequence from a creative brief
 */
export function generateVideoAd(brief: {
  product: string
  visualDirection: string
  tone: string
  format: string
  platform: string
}): { keyframes: string[]; posterImage: string } {
  const styleMap: Record<string, string> = {
    'UGC': 'shot on iPhone 15 Pro, authentic UGC content, natural lighting, lifestyle, real person',
    'Reel': 'vertical cinematic, vibrant, social media aesthetic, dynamic cinematography',
    'Cinematic': 'cinematic lighting, shot on ARRI Alexa, anamorphic lens, professional color grading, film still',
    'Static': 'professional product photography, studio lighting, editorial quality',
    'Pre-roll': 'wide cinematic framing, professional video production, 35mm film look',
  }

  const toneMap: Record<string, string> = {
    'Premium / Luxury': 'luxury aesthetic, elegant, golden hour light, marble surfaces',
    'Playful / Energetic': 'vibrant colors, energetic, bright, dynamic',
    'Minimal / Clean': 'minimalist, clean composition, soft diffused light',
    'Bold / Dramatic': 'dramatic lighting, high contrast, bold, moody',
    'Warm / Authentic': 'warm tones, natural light, authentic, cozy',
    'Technical / Professional': 'clean studio, technical, precise, well-lit',
  }

  const style = styleMap[brief.format] || styleMap['UGC']
  const tone = toneMap[brief.tone] || ''
  const basePrompt = `Professional advertising for ${brief.product}. ${brief.visualDirection}. ${tone}. ${style}. Ultra high quality, 4K, photorealistic, no text, no watermark.`

  const keyframes = generateVideoKeyframes(basePrompt, brief.format, 3)
  const posterImage = keyframes[0]

  return { keyframes, posterImage }
}
