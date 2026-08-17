// AI Provider interfaces — provider-agnostic architecture

export type GenerationStatus = 'idle' | 'understanding' | 'generating' | 'completed' | 'error'

export interface CreativeBrief {
  product: string
  platform: string
  format: string
  duration: string
  tone: string
  hook: string
  cta: string
  audience: string
  visualDirection: string
  scriptOutline: string[]
}

export interface GeneratedCreative {
  brief: CreativeBrief
  imageUrl?: string
  status: GenerationStatus
  error?: string
}

export interface TextGenerationProvider {
  name: string
  isConfigured: boolean
  generateBrief(prompt: string): Promise<CreativeBrief>
}

export interface ImageGenerationProvider {
  name: string
  isConfigured: boolean
  generateImage(prompt: string, aspectRatio?: string): Promise<string>
}
