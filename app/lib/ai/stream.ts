import type { AIModel } from '@/app/types/chat'
import { streamOpenAI } from './providers/openai'
import { streamAnthropic } from './providers/anthropic'
import { streamHumbot } from './providers/humbot'
import { streamBypass } from './providers/bypass'
import { streamGPTZero } from './providers/gptzero'

export type StreamProvider = (
  messages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }>,
  model: AIModel
) => AsyncGenerator<string, void, unknown>

export function getStreamProvider(model: AIModel): StreamProvider {
  if (model.startsWith('gpt')) {
    return streamOpenAI
  } else if (model.startsWith('claude')) {
    return streamAnthropic
  } else if (model === 'humbot') {
    return streamHumbot
  } else if (model === 'bypass-ia') {
    return streamBypass
  } else if (model === 'gptzero') {
    return streamGPTZero
  }
  
  throw new Error(`Unsupported model: ${model}`)
}
