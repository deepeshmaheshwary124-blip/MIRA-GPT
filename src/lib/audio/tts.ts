// Text-to-Speech using Google Translate TTS (free, no API key needed)
// Returns MP3 audio URLs that can be played in the browser

const TTS_ENDPOINT = 'https://translate.google.com/translate_tts'

/**
 * Splits text into chunks under 200 chars (Google TTS limit)
 */
function splitText(text: string, maxLen: number = 200): string[] {
  if (text.length <= maxLen) return [text]
  const sentences = text.split(/\. /)
  const chunks: string[] = []
  let current = ''
  for (const sentence of sentences) {
    if ((current + '. ' + sentence).length > maxLen) {
      if (current) chunks.push(current.trim() + '.')
      current = sentence
    } else {
      current = current ? current + '. ' + sentence : sentence
    }
  }
  if (current) chunks.push(current.trim())
  return chunks
}

/**
 * Returns a TTS audio URL for the given text
 */
export function getNarrationUrl(text: string, lang: string = 'en'): string {
  const chunk = text.slice(0, 200)
  const encoded = encodeURIComponent(chunk)
  return `${TTS_ENDPOINT}?ie=UTF-8&q=${encoded}&tl=${lang}&client=tw-ob`
}

/**
 * Returns multiple TTS URLs for longer text (split into chunks)
 */
export function getNarrationUrls(text: string, lang: string = 'en'): string[] {
  return splitText(text).map((chunk) => getNarrationUrl(chunk, lang))
}

/**
 * Plays narration from text using TTS
 * Returns the audio element and a promise that resolves when done
 */
export function playNarration(
  text: string,
  lang: string = 'en'
): { audio: HTMLAudioElement; promise: Promise<void> } {
  const url = getNarrationUrl(text, lang)
  const audio = new Audio(url)
  audio.crossOrigin = 'anonymous'

  const promise = new Promise<void>((resolve) => {
    audio.onended = () => resolve()
    audio.onerror = () => resolve()
    audio.play().catch(() => resolve())
  })

  return { audio, promise }
}

/**
 * Plays a sequence of narration chunks (for longer scripts)
 */
export async function playNarrationSequence(
  texts: string[],
  lang: string = 'en'
): Promise<void> {
  for (const text of texts) {
    const { promise } = playNarration(text, lang)
    await promise
  }
}
