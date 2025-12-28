'use client'

import { useEffect, useState } from 'react'
import { ScrollArea, Button, Text, Stack, ActionIcon, Modal } from '@mantine/core'
import { useChatStore } from '@/app/lib/store/chatStore'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import { IconPlus, IconTrash, IconLogout } from '@tabler/icons-react'
import type { Conversation } from '@/app/types/chat'

export function ChatSidebar() {
  const router = useRouter()
  const {
    conversations,
    currentConversation,
    setConversations,
    setCurrentConversation,
    setMessages,
    removeConversation,
  } = useChatStore()
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [conversationToDelete, setConversationToDelete] = useState<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    loadConversations()
  }, [])

  const loadConversations = async () => {
    const { data, error } = await supabase
      .from('conversations')
      .select('*')
      .order('updated_at', { ascending: false })

    if (!error && data) {
      setConversations(data)
    }
  }

  const handleNewConversation = () => {
    setCurrentConversation(null)
    setMessages([])
    router.push('/chat')
  }

  const handleSelectConversation = async (conversation: Conversation) => {
    setCurrentConversation(conversation)
    router.push(`/chat/${conversation.id}`)

    // Load messages
    const { data: messages } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversation.id)
      .order('created_at', { ascending: true })

    if (messages) {
      setMessages(messages)
    }
  }

  const handleDeleteConversation = async () => {
    if (!conversationToDelete) return

    const { error } = await supabase
      .from('conversations')
      .delete()
      .eq('id', conversationToDelete)

    if (!error) {
      removeConversation(conversationToDelete)
      if (currentConversation?.id === conversationToDelete) {
        setCurrentConversation(null)
        setMessages([])
        router.push('/chat')
      }
    }

    setDeleteModalOpen(false)
    setConversationToDelete(null)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <>
      <div style={{ padding: '16px', height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Stack gap="md">
          <Button
            leftSection={<IconPlus size={16} />}
            onClick={handleNewConversation}
            fullWidth
          >
            Nova Conversa
          </Button>
          <Button
            variant="subtle"
            leftSection={<IconLogout size={16} />}
            onClick={handleLogout}
            fullWidth
          >
            Sair
          </Button>
        </Stack>

        <ScrollArea style={{ flex: 1 }} mt="md">
          <Stack gap="xs">
            {conversations.map((conv) => (
              <div
                key={conv.id}
                style={{
                  padding: '8px',
                  borderRadius: '4px',
                  backgroundColor:
                    currentConversation?.id === conv.id
                      ? 'var(--mantine-color-blue-1)'
                      : 'transparent',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
                onClick={() => handleSelectConversation(conv)}
              >
                <Text size="sm" style={{ flex: 1 }} truncate>
                  {conv.title}
                </Text>
                <ActionIcon
                  variant="subtle"
                  color="red"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation()
                    setConversationToDelete(conv.id)
                    setDeleteModalOpen(true)
                  }}
                >
                  <IconTrash size={16} />
                </ActionIcon>
              </div>
            ))}
          </Stack>
        </ScrollArea>
      </div>

      <Modal
        opened={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Deletar Conversa"
      >
        <Text>Tem certeza que deseja deletar esta conversa?</Text>
        <Stack gap="md" mt="md">
          <Button color="red" onClick={handleDeleteConversation}>
            Deletar
          </Button>
          <Button variant="subtle" onClick={() => setDeleteModalOpen(false)}>
            Cancelar
          </Button>
        </Stack>
      </Modal>
    </>
  )
}
