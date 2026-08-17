// Video composition engine — creates ad videos from AI-generated images + audio
import { createAmbientMusic } from '../audio/music'
// Uses Canvas 2D for visuals + MediaRecorder for video export

interface VideoComposerOptions {
  imageUrl: string
  hook: string
  cta: string
  product: string
  tone: string
  format: string
  duration: number // seconds
  narrationText?: string
}

interface VideoComposerResult {
  videoBlob: Blob
  videoUrl: string
}

const FORMAT_DIMENSIONS: Record<string, { width: number; height: number }> = {
  UGC: { width: 1080, height: 1920 },
  Reel: { width: 1080, height: 1920 },
  Story: { width: 1080, height: 1920 },
  Static: { width: 1080, height: 1080 },
  Carousel: { width: 1080, height: 1080 },
  'Pre-roll': { width: 1920, height: 1080 },
  Banner: { width: 1920, height: 1080 },
  Cinematic: { width: 1920, height: 1080 },
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Failed to load image'))
    img.src = url
  })
}

function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  alpha: number,
  fontSize: number,
  maxWidth: number
) {
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.font = `300 ${fontSize}px Inter, system-ui, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#F0EDE5'

  // Shadow for readability
  ctx.shadowColor = 'rgba(0,0,0,0.8)'
  ctx.shadowBlur = 20
  ctx.shadowOffsetY = 2

  // Word wrap
  const words = text.split(' ')
  const lines: string[] = []
  let currentLine = ''

  for (const word of words) {
    const testLine = currentLine ? currentLine + ' ' + word : word
    if (ctx.measureText(testLine).width > maxWidth) {
      if (currentLine) lines.push(currentLine)
      currentLine = word
    } else {
      currentLine = testLine
    }
  }
  if (currentLine) lines.push(currentLine)

  const lineHeight = fontSize * 1.3
  const startY = y - ((lines.length - 1) * lineHeight) / 2

  lines.forEach((line, i) => {
    ctx.fillText(line, x, startY + i * lineHeight)
  })

  ctx.restore()
}

function drawGradient(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const gradient = ctx.createLinearGradient(0, 0, 0, height)
  gradient.addColorStop(0, 'rgba(8, 8, 10, 0)')
  gradient.addColorStop(0.6, 'rgba(8, 8, 10, 0.3)')
  gradient.addColorStop(1, 'rgba(8, 8, 10, 0.85)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, width, height)
}

/**
 * Composes a video ad from an AI-generated image + text overlays + music
 * Records in real-time using Canvas + MediaRecorder
 */
export async function composeVideoAd(
  options: VideoComposerOptions,
  onProgress?: (progress: number) => void,
  onFrame?: (canvas: HTMLCanvasElement) => void
): Promise<VideoComposerResult> {
  const { imageUrl, hook, cta, product, tone, format, duration } = options

  // Determine canvas dimensions from format
  const dims = FORMAT_DIMENSIONS[format] || FORMAT_DIMENSIONS.UGC

  // Load image
  const img = await loadImage(imageUrl)

  // Create canvas
  const canvas = document.createElement('canvas')
  canvas.width = dims.width
  canvas.height = dims.height
  const ctx = canvas.getContext('2d')!

  // Set up audio (background music)
  let audioStream: MediaStream | null = null
  let stopMusic: (() => void) | null = null
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    const music = createAmbientMusic(audioContext, tone)
    audioStream = music.stream
    stopMusic = music.stop
  } catch (e) {
    console.warn('Audio context failed:', e)
  }

  // Combine video + audio streams
  const videoStream = canvas.captureStream(30)
  const tracks = [...videoStream.getVideoTracks()]
  if (audioStream) {
    tracks.push(...audioStream.getAudioTracks())
  }
  const combinedStream = new MediaStream(tracks)

  // Set up recorder
  const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
    ? 'video/webm;codecs=vp9,opus'
    : 'video/webm;codecs=vp8,opus'
  const recorder = new MediaRecorder(combinedStream, {
    mimeType,
    videoBitsPerSecond: 5_000_000,
  })

  const chunks: Blob[] = []
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data)
  }

  // Start recording
  recorder.start(100)

  // Animate frames
  const startTime = performance.now()
  const durationMs = duration * 1000

  return new Promise<VideoComposerResult>((resolve, reject) => {
    recorder.onstop = () => {
      stopMusic?.()
      const blob = new Blob(chunks, { type: 'video/webm' })
      const url = URL.createObjectURL(blob)
      resolve({ videoBlob: blob, videoUrl: url })
    }

    recorder.onerror = () => reject(new Error('Recording failed'))

    const animate = () => {
      const elapsed = performance.now() - startTime
      const progress = Math.min(1, elapsed / durationMs)

      if (progress >= 1) {
        recorder.stop()
        return
      }

      // Clear canvas
      ctx.fillStyle = '#08080A'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Ken Burns effect: slow zoom from center
      const scale = 1.05 + progress * 0.15
      const aspectRatio = canvas.width / canvas.height
      const imgAspect = img.naturalWidth / img.naturalHeight

      let srcW, srcH, srcX, srcY
      if (imgAspect > aspectRatio) {
        // Image is wider than canvas
        srcH = img.naturalHeight
        srcW = srcH * aspectRatio
      } else {
        // Image is taller than canvas
        srcW = img.naturalWidth
        srcH = srcW / aspectRatio
      }
      srcW = srcW / scale
      srcH = srcH / scale
      srcX = (img.naturalWidth - srcW) / 2 + progress * 20 // slight pan
      srcY = (img.naturalHeight - srcH) / 2

      // Draw image (cover fit)
      ctx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, canvas.width, canvas.height)

      // Gradient overlay for text readability
      drawGradient(ctx, canvas.width, canvas.height)

      // Text overlays with timing
      const hookDuration = duration * 0.35
      const productStart = duration * 0.3
      const productDuration = duration * 0.4
      const ctaStart = duration * 0.65

      const elapsedSec = elapsed / 1000

      // Hook (first 35% of video)
      if (elapsedSec < hookDuration + 0.5) {
        let alpha = 1
        if (elapsedSec < 0.5) alpha = elapsedSec / 0.5
        else if (elapsedSec > hookDuration) alpha = Math.max(0, 1 - (elapsedSec - hookDuration) / 0.5)
        drawText(ctx, hook, canvas.width / 2, canvas.height * 0.72, alpha, 56, canvas.width * 0.85)
      }

      // Product name (middle section)
      if (elapsedSec >= productStart && elapsedSec < productStart + productDuration + 0.5) {
        let alpha = 1
        if (elapsedSec < productStart + 0.5) alpha = (elapsedSec - productStart) / 0.5
        else if (elapsedSec > productStart + productDuration)
          alpha = Math.max(0, 1 - (elapsedSec - productStart - productDuration) / 0.5)
        drawText(ctx, product.toUpperCase(), canvas.width / 2, canvas.height * 0.68, alpha * 0.8, 36, canvas.width * 0.8)
      }

      // CTA (last 35% of video)
      if (elapsedSec >= ctaStart) {
        let alpha = 1
        if (elapsedSec < ctaStart + 0.5) alpha = (elapsedSec - ctaStart) / 0.5
        drawText(ctx, cta, canvas.width / 2, canvas.height * 0.78, alpha, 48, canvas.width * 0.8)

        // CTA underline
        if (alpha > 0.5) {
          ctx.save()
          ctx.globalAlpha = alpha
          ctx.strokeStyle = '#C26B4E'
          ctx.lineWidth = 2
          const textWidth = ctx.measureText(cta).width
          ctx.beginPath()
          ctx.moveTo(canvas.width / 2 - textWidth / 2, canvas.height * 0.78 + 30)
          ctx.lineTo(canvas.width / 2 + textWidth / 2, canvas.height * 0.78 + 30)
          ctx.stroke()
          ctx.restore()
        }
      }

      // Progress bar at bottom
      ctx.save()
      ctx.fillStyle = 'rgba(194, 107, 78, 0.6)'
      ctx.fillRect(0, canvas.height - 4, canvas.width * progress, 4)
      ctx.restore()

      // Callbacks
      onProgress?.(progress)
      onFrame?.(canvas)

      requestAnimationFrame(animate)
    }

    animate()
  })
}
