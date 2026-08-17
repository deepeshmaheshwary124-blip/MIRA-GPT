import { useState, useRef, useEffect } from 'react'
import { playNarration } from '../lib/audio/tts'
import type { ParsedBrief } from '../App'

interface VideoAdProps {
  videoUrl: string
  brief: ParsedBrief
}

export default function VideoAd({ videoUrl, brief }: VideoAdProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(0)
  const narrationRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const onTimeUpdate = () => {
      setProgress(video.currentTime / (video.duration || 1))
    }
    const onLoadedMetadata = () => setDuration(video.duration)
    const onEnded = () => setPlaying(false)

    video.addEventListener('timeupdate', onTimeUpdate)
    video.addEventListener('loadedmetadata', onLoadedMetadata)
    video.addEventListener('ended', onEnded)

    return () => {
      video.removeEventListener('timeupdate', onTimeUpdate)
      video.removeEventListener('loadedmetadata', onLoadedMetadata)
      video.removeEventListener('ended', onEnded)
    }
  }, [])

  const togglePlay = () => {
    const video = videoRef.current
    if (!video) return

    if (playing) {
      video.pause()
      narrationRef.current?.pause()
      setPlaying(false)
    } else {
      video.play()
      // Play narration alongside video
      const narrationText = `${brief.hook}. ${brief.product}. ${brief.cta}`
      const { audio } = playNarration(narrationText)
      narrationRef.current = audio
      setPlaying(true)
    }
  }

  const restart = () => {
    const video = videoRef.current
    if (!video) return
    video.currentTime = 0
    video.play()
    setPlaying(true)
  }

  const handleDownload = () => {
    const a = document.createElement('a')
    a.href = videoUrl
    a.download = `ai-studio-${brief.product.toLowerCase().replace(/\s+/g, '-')}.webm`
    a.click()
  }

  const fmt = (s: number) => {
    const min = Math.floor(s / 60)
    const sec = Math.floor(s % 60)
    return `${min}:${sec.toString().padStart(2, '0')}`
  }

  return (
    <div className="space-y-4">
      {/* Video player */}
      <div className="relative group">
        <video
          ref={videoRef}
          src={videoUrl}
          className="w-full rounded-2xl glass overflow-hidden"
          style={{ aspectRatio: brief.format === 'UGC' || brief.format === 'Reel' || brief.format === 'Story' ? '9/16' : brief.format === 'Static' ? '1/1' : '16/9', maxHeight: '70vh' }}
          playsInline
        />

        {/* Play button overlay */}
        {!playing && (
          <button
            onClick={togglePlay}
            className="absolute inset-0 flex items-center justify-center bg-black/30 rounded-2xl transition-opacity duration-300"
          >
            <div className="w-16 h-16 rounded-full bg-accent flex items-center justify-center hover:scale-110 transition-transform duration-300">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
                <polygon points="6 4 20 12 6 20 6 4" />
              </svg>
            </div>
          </button>
        )}

        {/* Controls bar */}
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent rounded-b-2xl">
          <div className="flex items-center gap-3">
            <button onClick={togglePlay} className="text-white shrink-0 active:scale-90 transition-transform">
              {playing ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="white"><rect x="6" y="5" width="4" height="14" /><rect x="14" y="5" width="4" height="14" /></svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="white"><polygon points="6 4 20 12 6 20 6 4" /></svg>
              )}
            </button>
            <div className="flex-1 h-1 rounded-full bg-white/20 overflow-hidden">
              <div className="h-full bg-accent rounded-full" style={{ width: `${progress * 100}%` }} />
            </div>
            <span className="text-white text-xs tabular-nums">{fmt(progress * duration)}</span>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex gap-3">
        <button
          onClick={handleDownload}
          className="flex-1 bg-accent hover:bg-[#d4775a] text-white text-sm font-medium py-3 rounded-xl transition-all duration-300 active:scale-95 flex items-center justify-center gap-2"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          Download Video
        </button>
        <button
          onClick={restart}
          className="glass text-text text-sm px-5 py-3 rounded-xl border border-border hover:border-[rgba(255,255,255,0.12)] transition-all duration-300 active:scale-95"
        >
          Replay
        </button>
      </div>
    </div>
  )
}
