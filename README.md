# Toon Tales Kids

Plataforma infantil de histórias bíblicas em áudio cinematográfico, animações em vídeo HD, livros ilustrados em PDF, quizzes interativos e Estúdio de Pintura em **Português, Inglês e Espanhol**.

- **Produção:** https://toon-tales-kids.vercel.app
- **Site Oficial / Planos:** `/`
- **App Streaming:** `/app`

---

## Documentação

- **[PRD.md](./PRD.md)** — Requisitos de produto, catálogo real, personas, planos Asaas e critérios de aceitação.
- **[DESIGN.md](./DESIGN.md)** — Design System unificado baseado em Yoto + Wonderbly (`#0E2921` / `#FAF5EC` / `#F2542D` e `Fraunces` + `DM Sans`).
- **[docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)** — Estrutura de pastas, rotas pré-renderizadas, Vercel Functions Asaas e pipeline de build.

---

## Stack Principal

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4, `lucide-react`
- **SEO & Prerender:** SSR build + pré-renderização estática de 56 rotas públicas (`scripts/prerender.mjs`)
- **Backend / Pagamentos:** Vercel Functions (`api/checkout.ts` e `api/webhooks/asaas.ts`) integradas à **Asaas API v3**
- **Banco & Mídia:** Supabase + Prisma PostgreSQL + Cloudflare R2

---

## Rodando Localmente

```bash
# 1. Instalar dependências
npm install

# 2. Copiar variáveis de ambiente e preencher conforme necessidade
cp .env.example .env

# 3. Iniciar servidor de desenvolvimento (porta 3000)
npm run dev

# 4. Verificar tipagem TypeScript
npm run lint

# 5. Gerar build de produção completo + pré-renderização das 56 rotas
npm run build
```

> **Nota sobre `/api/checkout` local:** `npm run dev` e `vite preview` servem apenas o frontend estático; para testar as Serverless Functions `/api/checkout` e `/api/webhooks/asaas` localmente use `npx vercel dev`, ou teste diretamente no deploy da Vercel.

---

## Variáveis de Ambiente (Vercel)

Consulte [`.env.example`](./.env.example). Em produção na Vercel configure:

| Variável | Descrição |
|---|---|
| `ASAAS_API_KEY` | Chave da API do Asaas (mantenha apenas no servidor, nunca com prefixo `VITE_`) |
| `ASAAS_ENV` | `sandbox` (padrão seguro) ou `production` |
| `ASAAS_WEBHOOK_TOKEN` | Token validado no header `asaas-access-token` em `POST /api/webhooks/asaas` |
| `VITE_SITE_URL` | Domínio canônico final (`https://toon-tales-kids.vercel.app`) |
| `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` | Credenciais públicas do cliente Supabase |
| `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` | Credenciais server-side usadas pelo webhook Asaas |
