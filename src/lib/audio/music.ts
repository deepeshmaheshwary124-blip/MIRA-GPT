// Background music generation using Web Audio API
// Creates ambient, cinematic pads that match the ad's tone

type ToneType = 'warm' | 'dark' | 'energetic' | 'clean' | 'cinematic'

const CHORDS: Record<string, number[]> = {
  warm: [220, 277.18, 329.63], // A minor
  dark: [164.81, 196, 246.94], // E minor
  energetic: [261.63, 329.63, 392], // C major
  clean: [293.66, 349.23, 440], // D major
  cinematic: [196, 246.94, 293.66], // G minor
}

function matchTone(tone: string): ToneType {
  const t = tone.toLowerCase()
  if (t.includes('dark') || t.includes('mysterious') || t.includes('sensual')) return 'dark'
  if (t.includes('energ') || t.includes('bold') || t.includes('vibrant')) return 'energetic'
  if (t.includes('clean') || t.includes('minimal') || t.includes('fresh')) return 'clean'
  if (t.includes('cinematic') || t.includes('epic') || t.includes('dramatic')) return 'cinematic'
  return 'warm'
}

/**
 * Creates an ambient music stream using Web Audio API
 * Returns a MediaStream that can be added to a video recording
 */
export function createAmbientMusic(
  audioContext: AudioContext,
  tone: string = 'warm'
): { stream: MediaStream; stop: () => void } {
  const destination = audioContext.createMediaStreamDestination()
  const toneType = matchTone(tone)
  const frequencies = CHORDS[toneType]
  const oscillators: OscillatorNode[] = []

  frequencies.forEach((freq, i) => {
    // Main oscillator (sine for warmth)
    const osc = audioContext.createOscillator()
    osc.type = i === 0 ? 'sine' : 'triangle'
    osc.frequency.value = freq

    // Gain (low volume for ambient background)
    const gain = audioContext.createGain()
    gain.gain.value = 0

    // Fade in
    gain.gain.linearRampToValueAtTime(0.04 + i * 0.01, audioContext.currentTime + 2)

    // Low-pass filter for warmth
    const filter = audioContext.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 1200 - i * 200
    filter.Q.value = 1

    // LFO for subtle movement
    const lfo = audioContext.createOscillator()
    const lfoGain = audioContext.createGain()
    lfo.frequency.value = 0.08 + i * 0.03
    lfoGain.gain.value = 0.015
    lfo.connect(lfoGain)
    lfoGain.connect(gain.gain)

    // Subtle detune for richness
    osc.detune.value = i * 5

    osc.connect(filter)
    filter.connect(gain)
    gain.connect(destination)

    osc.start()
    lfo.start()

    oscillators.push(osc, lfo)
  })

  // Add a soft pulse (like a heartbeat) for rhythm
  const pulseOsc = audioContext.createOscillator()
  const pulseGain = audioContext.createGain()
  pulseOsc.type = 'sine'
  pulseOsc.frequency.value = frequencies[0] / 2
  pulseGain.gain.value = 0
  pulseGain.gain.linearRampToValueAtTime(0.02, audioContext.currentTime + 3)

  const pulseLFO = audioContext.createOscillator()
  const pulseLFOGain = audioContext.createGain()
  pulseLFO.frequency.value = 0.5 // 60 BPM heartbeat
  pulseLFOGain.gain.value = 0.015
  pulseLFO.connect(pulseLFOGain)
  pulseLFOGain.connect(pulseGain.gain)

  pulseOsc.connect(pulseGain)
  pulseGain.connect(destination)

  pulseOsc.start()
  pulseLFO.start()
  oscillators.push(pulseOsc, pulseLFO)

  const stop = () => {
    oscillators.forEach((osc) => {
      try { osc.stop() } catch {}
    })
  }

  return { stream: destination.stream, stop }
}

/**
 * Creates a simple preview audio context (for testing)
 */
export function createAudioContext(): AudioContext {
  return new (window.AudioContext || (window as any).webkitAudioContext)()
}
