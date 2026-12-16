# PRD — Toon Tales Kids

**Versão:** 4.0  
**Status:** Produção (`https://toon-tales-kids.vercel.app`)  
**Público-alvo:** Famílias cristãs com crianças de 6 a 12 anos, pais, educadores e professores de Escola Bíblica.

---

## 1. Visão do Produto

O **Toon Tales Kids** substitui telas agitadas e algoritmos abertos por um catálogo bíblico fechado em áudio cinematográfico, vídeo HD, livros ilustrados em PDF e atividades para imprimir em casa.

O produto opera com **dois ambientes integrados, mas visualmente e funcionalmente distintos**:
1. **Site Oficial e Oferta (`/`):** apresenta a proposta pedagógica, permite testar uma prévia gratuita do áudio em 3 idiomas (`PT`, `EN`, `ES`) e conduz a família à assinatura segura via **Asaas API** (PIX, Cartão ou assinatura recorrente mensal).
2. **App de Streaming (`/app` e rotas internas):** plataforma estilo cinema/OTT para assistir às animações, ouvir os episódios com a tela desligada, usar o Modo Hora de Dormir, pintar no Estúdio de Pintura e gerenciar perfis infantis na Área dos Pais com PIN.

---

## 2. Escopo e Catálogo Real

| Módulo | Conteúdo em Produção | Origem dos Dados |
|---|---|---|
| **Temporadas Bíblicas** | 5 temporadas (*O Começo*, *Grandes Aventuras*, *Jesus*, *Igreja e Apóstolos*, *Heróis da Fé*) | `src/data/catalog.ts` |
| **Episódios** | 41 episódios catalogados (31 com roteiro teatral completo e quiz interativo) | `src/data/catalog.ts`, `src/data/episodeRegistry.ts` |
| **Personagens 3D** | 18 perfis ilustrados com biografia infantil e versículo-chave | `src/data/charactersData.ts` |
| **Idiomas (Trilíngue)** | Português (`pt`), Inglês (`en`) e Espanhol (`es`) em áudio e livros PDF | Supabase / Cloudflare R2 + `src/i18n/translations.ts` |
| **LabKids Ciências** | 30 aulas animadas de ciências em Português e Inglês + quizzes | `src/data/labKidsData.ts` |
| **Material Impresso** | Kit 100 Atividades Bíblicas A4, cadernos P&B para colorir e Estúdio de Pintura online | `public/activities/*`, `src/components/ColoringStudioModal.tsx` |

---

## 3. Personas e Fluxos Principais

### Pai ou Mãe (Comprador e Gestor — 28 a 45 anos)
- **Dor:** dificuldade em encontrar conteúdo bíblico infantil calmo, fiel às Escrituras e livre de propagandas ou recomendações imprevisíveis.
- **Fluxo:** entra em `/` -> ouve a prévia trilíngue gratuita -> avalia os 3 planos -> preenche nome, e-mail, WhatsApp e CPF/CNPJ -> paga via **Asaas** (PIX ou Cartão) -> recebe acesso imediato ao `/app`.

### Criança (Ouvinte/Espectadora — 6 a 12 anos)
- **Necessidade:** navegar facilmente por capas visuais grandes, ouvir histórias antes de dormir, responder quizzes bíblicos e colorir personagens.
- **Fluxo:** acessa `/app` diretamente (ou via PWA instalado em `/app`) -> continua de onde parou -> escolhe temporada ou personagem -> alterna entre áudio, vídeo HD, roteiro e quiz.

---

## 4. Planos, Preços e Regras de Cobrança (Asaas API)

Todos os preços são validados no servidor em `api/checkout.ts` (o cliente nunca define o valor cobrado):

| Plano (`planId`) | Modalidade Asaas | Preço BRL | Benefícios Principais |
|---|---|---|---|
| `pessoal_mensal` | Assinatura mensal (`/v3/subscriptions`) | **R$ 39,90/mês** | 1 perfil infantil, catálogo completo em Português, livros PDF e quizzes |
| `familiar_mensal` | Assinatura mensal (`/v3/subscriptions`) | **R$ 79,00/mês** | Até 3 perfis infantis, controle parental com PIN e catálogo em Português |
| `vitalicio` (Fundador Pioneiro) | Cobrança 3 anos (`/v3/payments`, até 12x) | **R$ 1.497,00** (ou 12x R$ 149,70) | Até 3 perfis por 3 anos, módulo trilíngue (`PT/EN/ES`), Temporada 5 e LabKids |
| `kit_atividades_100` | Cobrança avulsa (`/v3/payments`) | **R$ 27,90** | PDF A4 com 100 atividades bíblicas para imprimir |
| `labkids_unico` / `combo_labkids_unico` | Cobrança avulsa (`/v3/payments`) | **R$ 57,00** / **R$ 97,90** | Acesso dedicado às 30 aulas de ciências do LabKids |

### Segurança e Webhooks
- Chaves de API (`ASAAS_API_KEY`, `ASAAS_WEBHOOK_TOKEN`, `SUPABASE_SERVICE_ROLE_KEY`) permanecem **exclusivamente** em variáveis de ambiente server-side na Vercel.
- Webhooks recebidos em `POST /api/webhooks/asaas` validam o header `asaas-access-token` e processam `PAYMENT_CONFIRMED`, `PAYMENT_RECEIVED`, `PAYMENT_OVERDUE`, `PAYMENT_REFUNDED` e `SUBSCRIPTION_DELETED`.

---

## 5. Requisitos Não-Funcionais e Critérios de Aceite

1. **SEO & HTML Inicial Populado:** 56 rotas públicas pré-renderizadas no build (`scripts/prerender.mjs`), cada uma com exatamente 1 `<h1>`, `<title>` único, `<meta name="description">` de 120–160 caracteres, `<link rel="canonical">`, Open Graph (`1200x630`), JSON-LD, `robots.txt`, `sitemap.xml` e `llms.txt`.
2. **Performance Mobile & Bundle:** Zero chunks acima de `500 kB`; source maps desativados em produção (`build.sourcemap: false`); carregamento sob demanda dos 31 roteiros via `episodeRegistry.ts`.
3. **Responsividade e Acessibilidade:** Zero scroll horizontal de `375px` a `1440px`, barra móvel do `/app` fixada corretamente na base fora do `<header>`, suporte a teclado (`Escape`, `focus-visible`) e atributos `alt` em todas as imagens de conteúdo.
