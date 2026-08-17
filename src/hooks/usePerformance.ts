import { useEffect, useState } from 'react'

export type PerfLevel = 'high' | 'medium' | 'low'

/**
 * Detects device capabilities and returns a performance level.
 * - high: desktop / high-end tablet
 * - medium: mid-range mobile / older tablet
 * - low: low-end mobile / reduced motion preference
 */
export function usePerformance(): PerfLevel {
  const [level, setLevel] = useState<PerfLevel>('high')

  useEffect(() => {
    const detect = (): PerfLevel => {
      if (typeof window === 'undefined') return 'high'

      const width = window.innerWidth
      const cores = navigator.hardwareConcurrency || 8
      const mem = (navigator as any).deviceMemory || 8
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const isMobile = width < 768
      const isSmall = width < 480

      // Reduced motion or very low-end: minimal
      if (reduced || (isSmall && cores <= 4 && mem <= 4)) return 'low'

      // Mobile or limited cores: medium
      if (isMobile || cores <= 4) return 'medium'

      return 'high'
    }

    setLevel(detect())

    // Re-check on resize (orientation change)
    let timeout: ReturnType<typeof setTimeout>
    const onResize = () => {
      clearTimeout(timeout)
      timeout = setTimeout(() => setLevel(detect()), 200)
    }
    window.addEventListener('resize', onResize, { passive: true })
    return () => {
      window.removeEventListener('resize', onResize)
      clearTimeout(timeout)
    }
  }, [])

  return level
}

/** Returns true if blur filter animations should be reduced */
export function shouldReduceBlur(level: PerfLevel): boolean {
  return level !== 'high'
}

/** Returns blur amount based on performance level */
export function blurAmount(level: PerfLevel, high: number, medium: number = 4, low: number = 0): number {
  if (level === 'high') return high
  if (level === 'medium') return medium
  return low
}
