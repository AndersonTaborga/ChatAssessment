'use client'

import { useState } from 'react'
import { Textarea, Button, Stack } from '@mantine/core'
import { ModelSelector } from './ModelSelector'
import { useChatStore } from '@/app/lib/store/chatStore'
import { createClient } from '@/utils/supabase/client'
import type { StreamChunk } from '@/app/types/chat'

export function ChatInput() {
  const {
    currentConversation,
    messages,
    selectedModel,
    isLoading,
    setIsLoading,
    addMessage,
    updateMessage,
    addConversation,
    setCurrentConversation,
  } = useChatStore()
  const [input, setInput] = useState('')
  const supabase = createClient()

  const handleSend = async () => {
    if (!input.trim() || isLoading) return

    const userMessage = input.trim()
    setInput('')
    setIsLoading(true)

    // Add user message to UI immediately
    const tempUserMessage = {
      id: `temp-${Date.now()}`,
      conversation_id: currentConversation?.id || '',
      role: 'user' as const,
      content: userMessage,
      created_at: new Date().toISOString(),
    }
    addMessage(tempUserMessage)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessage,
          conversationId: currentConversation?.id,
          model: selectedModel,
          messages: messages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to send message')
      }

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()
      let conversationId = currentConversation?.id
      let messageId = ''
      let assistantMessageId = ''
      let buffer = ''

      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split('\n\n')
          buffer = lines.pop() || ''

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data: StreamChunk = JSON.parse(line.slice(6))

                if (data.type === 'chunk') {
                  if (data.conversationId) conversationId = data.conversationId
                  if (data.messageId) messageId = data.messageId

                  if (data.content) {
                    if (!assistantMessageId && messageId) {
                      // Create assistant message placeholder
                      const assistantMessage = {
                        id: messageId,
                        conversation_id: conversationId || '',
                        role: 'assistant' as const,
                        content: data.content,
                        model_used: selectedModel,
                        created_at: new Date().toISOString(),
                      }
                      addMessage(assistantMessage)
                      assistantMessageId = messageId
                    } else if (assistantMessageId) {
                      // Update existing assistant message
                      const currentContent = messages.find((m) => m.id === assistantMessageId)?.content || ''
                      updateMessage(assistantMessageId, currentContent + data.content)
                    }
                  }
                } else if (data.type === 'done') {
                  if (conversationId && !currentConversation) {
                    // Fetch conversation details
                    const { data: conv } = await supabase
                      .from('conversations')
                      .select('*')
                      .eq('id', conversationId)
                      .single()

                    if (conv) {
                      addConversation(conv)
                      setCurrentConversation(conv)
                    }
                  }
                  setIsLoading(false)
                } else if (data.type === 'error') {
                  throw new Error(data.message || 'An error occurred')
                }
              } catch (e) {
                // Skip invalid JSON
                console.error('Error parsing SSE data:', e)
              }
            }
          }
        }
      }
    } catch (error: any) {
      console.error('Error sending message:', error)
      setIsLoading(false)
    }
  }

  return (
    <Stack gap="md" p="md" style={{ borderTop: '1px solid var(--mantine-color-gray-3)' }}>
      <ModelSelector />
      <Stack gap="xs">
        <Textarea
          placeholder="Digite sua mensagem..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              handleSend()
            }
          }}
          minRows={3}
          maxRows={6}
          disabled={isLoading}
        />
        <Button
          onClick={handleSend}
          loading={isLoading}
          disabled={!input.trim() || isLoading}
          fullWidth
        >
          Enviar
        </Button>
      </Stack>
    </Stack>
  )
}
