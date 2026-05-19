# Deploy — Vercel (frontend) + Render (backend)

Guia para publicar o Coopers com **Next.js na Vercel** e **API Express no Render**.

```
Usuário → https://seu-app.vercel.app
              ├─ páginas (Next.js)
              └─ /api/* → rewrite → https://coopers-api.onrender.com
```

---

## Pré-requisitos

- Conta [GitHub](https://github.com) com o código do projeto
- Conta [Render](https://render.com)
- Conta [Vercel](https://vercel.com)
- Chave API [Brevo](https://app.brevo.com/settings/keys/api) (e-mail de contato e recuperação de senha)

> **Banco:** o Render **não persiste SQLite**. O projeto usa **PostgreSQL** em produção.

---

## 1. Backend no Render

### Opção A — Blueprint (recomendado)

1. No Render: **New → Blueprint**
2. Conecte o repositório Git deste projeto
3. O arquivo [`render.yaml`](./render.yaml) cria:
   - banco PostgreSQL `coopers-db`
   - serviço web `coopers-api` (pasta `backend`)
4. Após o deploy, em **coopers-api → Environment**, defina manualmente:

| Variável | Valor |
|----------|--------|
| `FRONTEND_URL` | URL da Vercel (ex.: `https://coopers.vercel.app`) — **sem** barra no final |
| `BREVO_API_KEY` | sua chave Brevo |
| `BREVO_SENDER_EMAIL` | remetente verificado na Brevo |
| `BREVO_SENDER_NAME` | `Coopers` |
| `CONTACT_TO` | e-mail que recebe o formulário de contato |

5. Copie a URL pública da API (ex.: `https://coopers-api.onrender.com`)

6. **Seed (dados demo)** — no Render, abra **Shell** do serviço `coopers-api`:

```bash
npm run db:seed
```

### Opção B — Manual

1. **New → PostgreSQL** (free) → anote a **Internal Database URL**
2. **New → Web Service** → conecte o repo
3. Configuração:

| Campo | Valor |
|-------|--------|
| Root Directory | `backend` |
| Build Command | `NPM_CONFIG_PRODUCTION=false npm install && npx prisma generate && npm run build && npx prisma db push` |
| Start Command | `npm start` |
| Health Check Path | `/health` |

4. Variáveis de ambiente (mesma tabela da opção A + `DATABASE_URL` do Postgres)

---

## 2. Frontend na Vercel

1. [vercel.com/new](https://vercel.com/new) → importe o repositório
2. **Root Directory:** `frontend`
3. Framework: **Next.js** (detectado automaticamente)
4. Em **Settings → General**, ative:
   - **Include source files outside of the Root Directory in the Build Step** (monorepo)
5. **Environment Variables:**

| Variável | Valor |
|----------|--------|
| `BACKEND_URL` | URL do Render (ex.: `https://coopers-api.onrender.com`) — **sem** `/` no final |
| `JWT_SECRET` | **mesmo valor** do `JWT_SECRET` do Render |

6. Deploy

7. Volte ao **Render** e atualize `FRONTEND_URL` com a URL final da Vercel (ex.: `https://coopers-xxx.vercel.app`). Salve e aguarde o redeploy.

---

## 3. Desenvolvimento local (PostgreSQL)

Com o schema em PostgreSQL, use um banco local ou gratuito ([Neon](https://neon.tech), [Supabase](https://supabase.com)):

**`backend/.env`:**

```env
PORT=3001
FRONTEND_URL="http://localhost:3000"
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE"
JWT_SECRET="coopers-dev-secret-change-in-production-32chars"
BREVO_API_KEY="..."
BREVO_SENDER_EMAIL="..."
BREVO_SENDER_NAME="Coopers"
CONTACT_TO="..."
```

```bash
npm run db:push
npm run db:seed
npm run dev
```

---

## 4. Checklist pós-deploy

- [ ] `https://sua-api.onrender.com/health` retorna `{"ok":true}`
- [ ] Landing carrega posts no carrossel
- [ ] Login/cadastro em `/login` e `/signup`
- [ ] `/todos` protegido após login
- [ ] Formulário de contato envia e-mail (Brevo)
- [ ] Recuperação de senha (`/forgot-password`)

---

## Problemas comuns

| Sintoma | Solução |
|---------|---------|
| API 502 / timeout | Plano free do Render “dorme”; primeira requisição pode levar ~50s |
| Login não mantém sessão | `JWT_SECRET` igual nos dois; `FRONTEND_URL` = URL exata da Vercel |
| CORS | `FRONTEND_URL` no backend deve ser a origem do front (https) |
| Banco vazio | Rode `npm run db:seed` no Shell do Render |
| Imagens do carrossel | Rode seed; URLs Unsplash precisam estar acessíveis |

---

## Ordem recomendada

1. Deploy **Render** (API + Postgres) → anotar URL da API e `JWT_SECRET`
2. Deploy **Vercel** com `BACKEND_URL` e mesmo `JWT_SECRET`
3. Atualizar `FRONTEND_URL` no Render com a URL da Vercel
4. `db:seed` no Render
