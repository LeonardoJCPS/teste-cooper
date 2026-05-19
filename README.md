# Coopers — Teste Front-End / Full-Stack

Aplicação full-stack inspirada no [layout Figma da Coopers Digital](https://www.figma.com/design/OAMrciHo0uOf4H2cgg3MDm/Coopers---Site-para-teste-Front-End---Full-Stack?node-id=290-6333): landing pública, autenticação, lista de tarefas por usuário, formulário de contato e recuperação de senha por e-mail.

Monorepo com **frontend** (Next.js) e **backend** (Express) em pastas separadas, comunicando-se via API REST.

## Arquitetura

```
┌─────────────────────┐         proxy /api          ┌─────────────────────┐
│  FRONTEND           │  ───────────────────────►  │  BACKEND            │
│  Next.js :3000      │      (rewrites Next)       │  Express :3001      │
│  UI, páginas, CSS   │                            │  API, Prisma, JWT   │
└─────────────────────┘                            └──────────┬──────────┘
                                                              │
                                                    ┌─────────▼─────────┐
                                                    │  PostgreSQL       │
                                                    │  Brevo (e-mail)   │
                                                    └───────────────────┘
```

- O navegador chama `/api/...` na **mesma origem** do front (porta 3000 em dev).
- O Next.js **repassa** para o backend (`rewrites` em `frontend/next.config.ts`).
- No **SSR**, o Next chama o backend direto via `BACKEND_URL` (`server-api.ts`).
- Cookies de sessão (`coopers_session`) funcionam na origem do frontend.

## Funcionalidades

| Área | Rotas | Descrição |
|------|-------|-----------|
| Landing | `/` | Hero, carrossel **Good Things**, formulário de contato |
| Auth | `/login`, `/signup` | Cadastro e login com JWT em cookie httpOnly |
| Senha | `/forgot-password`, `/reset-password` | Link por e-mail (Brevo), token válido por 1h |
| Tarefas | `/todos` | Colunas **To do** / **Done**, drag-and-drop, editar, excluir, limpar lista |

## Stack

| Camada | Tecnologia |
|--------|------------|
| Front-end | Next.js 15, React 19, TypeScript, CSS mobile-first |
| Back-end | Node.js 20+, Express, TypeScript |
| Banco | Prisma 5, **PostgreSQL** |
| Auth | JWT (`jose`) + bcrypt, cookie httpOnly |
| E-mail | [Brevo](https://developers.brevo.com/reference/send-transac-email) (contato + reset de senha) |
| UI tarefas | [@dnd-kit](https://dndkit.com/) (arrastar entre listas) |
| Deploy | [Vercel](https://vercel.com) (front) + [Render](https://render.com) (API + Postgres) |

## Estrutura de pastas

```
testeCooper/
├── package.json          # npm workspaces + scripts raiz
├── render.yaml           # Blueprint Render (API + PostgreSQL)
├── DEPLOY.md             # Guia deploy Vercel + Render
│
├── frontend/
│   ├── src/app/          # páginas (App Router): /, /login, /todos, …
│   ├── src/components/   # Hero, carrossel, AuthForm, TodoApp, …
│   ├── src/lib/          # fetch-api, server-api, client-error
│   ├── src/styles/       # CSS por feature (sem Tailwind)
│   ├── src/middleware.ts # proteção JWT em /todos
│   └── next.config.ts    # rewrites /api → backend
│
└── backend/
    ├── prisma/
    │   ├── schema.prisma # User, Todo, Post, PasswordResetToken
    │   └── seed.ts       # dados demo
    └── src/
        ├── index.ts      # Express
        ├── routes/       # auth, todos, posts, contact
        └── lib/          # prisma, auth, mail, brevo, validations
```

## API (backend)

| Método | Rota | Auth | Descrição |
|--------|------|------|-----------|
| GET | `/health` | — | Health check |
| GET | `/api/posts` | — | Posts do carrossel |
| POST | `/api/contact` | — | Formulário de contato → Brevo |
| POST | `/api/auth/register` | — | Cadastro |
| POST | `/api/auth/login` | — | Login |
| POST | `/api/auth/logout` | — | Logout |
| GET | `/api/auth/me` | cookie | Usuário da sessão |
| POST | `/api/auth/forgot-password` | — | Solicita reset por e-mail |
| POST | `/api/auth/reset-password` | — | Define nova senha com token |
| GET | `/api/todos` | cookie | Lista tarefas do usuário |
| POST | `/api/todos` | cookie | Cria tarefa |
| PATCH | `/api/todos/:id` | cookie | Atualiza tarefa |
| DELETE | `/api/todos/:id` | cookie | Remove tarefa |
| PUT | `/api/todos/reorder` | cookie | Reordena listas To do / Done |
| DELETE | `/api/todos/clear` | cookie | Remove todas de uma lista (`{ completed: boolean }`) |

## Instalação local

### 1. Dependências e env

```bash
npm install

cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

Use o **mesmo** `JWT_SECRET` em `backend/.env` e `frontend/.env.local`.

### 2. PostgreSQL

O projeto usa PostgreSQL (não SQLite). Escolha uma opção:

**Docker:**

```bash
docker run --name coopers-pg \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=coopers \
  -e POSTGRES_DB=coopers \
  -p 5432:5432 \
  -d postgres:16
```

Em `backend/.env`:

```env
DATABASE_URL="postgresql://postgres:coopers@localhost:5432/coopers"
```

**Alternativa:** [Neon](https://neon.tech) ou [Supabase](https://supabase.com) (URL externa no `DATABASE_URL`).

### 3. Banco e execução

```bash
npm run db:push    # cria/atualiza tabelas
npm run db:seed    # usuário demo + posts do carrossel
npm run dev        # frontend :3000 + backend :3001
```

Acesse [http://localhost:3000](http://localhost:3000).

> Com `npm run dev:frontend` sozinho, `/api` falha se o backend não estiver rodando.

### Comandos

| Comando | O que faz |
|---------|-----------|
| `npm run dev` | Sobe backend + frontend |
| `npm run dev:backend` | Só API em http://localhost:3001 |
| `npm run dev:frontend` | Só UI em http://localhost:3000 |
| `npm run build` | Build dos dois pacotes |
| `npm run db:push` | Sincroniza schema Prisma |
| `npm run db:seed` | Dados demo (requer Postgres acessível) |

## Credenciais demo

| Campo | Valor |
|-------|--------|
| E-mail | `demo@coopers.test` |
| Senha | `senha123` |

## Variáveis de ambiente

### Backend (`backend/.env`)

| Variável | Descrição |
|----------|-----------|
| `PORT` | Porta da API (padrão `3001`) |
| `DATABASE_URL` | Connection string PostgreSQL |
| `JWT_SECRET` | Secret para assinar o JWT (mín. 32 caracteres em produção) |
| `FRONTEND_URL` | Origem do front (CORS + link no e-mail de reset) |
| `NODE_ENV` | `development` ou `production` |
| `BREVO_API_KEY` | Chave API Brevo |
| `BREVO_SENDER_EMAIL` | Remetente verificado na Brevo |
| `BREVO_SENDER_NAME` | Nome do remetente |
| `CONTACT_TO` | Destinatário do formulário de contato |

### Frontend (`frontend/.env.local`)

| Variável | Descrição |
|----------|-----------|
| `BACKEND_URL` | URL da API (ex.: `http://localhost:3001`) |
| `JWT_SECRET` | **Mesmo valor** do backend (middleware `/todos`) |

> O remetente Brevo precisa estar verificado no painel da Brevo.

## Recuperação de senha

1. Em **Login**, clique em **Esqueceu a senha?** ou acesse `/forgot-password`.
2. Informe o e-mail cadastrado — a API sempre responde com a mesma mensagem (não revela se o e-mail existe).
3. Se houver conta, um e-mail é enviado via Brevo com link válido por **1 hora**.
4. O link abre `/reset-password?token=...` para definir a nova senha.

## Deploy (Vercel + Render)

Guia completo: **[DEPLOY.md](./DEPLOY.md)**

| Serviço | Pasta | Função |
|---------|-------|--------|
| **Vercel** | `frontend` | Next.js, proxy `/api` via `BACKEND_URL` |
| **Render** | `backend` | Express + PostgreSQL (`render.yaml` cria o banco) |

**Seed em produção** (sem shell no Postgres free): rode localmente apontando `DATABASE_URL` para a **External Database URL** do Render:

```bash
# backend/.env com URL externa do Render
npm run db:seed
```

## Layout Figma

[Coopers — Site para teste Front-End / Full-Stack](https://www.figma.com/design/OAMrciHo0uOf4H2cgg3MDm/Coopers---Site-para-teste-Front-End---Full-Stack?node-id=290-6333)
