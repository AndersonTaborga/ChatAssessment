import OpenAI from 'openai'
import type { AIModel } from '@/app/types/chat'

function getOpenAIClient() {
  return new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || '',
  })
}

export async function* streamOpenAI(
  messages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }>,
  model: AIModel
): AsyncGenerator<string, void, unknown> {
  try {
    const openai = getOpenAIClient()
    const stream = await openai.chat.completions.create({
      model: model === 'gpt-4-turbo' ? 'gpt-4-turbo-preview' : model,
      messages: messages as any,
      stream: true,
    })

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || ''
      if (content) {
        yield content
      }
    }
  } catch (error: any) {
    throw new Error(`OpenAI error: ${error.message}`)
  }
}
