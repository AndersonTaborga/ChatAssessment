export type MessageRole = 'user' | 'assistant' | 'system'

export type AIModel = 'gpt-4' | 'gpt-4-turbo' | 'gpt-3.5-turbo' | 'claude-3-opus' | 'claude-3-sonnet' | 'claude-3-haiku' | 'humbot' | 'bypass-ia' | 'gptzero'

export interface Message {
  id: string
  conversation_id: string
  role: MessageRole
  content: string
  model_used?: AIModel
  created_at: string
}

export interface Conversation {
  id: string
  user_id: string
  title: string
  created_at: string
  updated_at: string
}

export interface UserSettings {
  user_id: string
  default_model: AIModel
  preferences: Record<string, any>
}

export interface ChatRequest {
  message: string
  conversationId?: string
  model: AIModel
  messages?: Message[]
}

export interface StreamChunk {
  type: 'chunk' | 'done' | 'error'
  content?: string
  message?: string
  conversationId?: string
  messageId?: string
}
