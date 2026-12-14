---
name: toon-tales-design-system
description: Sistema de design cinematográfico anti-IA-slop e padrões frontend para o Toon Tales Kids (baseado em ui-ux-pro-max Video Streaming/OTT + identidade infantil, edge-to-edge full-bleed hero, trilhos com setas sobrepostas, SEO técnico e performance). Use sempre que criar, revisar ou editar componentes de interface, rotas ou páginas públicas do projeto.
---

# Toon Tales Kids — Design System Streaming Cinema (V2)

Consolidado a partir de `.agent/skills/ui-ux-pro-max` (`Video Streaming/OTT` + `Dark Mode OLED` + `Geometric Modern Outfit / Plus Jakarta Sans`) e regras anti-vibecoding / anti-IA-slop.

## 1. Direção Estética (Streaming Cinema + 3% Autoral)
- **Minimize chrome:** eliminar caixas cinzas com bordas pesadas em volta de botões, cards e seções. Deixar a arte 3D respirar com sombras reais (`shadow-[0_12px_32px_rgba(0,0,0,0.6)]`) e divisores quase imperceptíveis (`rgba(255,255,255,0.08)`).
- **Hero Full-Bleed Edge-to-Edge:** sem margens nem container encaixotado na home; a arte vai até o topo por trás da navbar flutuante transparente e desvanece na esquerda e na base (`#09090D`), com a primeira fileira de trilhos subindo suavemente sobre a base (`-mt-14`).
- **Enquadramento de personagens:** usar `object-[center_18%]` em retratos, pôsteres e hero para nunca cortar a cabeça ou olhos dos personagens 3D.
- **Tipografia streaming moderna:** `Outfit` (700/800/900, `tracking-[-0.03em]`) para títulos de exibição + `Plus Jakarta Sans` (400/500/600/700) para interface e leitura infantil.
- **3% de identidade autoral:** acento coral cinematográfico `#FF4D42` e dourado quente `#F5B749`, com CTA principal do hero em branco sólido (`#FFFFFF` sobre `#09090D`) estilo streaming e ritmo variado entre trilhos (Continue Ouvindo widescreen com barra inferior, Top 5 numerado vazado, Temporadas 16:9, Heróis da Fé 2:3, Personagens).

## 2. Tokens CSS (`src/index.css` `@theme`)
- `--color-ink`: `#09090D` (fundo cinema OLED)
- `--color-surface`: `#13131A` (superfícies elevadas e modais)
- `--color-raised`: `#1C1C26` (hover e estados elevados)
- `--color-line`: `rgba(255, 255, 255, 0.08)` (divisores sutis)
- `--color-text`: `#F8FAFC`
- `--color-muted`: `#9CA3AF`
- `--color-coral`: `#FF4D42`
- `--color-amber`: `#F5B749`
- `--font-display`: `'Outfit', system-ui, sans-serif` (também aplicado em `.font-brand`)
- `--font-sans`: `'Plus Jakarta Sans', system-ui, sans-serif`
- `--radius-card`: `8px`

## 3. Regras Anti-IA-Slop
1. **Zero emojis como ícones de UI:** usar `lucide-react` e `cleanLabel()`.
2. **Hover estável (regra ui-ux-pro-max):** aplicar zoom suave (`scale-105`) na **imagem interna** + `ring-white/80` no card, evitando shifts de layout entre cards vizinhos.
3. **Sem bordas cinzas em tudo:** cards de pôster/temporada/personagem usam contraste de sombra e superfície, não caixas cinzas com `border-slate-700`.
4. **Zero clichês de copy ou XP falso:** texto direto em português natural.
5. **Acessibilidade & SEO:** `1 <h1>` por rota, `alt` descritivo em todas as imagens de conteúdo, `:focus-visible` em âmbar, `prefers-reduced-motion`, prerender + `404.html` + `sitemap.xml` + `robots.txt` + `/llms.txt`, `sourcemap: false`, bundle inicial `< 250 KB gzip`.
