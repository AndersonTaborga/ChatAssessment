import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'
import { NextRequest } from 'next/server'
import { getStreamProvider } from '@/app/lib/ai/stream'
import type { ChatRequest, StreamChunk } from '@/app/types/chat'

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)

    // Verify authentication
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      )
    }

    const body: ChatRequest = await request.json()
    const { message, conversationId, model, messages = [] } = body

    if (!message || !model) {
      return new Response(
        JSON.stringify({ error: 'Message and model are required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Get or create conversation
    let currentConversationId = conversationId
    if (!currentConversationId) {
      const { data: newConversation, error: convError } = await supabase
        .from('conversations')
        .insert({
          user_id: user.id,
          title: message.substring(0, 50),
        })
        .select()
        .single()

      if (convError) throw convError
      currentConversationId = newConversation.id
    }

    // Save user message
    const { data: userMessage, error: msgError } = await supabase
      .from('messages')
      .insert({
        conversation_id: currentConversationId,
        role: 'user',
        content: message,
      })
      .select()
      .single()

    if (msgError) throw msgError

    // Prepare messages for AI
    const aiMessages = [
      ...messages.map((m) => ({ role: m.role, content: m.content })),
      { role: 'user' as const, content: message },
    ]

    // Create assistant message placeholder
    const { data: assistantMessage, error: assistantMsgError } = await supabase
      .from('messages')
      .insert({
        conversation_id: currentConversationId,
        role: 'assistant',
        content: '',
        model_used: model,
      })
      .select()
      .single()

    if (assistantMsgError) throw assistantMsgError

    // Get stream provider
    const streamProvider = getStreamProvider(model)
    let fullContent = ''

    // Create SSE stream
    const stream = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder()

        try {
          // Send conversation ID
          const initChunk: StreamChunk = {
            type: 'chunk',
            content: '',
            conversationId: currentConversationId,
            messageId: assistantMessage.id,
          }
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(initChunk)}\n\n`)
          )

          // Stream AI response
          for await (const chunk of streamProvider(aiMessages, model)) {
            fullContent += chunk
            const chunkData: StreamChunk = {
              type: 'chunk',
              content: chunk,
              conversationId: currentConversationId,
              messageId: assistantMessage.id,
            }
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify(chunkData)}\n\n`)
            )

            // Update message in database periodically (every 10 chunks)
            if (fullContent.length % 100 === 0) {
              await supabase
                .from('messages')
                .update({ content: fullContent })
                .eq('id', assistantMessage.id)
            }
          }

          // Final update to database
          await supabase
            .from('messages')
            .update({ content: fullContent })
            .eq('id', assistantMessage.id)

          // Update conversation timestamp
          await supabase
            .from('conversations')
            .update({ updated_at: new Date().toISOString() })
            .eq('id', currentConversationId)

          // Send done signal
          const doneChunk: StreamChunk = {
            type: 'done',
            conversationId: currentConversationId,
            messageId: assistantMessage.id,
          }
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(doneChunk)}\n\n`)
          )
          controller.close()
        } catch (error: any) {
          const errorChunk: StreamChunk = {
            type: 'error',
            message: error.message || 'An error occurred',
          }
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(errorChunk)}\n\n`)
          )
          controller.close()
        }
      },
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    })
  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}
