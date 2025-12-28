'use client'

import { useEffect } from 'react'

// Force dynamic rendering
export const dynamic = 'force-dynamic'
import { Stack, Text } from '@mantine/core'
import { ChatInput } from '@/app/components/chat/ChatInput'
import { ChatMessage } from '@/app/components/chat/ChatMessage'
import { useChatStore } from '@/app/lib/store/chatStore'

export default function ChatPage() {
  const { messages, setCurrentConversation, setMessages } = useChatStore()

  useEffect(() => {
    setCurrentConversation(null)
    setMessages([])
  }, [])

  return (
    <Stack
      style={{
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Stack
        style={{
          flex: 1,
          overflow: 'auto',
          padding: '20px',
        }}
      >
        {messages.length === 0 ? (
          <Text c="dimmed" ta="center" mt="xl">
            Comece uma nova conversa digitando uma mensagem abaixo
          </Text>
        ) : (
          messages.map((message) => (
            <ChatMessage key={message.id} message={message} />
          ))
        )}
      </Stack>
      <ChatInput />
    </Stack>
  )
}
