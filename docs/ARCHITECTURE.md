# Arquitetura Técnica — Toon Tales Kids

## 1. Visão Geral das Pastas

```text
.
├── api/                         # Vercel Serverless Functions (Node runtime)
│   ├── checkout.ts              # POST /api/checkout — cria cliente e cobrança/assinatura Asaas
│   └── webhooks/
│       └── asaas.ts             # POST /api/webhooks/asaas — recebe eventos PAYMENT_CONFIRMED / REFUNDED
├── docs/                        # Documentação técnica e arquivos históricos
│   ├── ARCHITECTURE.md          # Este documento
│   └── archive/                 # Documentos legados de produção e bíblias visuais antigas
├── local-media/                 # Mídias locais de produção (ignorado pelo Git)
├── prisma/                      # Schema Prisma PostgreSQL (Supabase)
├── public/                      # Assets estáticos servidos na raiz (WebP, OG, PWA, PDFs/MP4 locais)
├── scripts/                     # Scripts oficiais de build e assets
│   ├── generate-assets.mjs      # Gera favicons, ícones PWA, og/*.jpg e characters/*.webp
│   └── prerender.mjs            # Pré-renderiza 56 rotas SSR + 404.html, sitemap.xml, robots.txt, llms.txt
├── src/
│   ├── components/              # Componentes React (Landing, App Netflix, Player, Modais)
│   ├── config/                  # Configurações públicas (site.ts, checkoutConfig.ts)
│   ├── contexts/                # Contextos globais (LanguageContext)
│   ├── data/                    # Catálogo, personagens, LabKids e 31 roteiros lazy-loaded
│   ├── i18n/                    # Traduções PT / EN / ES
│   ├── lib/                     # Utilitários (router.ts, useDocumentHead.ts, supabaseClient.ts)
│   ├── prerender/               # Entrada SSR usada em npm run build
│   ├── seo/                     # Geradores JSON-LD Schema.org
│   ├── services/                # Serviços cliente (asaasApiService.ts, authService.ts, audioEngine.ts...)
│   ├── App.tsx                  # Roteador cliente e shell principal
│   └── index.css                # Tailwind v4 + tokens unificados Yoto & Wonderbly
├── tools/
│   └── production-scripts/      # Scripts utilitários históricos de geração de mídia
├── DESIGN.md                    # Design System oficial
├── PRD.md                       # Documento de Requisitos do Produto
├── README.md                    # Guia rápido de desenvolvimento e deploy
└── vercel.json                  # Redirects 308, cleanUrls e headers de cache/segurança
```

---

## 2. Roteamento (`/` vs `/app`) e Pré-renderização

O aplicativo usa roteamento estático pré-renderizado no build + SPA fallback para sessões autenticadas:

| Rota | Visão (`NavTab`) | Canonical | Comportamento |
|---|---|---|---|
| `/` | `landing` | `https://toon-tales-kids.vercel.app/` | Site Oficial e Landing Page de Vendas |
| `/app` | `dashboard` | `https://toon-tales-kids.vercel.app/app` | App de Streaming Netflix-style (`start_url` do PWA) |
| `/catalogo` | `catalog` | `/catalogo` | Catálogo completo por categorias |
| `/temporadas` e `/temporadas/:id` | `seasons` | `/temporadas/:id` | 5 temporadas bíblicas |
| `/episodio/:id` | `dashboard` + modal | `/episodio/:id` | Deep link de episódio com JSON-LD `TVEpisode` |
| `/personagens` | `characters` | `/personagens` | Galeria dos 18 personagens |
| `/herois-da-fe` | `heroes` | `/herois-da-fe` | Temporada 5 |
| `/labkids` / `/labkids-vendas` / `/labkids-en` | LabKids | Respectivos | Canal de ciências |
| `/obrigado` | `thankyou` | `/obrigado` (`noindex`) | Confirmação pós-checkout |
| `/vendas` | Redirect `308` | `/` | Redirect permanente para a raiz |
| `/dashboard`, `/plataforma` | Redirect `308` | `/app` | Redirect permanente para o App |

---

## 3. Pipeline de Build (`npm run build`)

1. `vite build`: gera bundle de produção sem source maps (`sourcemap: false`), com React e index divididos e os 31 roteiros separados por chunk dinâmico em `src/data/episodeRegistry.ts`.
2. `vite build --ssr src/prerender/entry.tsx --outDir dist-ssr`: compila o renderizador SSR.
3. `node scripts/prerender.mjs`: gera `dist/<rota>/index.html` para 56 rotas públicas validando estritamente `1 <h1>`, `description` entre `120` e `160` caracteres, `<link rel="canonical">` absoluto e títulos únicos, além de `404.html`, `sitemap.xml`, `robots.txt` e `llms.txt`.

---

## 4. Integração Asaas (`api/checkout.ts` e `api/webhooks/asaas.ts`)

- **Checkout (`POST /api/checkout`):** recebe dados do pagador e `planId`, resolve o preço autoritativo no servidor, cria/localiza o cliente em `POST /v3/customers`, cria assinatura mensal em `POST /v3/subscriptions` (ou cobrança/parcelamento em `POST /v3/payments`) e devolve a URL oficial `invoiceUrl` do Asaas.
- **Ambiente:** usa `https://api-sandbox.asaas.com/v3` por padrão (`ASAAS_ENV !== 'production'`). Basta definir `ASAAS_API_KEY` e `ASAAS_ENV=production` na Vercel para operar ao vivo.
- **Webhook (`POST /api/webhooks/asaas`):** valida o header `asaas-access-token` com `ASAAS_WEBHOOK_TOKEN` e registra eventos no Supabase se `SUPABASE_SERVICE_ROLE_KEY` estiver configurada.
