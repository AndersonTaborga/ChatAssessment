'use client'

import { Paper, Text, Badge, Stack } from '@mantine/core'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { Message } from '@/app/types/chat'

interface ChatMessageProps {
  message: Message
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user'

  return (
    <Paper
      p="md"
      mb="md"
      style={{
        backgroundColor: isUser ? 'var(--mantine-color-blue-0)' : 'var(--mantine-color-gray-0)',
        marginLeft: isUser ? 'auto' : 0,
        marginRight: isUser ? 0 : 'auto',
        maxWidth: '80%',
      }}
    >
      <Stack gap="xs">
        {!isUser && message.model_used && (
          <Badge size="sm" variant="light">
            {message.model_used}
          </Badge>
        )}
        {isUser ? (
          <Text>{message.content}</Text>
        ) : (
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {message.content}
          </ReactMarkdown>
        )}
      </Stack>
    </Paper>
  )
}
