import { NextResponse } from 'next/server'

const MODELS = [
  {
    id: 'gpt-4',
    name: 'GPT-4',
    provider: 'OpenAI',
    available: !!process.env.OPENAI_API_KEY,
  },
  {
    id: 'gpt-4-turbo',
    name: 'GPT-4 Turbo',
    provider: 'OpenAI',
    available: !!process.env.OPENAI_API_KEY,
  },
  {
    id: 'gpt-3.5-turbo',
    name: 'GPT-3.5 Turbo',
    provider: 'OpenAI',
    available: !!process.env.OPENAI_API_KEY,
  },
  {
    id: 'claude-3-opus',
    name: 'Claude 3 Opus',
    provider: 'Anthropic',
    available: !!process.env.ANTHROPIC_API_KEY,
  },
  {
    id: 'claude-3-sonnet',
    name: 'Claude 3 Sonnet',
    provider: 'Anthropic',
    available: !!process.env.ANTHROPIC_API_KEY,
  },
  {
    id: 'claude-3-haiku',
    name: 'Claude 3 Haiku',
    provider: 'Anthropic',
    available: !!process.env.ANTHROPIC_API_KEY,
  },
  {
    id: 'humbot',
    name: 'Humbot',
    provider: 'Humbot',
    available: !!process.env.HUMBOT_API_KEY,
  },
  {
    id: 'bypass-ia',
    name: 'Bypass IA',
    provider: 'Bypass IA',
    available: !!process.env.BYPASS_IA_API_KEY,
  },
  {
    id: 'gptzero',
    name: 'GPTZero',
    provider: 'GPTZero',
    available: !!process.env.GPTZERO_API_KEY,
  },
]

export async function GET() {
  return NextResponse.json({ models: MODELS })
}
