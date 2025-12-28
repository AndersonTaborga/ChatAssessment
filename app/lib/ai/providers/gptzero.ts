import axios from 'axios'
import type { AIModel } from '@/app/types/chat'

const GPTZERO_API_URL = process.env.GPTZERO_API_URL || 'https://api.gptzero.me/v2'

export async function* streamGPTZero(
  messages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }>,
  model: AIModel
): AsyncGenerator<string, void, unknown> {
  try {
    const response = await axios.post(
      `${GPTZERO_API_URL}/chat/completions`,
      {
        model: 'gptzero',
        messages: messages,
        stream: true,
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.GPTZERO_API_KEY}`,
          'Content-Type': 'application/json',
        },
        responseType: 'stream',
      }
    )

    // Parse SSE stream
    const stream = response.data
    let buffer = ''

    for await (const chunk of stream) {
      buffer += chunk.toString()
      const lines = buffer.split('\n\n')
      buffer = lines.pop() || ''

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6)
          if (data === '[DONE]') {
            return
          }
          try {
            const parsed = JSON.parse(data)
            const content = parsed.choices?.[0]?.delta?.content || ''
            if (content) {
              yield content
            }
          } catch (e) {
            // Skip invalid JSON
          }
        }
      }
    }
  } catch (error: any) {
    throw new Error(`GPTZero error: ${error.message}`)
  }
}
