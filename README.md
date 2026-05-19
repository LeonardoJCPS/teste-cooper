# Coopers — Teste Front-End / Full-Stack

Aplicação full-stack com **frontend** (Next.js + React) e **backend** (Node.js + Express) em pastas separadas, comunicando-se via API REST.

## Como o projeto roda

| Antes (monólito) | Agora (separado) |
|------------------|------------------|
| Um único `npm run dev` subia o Next.js com páginas **e** API no mesmo processo | **Dois servidores** em portas diferentes |

```
┌─────────────────────┐         proxy /api          ┌─────────────────────┐
│  FRONTEND           │  ───────────────────────►  │  BACKEND            │
│  Next.js :3000      │      (rewrites Next)       │  Express :3001      │
│  UI, páginas, CSS   │                            │  API, Prisma, JWT   │
└─────────────────────┘                            └─────────────────────┘
```

- **Frontend** (`frontend/`): interface, rotas `/`, `/login`, `/todos`, etc.
- **Backend** (`backend/`): rotas `/api/*`, banco SQLite, autenticação, e-mail.

O navegador chama `/api/...` na porta **3000**; o Next.js **repassa** para o backend na **3001** (`rewrites` em `frontend/next.config.ts`). Cookies de sessão funcionam na mesma origem (`localhost:3000`).

### Comandos

| Comando | O que faz |
|---------|-----------|
| `npm run dev` | Sobe **backend + frontend** juntos (recomendado) |
| `npm run dev:backend` | Só API em http://localhost:3001 |
| `npm run dev:frontend` | Só UI em http://localhost:3000 |
| `npm run build` | Build dos dois pacotes |
| `npm run db:push` | Sincroniza schema Prisma (no backend) |
| `npm run db:seed` | Dados demo (usuário + posts) |

> **Importante:** com `npm run dev:frontend` sozinho, as chamadas `/api` falham se o backend não estiver rodando.

## Estrutura de pastas

```
testeCooper/
├── package.json          # scripts raiz (workspaces)
├── frontend/               # 🎨 Front-end
│   ├── src/
│   │   ├── app/            # páginas Next.js (sem /api)
│   │   ├── components/
│   │   ├── styles/
│   │   ├── lib/            # fetch-api, client-error, server-api
│   │   └── middleware.ts   # proteção de /todos (JWT)
│   ├── next.config.ts
│   └── package.json
└── backend/                # ⚙️ Back-end
    ├── prisma/             # schema, seed, dev.db
    ├── src/
    │   ├── index.ts        # servidor Express
    │   ├── routes/         # auth, todos, posts, contact
    │   └── lib/            # prisma, auth, mail, validations
    └── package.json
```

## Instalação

```bash
npm install

cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
# Use o mesmo JWT_SECRET nos dois arquivos

npm run db:push
npm run db:seed
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

## Credenciais demo

| Campo | Valor |
|-------|-------|
| E-mail | `demo@coopers.test` |
| Senha | `senha123` |

## Variáveis de ambiente

**Backend** (`backend/.env`):

| Variável | Descrição |
|----------|-----------|
| `BREVO_API_KEY` | Chave API da Brevo (SMTP & API → API Keys) |
| `BREVO_SENDER_EMAIL` | E-mail remetente verificado na Brevo |
| `BREVO_SENDER_NAME` | Nome exibido do remetente |
| `CONTACT_TO` | Destinatário do formulário de contato |
| `PORT`, `DATABASE_URL`, `JWT_SECRET`, `FRONTEND_URL` | Servidor e banco (`FRONTEND_URL` usado no link de redefinição de senha) |

### Recuperação de senha

1. Em **Login**, clique em **Esqueceu a senha?** ou acesse `/forgot-password`.
2. Informe o e-mail cadastrado — a API responde sempre com a mesma mensagem (não revela se o e-mail existe).
3. Se existir conta, um e-mail é enviado via Brevo para esse endereço com link válido por **1 hora**.
4. O link abre `/reset-password?token=...` para definir a nova senha.

**Frontend** (`frontend/.env.local`): `BACKEND_URL`, `JWT_SECRET` (mesmo valor do backend)

> O remetente (`BREVO_SENDER_EMAIL`) precisa estar autenticado/verificado no painel da Brevo.

## Stack

| Camada | Tecnologia |
|--------|------------|
| Front-end | Next.js 15, React 19, CSS mobile first |
| Back-end | Express, Prisma, SQLite |
| Auth | JWT em cookie httpOnly |
| E-mail | [Brevo](https://developers.brevo.com/reference/send-transac-email) (API transacional) |

## Layout Figma

[Coopers — Site para teste Front-End / Full-Stack](https://www.figma.com/design/OAMrciHo0uOf4H2cgg3MDm/Coopers---Site-para-teste-Front-End---Full-Stack?node-id=290-6333)
