---
name: toon-tales-design-system
description: Sistema de design anti-vibecoding e padrões de engenharia frontend para o Toon Tales Kids (estética streaming escuro + 3% de identidade editorial infantil, componentes Rail/PosterCard, SEO técnico e performance). Use sempre que criar, revisar ou editar componentes de interface, rotas ou páginas públicas do projeto.
---

# Toon Tales Kids — Design System & Regras Anti-Vibecoding

Inspirado nas referências de engenharia de design da comunidade (`anthropics/skills/frontend-design`, `nextlevelbuilder/ui-ux-pro-max-skill` e `yasircs4/anti-vibecoded-ui`), adaptado para a identidade própria do **Toon Tales Kids**.

## 1. Direção Estética (Streaming + 3% Autoral)
- **Base editorial streaming:** fundo escuro de alta legibilidade (`#0B0B0F`), superfícies elevadas (`#16161D`, `#1E1E27`) e linhas finas de separação (`#2A2A35`). O foco é 100% nas capas e ilustrações das histórias.
- **3% de transformação autoral:** cantos de leitura/cartilha (`10px`, `--radius-card`), tipografia editorial expressiva nos títulos (`Fraunces`) combinada com corpo altamente legível para crianças e pais (`Nunito Sans`), e acento cromático quente:
  - Primário: **Coral editorial** (`#FF5A4E`) para ações principais (Assistir agora, CTAs).
  - Secundário / foco: **Âmbar quente** (`#FFB547`) para selos de temporada e anéis de foco (`:focus-visible`).

## 2. Tokens CSS (`src/index.css` `@theme`)
- `--color-ink`: `#0B0B0F` (fundo principal)
- `--color-surface`: `#16161D` (superfícies e modais)
- `--color-raised`: `#1E1E27` (hover e cartões elevados)
- `--color-line`: `#2A2A35` (bordas 1px)
- `--color-text`: `#F4F1EA` (texto principal cor papel)
- `--color-muted`: `#A8A6B3` (metadados e textos secundários)
- `--color-coral`: `#FF5A4E`
- `--color-amber`: `#FFB547`
- `--font-display`: `'Fraunces', Georgia, serif` (mantido também na classe `.font-brand`)
- `--font-sans`: `'Nunito Sans', system-ui, sans-serif`
- `--radius-card`: `10px`

## 3. Regras Anti-Vibecoding (Proibições Estritas)
1. **Zero emojis decorativos como ícones de UI:** nunca renderizar emojis soltos em títulos, chips ou botões. Usar `cleanLabel()` de `src/components/ui/label.ts` na exibição de rótulos do catálogo e ícones `lucide-react` quando necessário.
2. **Zero glassmorphism / gradientes decorativos / sombras coloridas:** proibido `backdrop-blur` em selos/cards, proibido texto em gradiente (`bg-clip-text text-transparent`), proibido `shadow-orange-*` ou `border-4` colorida. Gradiente só é permitido em overlay escuro sobre imagem para garantir contraste WCAG >= 4.5:1 do texto.
3. **Zero clichês de copy:** proibido texto genérico de IA ("Descubra um mundo mágico de possibilidades...", "Bem-vindo ao futuro..."). Usar português natural, direto e concreto sobre cada episódio, temporada e referência bíblica.
4. **Zero elementos de gamificação falsa no cabeçalho:** não exibir XP artificial fixo no navbar.
5. **Acessibilidade e movimento:** toda imagem informativa exige `alt` descritivo (decorativas `alt="" aria-hidden="true"`); respeitar `@media (prefers-reduced-motion: reduce)`; todo controle interativo precisa de `:focus-visible` visível em âmbar (`2px`).

## 4. Primitivas de Interface (`src/components/ui/`)
- **`Rail`**: trilho horizontal semântico (`<section aria-labelledby>` + `<h2>`), container `.rail` com `scroll-snap-type: x mandatory`, setas laterais `‹` / `›` apenas em telas `lg:` (rolagem por toque fluida no mobile).
- **`PosterCard`**: card de episódio (`16:9` para trilhos de temporada e `2:3` para pôsteres/Heróis da Fé), cantos `10px`, no máximo **um** selo discreto (`T{s} · E{n}`), hover suave via CSS (`scale-[1.04]`, sem `motion` no caminho crítico) revelando ações rápidas no desktop e mantendo legibilidade no mobile.
- **`Button`**: variantes `primary` (coral sólido), `secondary` (branco 12% translúcido), `ghost`.

## 5. Checklist Técnico Obrigatório (20 Itens)
1. Domínio centralizado via `VITE_SITE_URL` em `src/config/site.ts` (zero `.vercel.app` espalhado).
2. HTML inicial populado via pré-renderização estática por rota (`scripts/prerender.mjs`).
3. Página 404 dedicada (`NotFoundView` + `dist/404.html` sem rewrite catch-all).
4. Zero boilerplate (`package.json` nomeado, sem textos padrão de template).
5. `<title>` único por rota.
6. `<meta name="description">` único (120–160 caracteres) por rota.
7. Open Graph completo (`og:title`, `og:description`, `og:type`, `og:url`, `og:image` `1200x630` absoluta).
8. Schema.org JSON-LD (`WebSite`, `Organization`, `TVSeries`/`TVSeason`, `TVEpisode` + `AudioObject`/`VideoObject` reais).
9. Estritamente **1 `<h1>`** por rota (navbar usa `<span>`; trilhos `<h2>`; cards `<h3>`; modais `<h2>`).
10. Toda rota possui `<h1>` semanticamente relevante.
11. `<link rel="canonical">` absoluto por rota.
12. `/llms.txt` na raiz pública em Markdown limpo.
13. `robots.txt` permitindo buscadores e crawlers de IA (`GPTBot`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`).
14. Favicons próprios (`favicon.ico`, `favicon.svg`, `apple-touch-icon.png`).
15. `sitemap.xml` atualizado com as rotas públicas indexáveis.
16. `<html lang="pt-BR">`.
17. `alt` descritivo em todas as imagens de conteúdo.
18. `build.sourcemap: false` no Vite.
19. Zero erros ou avisos no console.
20. Code splitting (`episodeRegistry.ts` dinâmico para os 31 roteiros, `React.lazy` para views/modais secundários, imagens WebP otimizadas + `<picture>`).
