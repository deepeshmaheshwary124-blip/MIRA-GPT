// Replicate API client for real AI video generation
// Uses Kling v1.6 for photorealistic text-to-video generation

const REPLICATE_API = 'https://api.replicate.com/v1'
const KLING_MODEL = 'kwaivgi/kling-v1.6-standard'
const KLING_VERSION = 'e6f571e8d6990da3c96abf8d3082894024d652822f0ca3cd244acece84a1cc3e'

const API_KEY = import.meta.env.VITE_VID_API_KEY || ''

export const isVideoConfigured = API_KEY.length > 5

export interface VideoPredictionResult {
  predictionId: string
  status: 'starting' | 'processing' | 'succeeded' | 'failed' | 'canceled'
  videoUrl?: string
  error?: string
}

/**
 * Creates a video generation prediction on Replicate (Kling AI)
 * Returns the prediction ID for polling
 */
export async function createVideoPrediction(params: {
  prompt: string
  aspectRatio?: string
  duration?: number
  negativePrompt?: string
  startImage?: string
}): Promise<{ predictionId: string; status: string }> {
  const response = await fetch(`${REPLICATE_API}/models/${KLING_MODEL}/versions/${KLING_VERSION}/predictions`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${API_KEY}`,
      'Content-Type': 'application/json',
      'Prefer': 'wait=0',
    },
    body: JSON.stringify({
      input: {
        prompt: params.prompt,
        aspect_ratio: params.aspectRatio || '16:9',
        duration: params.duration || 5,
        negative_prompt: params.negativePrompt || 'blurry, low quality, distorted, watermark, text overlay',
        cfg_scale: 0.5,
        ...(params.startImage ? { start_image: params.startImage } : {}),
      },
    }),
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Unknown error' }))
    throw new Error(error.detail || error.error || `Replicate API error: ${response.status}`)
  }

  const data = await response.json()
  return {
    predictionId: data.id,
    status: data.status,
  }
}

/**
 * Polls a Replicate prediction until it completes or fails
 * Returns the video URL when successful
 */
export async function pollVideoPrediction(predictionId: string, maxAttempts = 120): Promise<VideoPredictionResult> {
  for (let i = 0; i < maxAttempts; i++) {
    const response = await fetch(`${REPLICATE_API}/predictions/${predictionId}`, {
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
      },
    })

    if (!response.ok) {
      return { predictionId, status: 'failed', error: `API error: ${response.status}` }
    }

    const data = await response.json()

    if (data.status === 'succeeded') {
      const output = Array.isArray(data.output) ? data.output[0] : data.output
      return { predictionId, status: 'succeeded', videoUrl: output }
    }

    if (data.status === 'failed' || data.status === 'canceled') {
      return { predictionId, status: data.status, error: data.error || 'Generation failed' }
    }

    // Wait 3 seconds before next poll
    await new Promise(resolve => setTimeout(resolve, 3000))
  }

  return { predictionId, status: 'failed', error: 'Timeout — video generation took too long' }
}

/**
 * Full video generation flow: create prediction → poll → return video URL
 * Typically takes 30-90 seconds
 */
export async function generateVideo(params: {
  prompt: string
  aspectRatio?: string
  duration?: number
  onProgress?: (status: string, attempt: number) => void
}): Promise<VideoPredictionResult> {
  const { predictionId } = await createVideoPrediction(params)

  // Poll with progress callback
  for (let i = 0; i < 120; i++) {
    const response = await fetch(`${REPLICATE_API}/predictions/${predictionId}`, {
      headers: { 'Authorization': `Bearer ${API_KEY}` },
    })

    if (!response.ok) {
      return { predictionId, status: 'failed', error: `API error: ${response.status}` }
    }

    const data = await response.json()
    params.onProgress?.(data.status, i)

    if (data.status === 'succeeded') {
      const output = Array.isArray(data.output) ? data.output[0] : data.output
      return { predictionId, status: 'succeeded', videoUrl: output }
    }

    if (data.status === 'failed' || data.status === 'canceled') {
      return { predictionId, status: data.status, error: data.error || 'Generation failed' }
    }

    await new Promise(resolve => setTimeout(resolve, 3000))
  }

  return { predictionId, status: 'failed', error: 'Timeout' }
}
