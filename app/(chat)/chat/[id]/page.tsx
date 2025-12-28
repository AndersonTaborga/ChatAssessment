'use client'

import { useEffect } from 'react'

// Force dynamic rendering
export const dynamic = 'force-dynamic'
import { useParams } from 'next/navigation'
import { Stack, Text, Loader } from '@mantine/core'
import { ChatInput } from '@/app/components/chat/ChatInput'
import { ChatMessage } from '@/app/components/chat/ChatMessage'
import { useChatStore } from '@/app/lib/store/chatStore'
import { createClient } from '@/utils/supabase/client'

export default function ChatDetailPage() {
  const params = useParams()
  const conversationId = params.id as string
  const { messages, currentConversation, setCurrentConversation, setMessages, isLoading, setConversations } =
    useChatStore()
  const supabase = createClient()

  useEffect(() => {
    if (conversationId) {
      loadConversation()
    }
  }, [conversationId])

  const loadConversation = async () => {
    // Load conversation
    const { data: conversation } = await supabase
      .from('conversations')
      .select('*')
      .eq('id', conversationId)
      .single()

    if (conversation) {
      setCurrentConversation(conversation)

      // Load messages
      const { data: conversationMessages } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true })

      if (conversationMessages) {
        setMessages(conversationMessages)
      }

      // Update conversations list
      const { data: allConversations } = await supabase
        .from('conversations')
        .select('*')
        .order('updated_at', { ascending: false })

      if (allConversations) {
        setConversations(allConversations)
      }
    }
  }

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
        {isLoading && messages.length === 0 ? (
          <Loader style={{ margin: 'auto' }} />
        ) : messages.length === 0 ? (
          <Text c="dimmed" ta="center" mt="xl">
            Nenhuma mensagem nesta conversa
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
