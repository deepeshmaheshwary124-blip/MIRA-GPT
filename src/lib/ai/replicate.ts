// Replicate API client for real AI video generation
// Calls Base44 backend function as a proxy — API key stays server-side

const FUNCTION_URL = 'https://solene-6c37f7ba.base44.app/functions/generateVideo'

// Always available since the key is on the server
export const isVideoConfigured = true

export interface VideoPredictionResult {
  predictionId: string
  status: 'starting' | 'processing' | 'succeeded' | 'failed' | 'canceled'
  videoUrl?: string
  error?: string
}

/**
 * Creates a video generation prediction via the secure backend proxy
 */
export async function createVideoPrediction(params: {
  prompt: string
  aspectRatio?: string
  duration?: number
}): Promise<{ predictionId: string; status: string }> {
  const response = await fetch(FUNCTION_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'create',
      prompt: params.prompt,
      aspectRatio: params.aspectRatio || '16:9',
      duration: params.duration || 5,
    }),
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }))
    throw new Error(error.error || `Server error: ${response.status}`)
  }

  const data = await response.json()
  if (data.error) throw new Error(data.error)

  return {
    predictionId: data.predictionId,
    status: data.status,
  }
}

/**
 * Polls the backend proxy for prediction status
 */
export async function pollPrediction(predictionId: string): Promise<VideoPredictionResult> {
  const response = await fetch(FUNCTION_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'poll',
      predictionId,
    }),
  })

  if (!response.ok) {
    return { predictionId, status: 'failed', error: `Server error: ${response.status}` }
  }

  const data = await response.json()
  if (data.error && data.status !== 'succeeded') {
    return { predictionId, status: data.status || 'failed', error: data.error }
  }

  return {
    predictionId,
    status: data.status,
    videoUrl: data.videoUrl,
  }
}

/**
 * Full video generation flow: create prediction → poll until done
 * Calls the secure backend proxy — no API key in client code
 */
export async function generateVideo(params: {
  prompt: string
  aspectRatio?: string
  duration?: number
  onProgress?: (status: string, attempt: number) => void
}): Promise<VideoPredictionResult> {
  // Step 1: Create prediction
  const { predictionId } = await createVideoPrediction(params)

  // Step 2: Poll for result (every 3 seconds, up to 120 attempts = 6 minutes)
  for (let i = 0; i < 120; i++) {
    const result = await pollPrediction(predictionId)
    params.onProgress?.(result.status, i)

    if (result.status === 'succeeded' && result.videoUrl) {
      return result
    }

    if (result.status === 'failed' || result.status === 'canceled') {
      return result
    }

    // Wait 3 seconds before next poll
    await new Promise(resolve => setTimeout(resolve, 3000))
  }

  return { predictionId, status: 'failed', error: 'Timeout — video generation took too long' }
}
