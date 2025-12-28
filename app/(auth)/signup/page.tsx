'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { TextInput, PasswordInput, Button, Paper, Title, Text, Stack, Alert } from '@mantine/core'
import { useForm } from '@mantine/form'
import { notifications } from '@mantine/notifications'
import { createClient } from '@/utils/supabase/client'

export default function SignupPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  // Check if Supabase is configured
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY;
  
  if (!supabaseUrl || !supabaseKey) {
    // If Supabase is not configured, show error
    return (
      <div style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        padding: '20px'
      }}>
        <Paper shadow="md" p="xl" style={{ width: '100%', maxWidth: 600 }}>
          <Alert color="red" title="Configuração Necessária" mb="md">
            <Text size="sm" mb="sm">
              As variáveis de ambiente do Supabase não estão configuradas.
            </Text>
            <Text size="sm" mb="sm">
              Por favor, crie um arquivo <code>.env.local</code> na raiz do projeto com:
            </Text>
            <pre style={{ 
              background: 'var(--mantine-color-gray-1)', 
              padding: '12px', 
              borderRadius: '4px',
              fontSize: '12px',
              overflow: 'auto'
            }}>
{`NEXT_PUBLIC_SUPABASE_URL=https://iegnhcxmscngiizbrxhl.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY=sb_publishable_13YgSsF86yE0aFVwElJLRQ_zqxLvJG6`}
            </pre>
            <Text size="sm" mt="sm">
              Veja o arquivo <code>.env.local.example</code> para referência.
            </Text>
          </Alert>
        </Paper>
      </div>
    )
  }

  const supabase = createClient()

  const form = useForm({
    initialValues: {
      email: '',
      password: '',
      confirmPassword: '',
    },
    validate: {
      email: (value) => (/^\S+@\S+$/.test(value) ? null : 'Email inválido'),
      password: (value) => (value.length < 6 ? 'Senha deve ter pelo menos 6 caracteres' : null),
      confirmPassword: (value, values) =>
        value !== values.password ? 'Senhas não coincidem' : null,
    },
  })

  const handleSubmit = async (values: typeof form.values) => {
    setLoading(true)
    setError(null)

    try {
      const { error } = await supabase.auth.signUp({
        email: values.email,
        password: values.password,
      })

      if (error) throw error

      notifications.show({
        title: 'Sucesso',
        message: 'Conta criada com sucesso! Verifique seu email.',
        color: 'green',
      })

      router.push('/chat')
      router.refresh()
    } catch (err: any) {
      setError(err.message || 'Erro ao criar conta')
      notifications.show({
        title: 'Erro',
        message: err.message || 'Erro ao criar conta',
        color: 'red',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      padding: '20px'
    }}>
      <Paper shadow="md" p="xl" style={{ width: '100%', maxWidth: 400 }}>
        <Title order={2} ta="center" mb="md">
          Cadastro
        </Title>
        <Text c="dimmed" size="sm" ta="center" mb="xl">
          Crie sua conta
        </Text>

        {error && (
          <Alert color="red" mb="md">
            {error}
          </Alert>
        )}

        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Stack gap="md">
            <TextInput
              label="Email"
              placeholder="seu@email.com"
              required
              {...form.getInputProps('email')}
            />
            <PasswordInput
              label="Senha"
              placeholder="Sua senha"
              required
              {...form.getInputProps('password')}
            />
            <PasswordInput
              label="Confirmar Senha"
              placeholder="Confirme sua senha"
              required
              {...form.getInputProps('confirmPassword')}
            />
            <Button type="submit" fullWidth loading={loading}>
              Cadastrar
            </Button>
            <Text size="sm" ta="center" c="dimmed">
              Já tem uma conta?{' '}
              <Text
                component="a"
                href="/login"
                c="blue"
                style={{ cursor: 'pointer', textDecoration: 'underline' }}
              >
                Faça login
              </Text>
            </Text>
          </Stack>
        </form>
      </Paper>
    </div>
  )
}
