# Chat Assessment - Multi-Model AI Chat

Aplicação de chat completa estilo ChatGPT usando Next.js, Supabase e múltiplos modelos de IA.

## Tecnologias

- **Next.js 15+** - Framework React com App Router
- **TypeScript** - Tipagem estática
- **Mantine UI** - Componentes e estilização
- **Supabase** - Autenticação e banco de dados
- **Zustand** - Gerenciamento de estado
- **OpenAI** - Integração com GPT
- **Anthropic** - Integração com Claude
- **Humbot, Bypass IA, GPTZero** - Outros modelos de IA

## Configuração

1. Clone o repositório:
```bash
git clone https://github.com/AndersonTaborga/ChatAssessment.git
cd ChatAssessment
```

2. Instale as dependências:
```bash
npm install
```

3. Configure as variáveis de ambiente:
```bash
# Windows (PowerShell)
Copy-Item .env.local.example .env.local

# Linux/Mac
cp .env.local.example .env.local
```

Edite `.env.local` e adicione suas chaves de API:
```env
# OBRIGATÓRIO: Configure estas variáveis para o Supabase funcionar
NEXT_PUBLIC_SUPABASE_URL=https://iegnhcxmscngiizbrxhl.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY=sb_publishable_13YgSsF86yE0aFVwElJLRQ_zqxLvJG6

# OPCIONAL: Configure apenas as chaves dos modelos que você quer usar
OPENAI_API_KEY=sua_chave_openai
ANTHROPIC_API_KEY=sua_chave_anthropic
HUMBOT_API_KEY=sua_chave_humbot
BYPASS_IA_API_KEY=sua_chave_bypass
GPTZERO_API_KEY=sua_chave_gptzero
```

**IMPORTANTE**: Sem as variáveis do Supabase configuradas, a aplicação não funcionará corretamente!

4. Execute as migrations do Supabase (já aplicadas via MCP)

5. Inicie o servidor de desenvolvimento:
```bash
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000) no navegador.

## Funcionalidades

- ✅ Autenticação com Supabase
- ✅ Múltiplos modelos de IA (GPT, Claude, Humbot, Bypass IA, GPTZero)
- ✅ Streaming de respostas em tempo real
- ✅ Histórico de conversas
- ✅ Interface estilo ChatGPT
- ✅ Dark/Light mode (via Mantine)

## Estrutura do Projeto

```
ChatAssessment/
├── app/
│   ├── (auth)/          # Páginas de autenticação
│   ├── (chat)/          # Páginas do chat
│   ├── api/             # API Routes
│   ├── components/      # Componentes React
│   ├── lib/             # Utilitários e stores
│   └── types/           # Tipos TypeScript
├── utils/
│   └── supabase/        # Clientes Supabase
└── middleware.ts        # Middleware de autenticação
```

## Deploy

O projeto está configurado para deploy na Vercel:

1. Conecte seu repositório à Vercel
2. Configure todas as variáveis de ambiente
3. Deploy automático a cada push

## Licença

MIT
