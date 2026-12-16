# DESIGN SYSTEM — Toon Tales Kids

Sistema visual oficial do **Toon Tales Kids** unificando a página inicial (`/`) e a plataforma de streaming (`/app`).  
Fundamentado em referências reais de produtos líderes para infância e família:
- **Yoto** (`yotoplay.com`, identidade por **Pentagram**): acolhimento tátil livre de telas agitadas, laranja vibrante editorial como âncora de ação e evitação de pretos/cinzas clínicos.
- **Wonderbly** (`wonderbly.com`, **Lovework Studio** / Penguin Random House): estética de livro ilustrado vivo em papel quente, tipografia com personalidade literária e foco nas capas/personagens.
- **Headspace** (`headspace.com`): neutralidade quente (`off-white` e carvão suave) protegendo o conforto visual de pais e crianças.

---

## 1. Paleta de Cores Unificada (Modo Claro Editorial + Modo Cinema Floresta)

### Superfícies da Landing Page (`/`)
| Token | Hex | Aplicação |
|---|---|---|
| `--land-forest` | `#0E2921` | Fundo do **Hero Full-Div**, faixa de contraste e card destaque *Fundador Pioneiro* |
| `--land-forest-deep` | `#091C16` | **Rodapé Full-Div** e barra sticky após rolagem |
| `--land-parchment` | `#FAF5EC` | Fundo editorial principal (*Pergaminho Quente*) |
| `--land-ivory` | `#FFFDF9` | Cartões elevados (depoimentos, planos mensais, guias) |
| `--land-sand` | `#F1E9DC` | Blocos de destaque internos e faixas secundárias |
| `--land-border` | `#E4DAC8` | Bordas sutis de `1px` em cartões e divisórias |

### Superfícies do App Streaming (`/app`) — Mesmo Tema em Modo Noturno
| Token (`@theme`) | Hex | Aplicação |
|---|---|---|
| `--color-ink` | `#081813` | Fundo principal OLED *Verde-Floresta Noturno* (substitui preto clínico) |
| `--color-surface` | `#0E231C` | Superfícies de cards, modais e rodapé do App |
| `--color-raised` | `#153127` | Elementos elevados, hovers e botões secundários |
| `--color-line` | `rgba(250, 245, 236, 0.09)` | Divisórias suaves em tom pergaminho translúcido |

### Texto e Acentos Compartilhados (`/` e `/app`)
| Token | Hex | Aplicação e Contraste |
|---|---|---|
| `--land-ink` / `--color-text` (light / dark) | `#1C1917` / `#FAF5EC` | Tinta principal (*Carvão Espresso* no claro: `> 13:1`; *Pergaminho* no escuro: `> 14:1`) |
| `--land-muted` / `--color-muted` | `#57534E` / `#A9BDB5` | Textos de apoio e metadados (`> 6:1` WCAG AA) |
| `--color-coral` (`Yoto Orange`) | `#F2542D` (`hover: #D9421E`) | Botão CTA primário em formato pílula, marcadores de etapa e destaques |
| `--color-amber` (`Book Gold`) | `#D4942A` | Selos editoriais, estrelas, coroa do plano Fundador e referências bíblicas |
| `--land-sage` | `#2A6F5B` | Selos de confirmação, garantia e segurança infantil |

---

## 2. Tipografia

Carregada via Google Fonts em `index.html`:

1. **Display / Editorial (`Fraunces` — `opsz,wght@9..144,400..800;1,9..144,400`):**
   - Classe `.font-editorial` / `--font-display`.
   - Usada nos títulos principais (`<h1>`, `<h2>`, títulos dos episódios em destaque e citações de pais). Traz curvas orgânicas de livro infantil com autoridade editorial.
2. **Interface e Corpo (`DM Sans` — `wght@400;500;600;700`):**
   - Fonte padrão do `html` (`--font-sans`).
   - Leitura nítida em botões, formulários, preços, FAQ e controles do player.
3. **Wordmark (`Outfit` — `wght@700;800;900`):**
   - Classe `.font-wordmark`.
   - Reservada ao logotipo tipográfico monumental **`TOON TALES`** no Hero e ao cabeçalho da marca.

---

## 3. Arquitetura de Seções Full-Div e Responsividade

- **Hero Full-Div (`w-full min-h-[92vh] sm:min-h-[96vh]`):** cobre 100% da largura da tela sem bordas externas, com enquadramento de personagens 3D preservando rostos (`object-[50%_16%]` / `object-cover`), gradiente Verde-Floresta `#0E2921` garantindo leitura do `<h1>` branco e CTA único em pílula `#F2542D`.
- **Rodapé Full-Div (`w-full bg-[#091C16]`):** cobre 100% da largura da tela em grade de 4 colunas (`Marca & Missão`, `App Streaming`, `Assinatura & Planos`, `Suporte & WhatsApp`) + barra legal inferior sem limites estreitos que quebrem o fundo.
- **Breakpoints validados:** `375×812` (mobile), `768×1024` (tablet), `1024×768` (laptop) e `1440×900` (desktop), com zero scroll horizontal (`scrollWidth <= innerWidth`).
- **Barra móvel no App (`/app`):** renderizada fora da tag `<header>` (irmã no DOM) para impedir que `backdrop-blur` crie containing block e prenda a barra inferior no topo em telas `< 1024px`.

---

## 4. Regras Anti-Vibecoding Obrigatórias

1. **Zero emojis e zero ícones genéricos:** usar ícones autorais SVG multi-tom em `src/components/icons/BrandIcons.tsx` (`EditorialAudioWaveIcon`, `StorybookOpenIcon`, `FounderCrownEmblem`, `ParentalShieldEmblem`, `TrilingualGlobeEmblem`, `LabKidsBeakerEmblem`, `ColoringPaletteEmblem`, `BedtimeMoonEmblem`) combinados com `@phosphor-icons/react` (`weight="duotone"` / `"fill"` / `"bold"`).
2. **Sem falsas urgências:** nada de notificações fictícias de compra ou contadores regressivos falsos.
3. **Enquadramento humano:** retratos de personagens usam `object-cover` alinhado ao terço superior (`object-[50%_18%]`) para nunca cortar o topo da cabeça.
4. **Hovers estáveis:** transições em cor/borda/imagem interna (`duration-200`) sem deslocar cards vizinhos.
5. **Acessibilidade:** todo modal usa `role="dialog"`, `aria-modal="true"`, fechamento por `Escape` e botão fechar com `aria-label`.
