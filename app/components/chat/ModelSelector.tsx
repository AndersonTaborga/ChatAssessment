'use client'

import { Select } from '@mantine/core'
import { useChatStore } from '@/app/lib/store/chatStore'
import { useEffect, useState } from 'react'

interface Model {
  id: string
  name: string
  provider: string
  available: boolean
}

export function ModelSelector() {
  const { selectedModel, setSelectedModel } = useChatStore()
  const [models, setModels] = useState<Model[]>([])

  useEffect(() => {
    fetch('/api/models')
      .then((res) => res.json())
      .then((data) => setModels(data.models.filter((m: Model) => m.available)))
  }, [])

  return (
    <Select
      label="Modelo de IA"
      placeholder="Selecione um modelo"
      value={selectedModel}
      onChange={(value) => setSelectedModel(value as any)}
      data={models.map((m) => ({ value: m.id, label: `${m.name} (${m.provider})` }))}
      searchable
      clearable={false}
    />
  )
}
