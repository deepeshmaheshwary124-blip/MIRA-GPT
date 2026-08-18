// Video export utility — captures keyframe animation as downloadable video
// Uses Canvas + MediaRecorder API to render the animated ad and export as webm

interface ExportParams {
  keyframes: string[]
  brief: {
    product: string
    hook: string
    cta: string
    platform: string
    duration: string
    scriptOutline: string[]
    visualDirection: string
    audience: string
    format: string
    tone: string
  }
  aspectRatio: '16:9' | '9:16'
  onProgress?: (progress: number) => void
}

export async function exportVideoAd(params: ExportParams): Promise<Blob> {
  const { keyframes, brief, aspectRatio, onProgress } = params
  
  const width = aspectRatio === '9:16' ? 720 : 1280
  const height = aspectRatio === '9:16' ? 1280 : 720
  
  // Create canvas
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  
  // Load all keyframe images
  const images: HTMLImageElement[] = []
  for (let i = 0; i < keyframes.length; i++) {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    await new Promise<void>((resolve) => {
      img.onload = () => resolve()
      img.onerror = () => resolve() // skip failed images
      img.src = keyframes[i]
    })
    images.push(img)
    onProgress?.((i + 1) / (keyframes.length + 1) * 0.3)
  }
  
  // Set up MediaRecorder
  const stream = canvas.captureStream(30) // 30fps
  const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') 
    ? 'video/webm;codecs=vp9' 
    : MediaRecorder.isTypeSupported('video/webm;codecs=vp8')
    ? 'video/webm;codecs=vp8'
    : 'video/webm'
  
  const recorder = new MediaRecorder(stream, { 
    mimeType,
    videoBitsPerSecond: 5000000, // 5Mbps for good quality
  })
  
  const chunks: Blob[] = []
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data)
  }
  
  const finished = new Promise<Blob>((resolve) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: 'video/webm' }))
  })
  
  recorder.start()
  
  // Animation phases (matching the VideoAd component)
  const phases = [
    { name: 'intro', duration: 2500 },
    { name: 'scene1', duration: 3000 },
    { name: 'scene2', duration: 3000 },
    { name: 'scene3', duration: 3000 },
    { name: 'cta', duration: 2000 },
  ]
  
  const totalDuration = phases.reduce((s, p) => s + p.duration, 0)
  
  
  // Ken Burns params for each scene
  const kenBurns = [
    { scale: 1.0, x: 0, y: 0 },
    { scale: 1.15, x: 0.02, y: -0.01 },
    { scale: 1.1, x: -0.03, y: 0.02 },
    { scale: 1.2, x: 0.01, y: 0.01 },
  ]
  
  // Helper: draw image with cover fit + Ken Burns
  function drawImageWithEffect(img: HTMLImageElement, progress: number, scale: number, offsetX: number, offsetY: number) {
    if (!img || !img.complete || img.naturalWidth === 0) {
      // Draw gradient background if image not loaded
      const grad = ctx.createLinearGradient(0, 0, width, height)
      grad.addColorStop(0, '#000428')
      grad.addColorStop(1, '#004e92')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, width, height)
      return
    }
    
    // Cover fit
    const imgRatio = img.naturalWidth / img.naturalHeight
    const canvasRatio = width / height
    let drawW: number, drawH: number
    if (imgRatio > canvasRatio) {
      drawH = height * scale
      drawW = drawH * imgRatio
    } else {
      drawW = width * scale
      drawH = drawW / imgRatio
    }
    const x = (width - drawW) / 2 + offsetX * width * (scale - 1) * progress
    const y = (height - drawH) / 2 + offsetY * height * (scale - 1) * progress
    
    ctx.drawImage(img, x, y, drawW, drawH)
    
    // Color grading overlay
    const grad = ctx.createLinearGradient(0, 0, 0, height)
    grad.addColorStop(0, 'rgba(0,0,0,0)')
    grad.addColorStop(0.4, 'rgba(0,0,0,0)')
    grad.addColorStop(1, 'rgba(0,0,0,0.6)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, width, height)
    
    // Blue tint
    ctx.globalCompositeOperation = 'color'
    ctx.globalAlpha = 0.15
    const blueGrad = ctx.createLinearGradient(0, 0, width, height)
    blueGrad.addColorStop(0, '#000428')
    blueGrad.addColorStop(1, '#004e92')
    ctx.fillStyle = blueGrad
    ctx.fillRect(0, 0, width, height)
    ctx.globalCompositeOperation = 'source-over'
    ctx.globalAlpha = 1
  }
  
  // Helper: draw text with shadow
  function drawText(text: string, x: number, y: number, fontSize: number, align: string = 'left', color = 'white') {
    ctx.font = `bold ${fontSize}px "Inter", "SF Pro Display", sans-serif`
    ctx.textAlign = align as CanvasTextAlign
    ctx.fillStyle = 'rgba(0,0,0,0.6)'
    ctx.fillText(text, x + 2, y + 2)
    ctx.fillStyle = color
    ctx.fillText(text, x, y)
  }
  
  // Helper: draw gradient background
  function drawGradientBg() {
    const grad = ctx.createLinearGradient(0, 0, width, height)
    grad.addColorStop(0, '#000428')
    grad.addColorStop(0.5, '#004e92')
    grad.addColorStop(1, '#000428')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, width, height)
  }
  
  // Render each phase
  const startTime = performance.now()
  
  function render() {
    const now = performance.now()
    const totalElapsed = now - startTime
    
    if (totalElapsed >= totalDuration) {
      recorder.stop()
      return
    }
    
    // Find current phase
    let phaseStart = 0
    let currentPhase = phases[0]
    
    for (let i = 0; i < phases.length; i++) {
      if (totalElapsed < phaseStart + phases[i].duration) {
        currentPhase = phases[i]
        
        break
      }
      phaseStart += phases[i].duration
    }
    
    const phaseProgress = (totalElapsed - phaseStart) / currentPhase.duration
    onProgress?.(0.3 + (totalElapsed / totalDuration) * 0.7)
    
    // Clear canvas
    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, width, height)
    
    if (currentPhase.name === 'intro') {
      drawGradientBg()
      // Product name
      drawText(brief.product, width / 2, height / 2, 48, 'center')
      // Platform
      ctx.globalAlpha = 0.6
      drawText(`${brief.platform} Ad · ${brief.duration}`, width / 2, height / 2 - 60, 18, 'center')
      ctx.globalAlpha = 1
    } else if (currentPhase.name.startsWith('scene')) {
      const sceneIdx = parseInt(currentPhase.name.replace('scene', '')) - 1
      const img = images[sceneIdx] || images[0]
      const kb = kenBurns[sceneIdx + 1] || kenBurns[1]
      
      // Crossfade in/out at edges
      let alpha = 1
      if (phaseProgress < 0.15) alpha = phaseProgress / 0.15
      if (phaseProgress > 0.85) alpha = (1 - phaseProgress) / 0.15
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha))
      
      drawImageWithEffect(img, phaseProgress, kb.scale, kb.x, kb.y)
      ctx.globalAlpha = 1
      
      // Text overlays
      if (sceneIdx === 0) {
        drawText(brief.hook, 50, height - 80, 28, 'left')
      } else if (sceneIdx === 1) {
        drawText(brief.scriptOutline[1] || brief.visualDirection, 50, 80, 22, 'left')
      } else if (sceneIdx === 2) {
        drawText(brief.scriptOutline[2] || `For ${brief.audience}`, 50, height - 80, 22, 'left')
      }
    } else if (currentPhase.name === 'cta') {
      drawGradientBg()
      drawText(brief.cta, width / 2, height / 2, 42, 'center')
      ctx.globalAlpha = 0.6
      drawText(brief.product, width / 2, height / 2 + 50, 18, 'center')
      ctx.globalAlpha = 1
    }
    
    requestAnimationFrame(render)
  }
  
  render()
  
  return finished
}

export function downloadVideo(blob: Blob, filename: string = 'ai-studio-ad.webm') {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
