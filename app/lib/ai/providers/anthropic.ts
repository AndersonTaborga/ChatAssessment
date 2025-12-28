import Anthropic from '@anthropic-ai/sdk'
import type { AIModel } from '@/app/types/chat'

function getAnthropicClient() {
  return new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY || '',
  })
}

export async function* streamAnthropic(
  messages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }>,
  model: AIModel
): AsyncGenerator<string, void, unknown> {
  try {
    const anthropic = getAnthropicClient()
    // Convert messages to Anthropic format
    const systemMessage = messages.find(m => m.role === 'system')
    const conversationMessages = messages
      .filter(m => m.role !== 'system')
      .map(m => ({
        role: m.role === 'user' ? 'user' : 'assistant',
        content: m.content,
      })) as Array<{ role: 'user' | 'assistant'; content: string }>

    const modelName = model === 'claude-3-opus' ? 'claude-3-opus-20240229' :
                     model === 'claude-3-sonnet' ? 'claude-3-sonnet-20240229' :
                     'claude-3-haiku-20240307'

    const stream = await anthropic.messages.create({
      model: modelName,
      max_tokens: 4096,
      messages: conversationMessages,
      system: systemMessage?.content,
      stream: true,
    })

    for await (const chunk of stream) {
      if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
        yield chunk.delta.text
      }
    }
  } catch (error: any) {
    throw new Error(`Anthropic error: ${error.message}`)
  }
}
