# EDITORIAL VISUAL BIBLE — TOON TALES KIDS
## Pipeline Editorial Integrado à Visual Bible Cinematográfica
### STATUS: PRODUCTION LOCK V1.0 — 15/09/2026

> **Integrado com:** `VISUAL_BIBLE.md` (Production Lock V1.0)
> Todos os personagens, cenários e padrões visuais definidos
> na VISUAL_BIBLE.md aplicam-se integralmente aos produtos editoriais.

---

## MISSÃO EDITORIAL

Quando uma família assistir ao episódio e depois abrir o livro, deverá pensar:

> *"É O MESMO MUNDO E SÃO OS MESMOS PERSONAGENS."*

O livro não é um produto visual separado.
**Ele é uma EXTENSÃO EDITORIAL DO FILME.**

---

## 1. PRODUTOS POR EPISÓDIO

Cada episódio aprovado origina automaticamente:

| # | Produto | Status Piloto |
|---|---|---|
| 1 | Episódio em Vídeo | ✅ Pipeline existente |
| 2 | Livro Ilustrado Colorido | 🔄 Pipeline editorial |
| 3 | Livro para Colorir P&B | 🔄 Pipeline editorial |
| 4 | Capa Colorida | 🔄 Pipeline editorial |
| 5 | Contracapa | 🔄 Pipeline editorial |
| 6 | Assets Promocionais | 🔄 Fase 2 |

---

## 2. REGRA ABSOLUTA DE CONSISTÊNCIA

**NÃO criar personagens diferentes para os livros.**

Usar exatamente os CHARACTER MASTER aprovados na VISUAL_BIBLE.md:

- `ADAM_MASTER` — PRODUCTION LOCK V1.0
- `EVE_MASTER` — PRODUCTION LOCK V1.0
- `EDEN_MASTER` — PRODUCTION LOCK V1.0

A criança deve reconhecer imediatamente:

```
VÍDEO → LIVRO ILUSTRADO → LIVRO PARA COLORIR
         (mesmo personagem em todos os produtos)
```

---

## 3. PADRÃO DAS ILUSTRAÇÕES COLORIDAS

**PREMIUM BIBLICAL 3D FAMILY CINEMATIC ILLUSTRATION**

Cada ilustração colorida deve parecer **um frame premium de um filme de animação.**

### Características obrigatórias
- Personagens 3D estilizados high-end (padrão ToonBee aprovado)
- Rostos expressivos com identidade consistente
- Cabelos detalhados
- Tecidos com textura
- Ambientes ricos e profundos
- Composição cinematográfica
- Cinematic depth of field
- Luz volumétrica solar natural
- Iluminação global natural
- Perspectiva atmosférica
- Separação foreground / midground / background
- Cores ricas mas controladas
- Qualidade editorial profissional de livros infantis

### NÃO deve parecer
- ❌ Imagem genérica de IA
- ❌ Clipart
- ❌ Ilustração plana
- ❌ Render plástico
- ❌ Videogame
- ❌ Ilustração infantil barata

---

## 4. SISTEMA DE SCENE MASTERS

Para cada cena importante criar um **SCENE_MASTER**:

### Estrutura do Scene Master

```
SCENE_MASTER_ID: CRI_[CENA]_[SEQ]_[VERSÃO]
Exemplos:
  CRI_EDEN_001_COLOR_MASTER
  CRI_CRIACAO_LUZ_001_COLOR_MASTER
  CRI_ADAO_EVA_001_COLOR_MASTER
```

### Campos obrigatórios por Scene Master

| Campo | Descrição |
|---|---|
| `PAGE_ID` | Identificador único da página |
| `SCENE_ID` | Referência à cena do roteiro |
| `STORY_BEAT` | Momento narrativo que representa |
| `CHARACTERS` | Personagens presentes |
| `LOCATION` | Cenário/ambiente |
| `ACTION` | O que está acontecendo |
| `EMOTION` | Emoção dominante |
| `CAMERA` | Tipo de plano |
| `COMPOSITION` | Descrição da composição |
| `TEXT_SAFE_AREA` | Onde o texto pode ser colocado |
| `BLEED_SAFE_AREA` | Margem de sangria |
| `IMPORTANCE` | ESSENTIAL / SUPPORTING / OPTIONAL |

### Derivações do Scene Master

O mesmo Scene Master gera:
1. **VIDEO SHOT** — Frame de referência para o vídeo
2. **ILLUSTRATED BOOK** — Arte colorida para o livro
3. **COLORING BOOK** — Arte P&B para colorir
4. **PROMOTIONAL CARD** — Asset de marketing

---

## 5. COMPOSIÇÃO EDITORIAL

**NÃO gerar imagens aleatórias para depois encaixar nas páginas.**

Antes de cada geração, definir o layout completo da página.

### Regras de composição

- **Text Safe Area:** Mínimo 15mm das bordas para texto
- **Bleed:** 3mm além das bordas de corte
- **Safe Margin:** 10mm do corte para elementos importantes
- **Dobra central (spread):** Nenhum rosto ou elemento crítico a ±20mm da dobra

---

## 6. ESTRUTURA DOS LIVROS

### Determinação do número de páginas

**NÃO usar número fixo de cenas para todos os episódios.**

```
Episódio simples:    10–12 cenas ilustradas
Episódio médio:      12–16 cenas ilustradas
Episódio complexo:   16–20+ cenas ilustradas
```

### Story Coverage Check — Obrigatório antes da produção

| Campo | Descrição |
|---|---|
| SCENE | Identificador |
| STORY_EVENT | Acontecimento narrativo |
| IMPORTANCE | ESSENTIAL / SUPPORTING / OPTIONAL |
| COLOR_PAGE | Sim/Não |
| COLORING_PAGE | Sim/Não |
| DOUBLE_PAGE | Sim/Não |
| STATUS | Pendente / Em produção / Aprovado |

**Regra:** TODOS os eventos ESSENTIAL devem ter cobertura editorial.

### Double-Page Spread

Permitir quando a cena tiver grande escala:
- Criação do mundo
- Arca de Noé / Mar Vermelho
- Jericó / Golias
- Nascimento de Jesus
- Ressurreição

Nessas cenas: composição específica para spread, sem elementos críticos na dobra.

---

## 7. LIVRO ILUSTRADO

### Estrutura por episódio

```
CAPA
  +
PÁGINAS INICIAIS (apresentação do cenário)
  +
CENAS PRINCIPAIS (todas as ESSENTIAL + SUPPORTING selecionadas)
  +
PÁGINA DE LIÇÃO / REFLEXÃO
  +
PÁGINA FINAL (personagens + encerramento)
  +
CONTRACAPA
```

### Regra narrativa

O livro deve contar a história **completa** e poder ser **compreendido sem assistir ao vídeo.**

Auditoria obrigatória antes de exportar:
- [ ] Todos os acontecimentos essenciais presentes?
- [ ] Sem salto narrativo?
- [ ] Sem cena importante ausente?
- [ ] Cronologia correta?
- [ ] Compreensível sem o vídeo?

---

## 8. CAPA COLORIDA

### Requisitos obrigatórios

- Qualidade **SUPERIOR** às páginas internas
- Composição cinematográfica específica (não um frame do livro)
- Personagem/herói principal claramente identificável
- Forte ponto focal
- Expressão emocional clara
- Profundidade e iluminação cinematográfica
- Área limpa superior para título
- Boa leitura em thumbnail (miniatura de 200×280px)

### Regra de texto

**Gerar arte SEM TEXTO.**

Adicionar depois (via motor editorial):
- Logo Toon Tales Kids
- Título do episódio
- Volume/número
- Selo (ex: "Áudio Bíblico")
- Faixa etária

---

## 9. CONTRACAPA

### Estrutura

- Composição relacionada à capa, mais tranquila
- Menos elementos que a capa
- Área limpa reservada para:
  - Sinopse (máximo 3 linhas)
  - Faixa etária recomendada
  - Logo
  - Site / QR Code
  - Informações editoriais

**Regra:** Nenhum elemento importante atrás do texto.

---

## 10. LIVRO PARA COLORIR — PADRÃO P&B

### IMPORTANT: NÃO converter automaticamente

**PROIBIDO:**
- ❌ Converter imagem colorida para grayscale
- ❌ Usar edge detection como produto final
- ❌ Usar filtros automáticos
- ❌ Screenshot em P&B

**OBRIGATÓRIO:**
- ✅ Reinterpretar a mesma cena como desenho profissional
- ✅ Criar LINE ART específico
- ✅ Simplificar cenário mantendo essência
- ✅ Ampliar áreas disponíveis para colorir

### Padrão PROFESSIONAL CHILDREN'S COLORING BOOK LINE ART

| Propriedade | Especificação |
|---|---|
| Fundo | Branco puro — `#FFFFFF` |
| Contornos | Preto sólido — K100 |
| Contorno externo | 2.5–3.5 pt |
| Linhas internas | 1.5–2.0 pt |
| Estilo | Linhas limpas e suaves |
| Detalhes | Simplificados (não fotográfico) |
| Áreas de colorir | Grandes e abertas |

### PROIBIDO no P&B

- ❌ Cinza (qualquer tom)
- ❌ Sombras preenchidas
- ❌ Gradientes
- ❌ Hachuras
- ❌ Textura fotográfica
- ❌ Shading 3D
- ❌ Detalhes minúsculos
- ❌ Linhas sujas ou quebradas
- ❌ Ruído de fundo

### Consistência Colorido → P&B

**Preservar no P&B:**
- Mesmo personagem e rosto reconhecível
- Mesmo cabelo (silhueta)
- Mesma roupa (simplificada)
- Mesma ação
- Mesmo contexto narrativo

**Simplificar:**
- Cenário (reduzir complexidade)
- Exemplo: Éden com 500 folhas → Éden com árvore + rio + flores + pássaros

---

## 11. TIPOGRAFIA

### Famílias aprovadas

| Uso | Família |
|---|---|
| Display / Título | 1 família display (sans-serif arredondada, amigável) |
| Texto / Corpo | 1 família de leitura (legível, boa altura-x) |

### Requisitos obrigatórios

- Suporte completo a **português brasileiro**
- Acentuação correta: á ã â é ê í ó ô õ ú ç
- Fontes **embedded** no PDF
- **ZERO glifos corrompidos**

### Tamanhos recomendados (A4)

| Elemento | Tamanho |
|---|---|
| Título da página | 18–24pt |
| Texto narrado | 14–16pt |
| Subtítulo / label | 12–14pt |
| Versículo | 11–13pt |
| Rodapé | 8–9pt |

---

## 12. RESOLUÇÃO PARA IMPRESSÃO

| Formato | DPI mínimo |
|---|---|
| Miolo (A4) | 300 DPI |
| Capa | 300–350 DPI |
| Impressão doméstica | 150 DPI aceitável |

**Regra:** NÃO usar screenshot do vídeo como arte final se resolução for insuficiente.
Frames do vídeo podem ser usados como:
- Referência de composição
- Referência de personagem
- Referência de iluminação
- Referência de cena

Para impressão: gerar STILL MASTER específico em alta resolução.

---

## 13. QC — ILUSTRAÇÃO COLORIDA

Verificar antes de aceitar cada ilustração:

| Critério | Nota mínima |
|---|---|
| Face Consistency | 9.0/10 |
| Hand Quality | 8.5/10 |
| Anatomy | 8.5/10 |
| Character Identity | 9.0/10 |
| Costume | 8.5/10 |
| Lighting | 8.5/10 |
| Composition | 8.5/10 |
| Image Resolution | 8.5/10 |
| AI Artifacts | 9.0/10 |
| **Commercial Quality** | **8.5/10** |

---

## 14. QC — LIVRO PARA COLORIR

| Critério | Verificação |
|---|---|
| White Background | Branco puro? |
| Black Lines | K100 sólido? |
| Line Thickness | 2.0-3.5pt externo? |
| Closed Contours | Sem contornos abertos? |
| No Grayscale | Zero cinza? |
| No Shadow | Sem sombras preenchidas? |
| No Noise | Background limpo? |
| Character Recognition | Personagem reconhecível? |
| Print Legibility | Legível em impressora doméstica? |
| Coloring Space | Áreas adequadas para colorir? |

**Nota mínima geral: 8.5/10**

**Teste de impressão obrigatório:** Se linhas importantes desaparecerem em impressora doméstica → REPROVAR.

---

## 15. ESTRUTURA DE ARQUIVOS — BIBLIOTECA EDITORIAL

```
/EDITORIAL_LIBRARY/
├── CHARACTERS/
│   ├── ADAM_MASTER_ref.jpg
│   ├── EVE_MASTER_ref.jpg
│   └── character_sheets/
├── SCENE_MASTERS/
│   └── [episodio]/
│       ├── CRI_EDEN_001_scene_master.json
│       └── ...
├── COLOR_ILLUSTRATIONS/
│   └── [episodio]/
│       ├── capa.png
│       ├── p01_cena01.png
│       └── ...
├── COLORING_LINE_ART/
│   └── [episodio]/
│       ├── p01_cena01_pb.png
│       └── ...
├── COVERS/
│   └── [episodio]_capa_sem_texto.png
├── BACK_COVERS/
│   └── [episodio]_contracapa_sem_texto.png
├── LAYOUTS/
│   ├── template_livro_ilustrado.pdf
│   └── template_livro_colorir.pdf
├── PRINT_MASTERS/
│   └── [episodio]/
├── PDF_EXPORT/
│   └── [episodio]/
│       ├── Livro_Ilustrado_[ep]_PRINT.pdf
│       ├── Livro_Ilustrado_[ep]_DIGITAL.pdf
│       ├── Livro_Colorir_[ep]_PRINT.pdf
│       └── Livro_Colorir_[ep]_DIGITAL.pdf
└── QC/
    └── [episodio]_qc_report.md
```

---

## 16. DIAGRAMAÇÃO — PADRÃO DA COLEÇÃO

### Tamanho da página

| Especificação | Valor |
|---|---|
| Formato | A4 (210×297mm) ou 8.5×11" |
| Sangria (bleed) | 3mm em todos os lados |
| Margem segura | 10mm do corte |
| Text safe area | 15mm das bordas |

### Grid

| Elemento | Especificação |
|---|---|
| Colunas | 12 colunas |
| Margens laterais | 15mm |
| Margem superior | 12mm |
| Margem inferior | 15mm (para paginação) |
| Área de imagem | Variável conforme layout |

### Elementos fixos

- Logo Toon Tales Kids (posição definida por template)
- Número da página (rodapé central)
- Nome do episódio (cabeçalho ou rodapé)

---

## 17. PILOTO EDITORIAL — A CRIAÇÃO

### Objetivo do piloto

Validar qualidade visual antes de expandir para o livro completo.

### Deliverables do piloto

| Item | Descrição | Status |
|---|---|---|
| 1 | Capa colorida (arte sem texto) | ⏳ |
| 2 | Página ilustrada colorida #1 | ⏳ |
| 3 | Página ilustrada colorida #2 | ⏳ |
| 4 | Página P&B correspondente #1 | ⏳ |
| 5 | Página P&B correspondente #2 | ⏳ |
| 6 | Contracapa (arte sem texto) | ⏳ |

### Story Coverage Check — A CRIAÇÃO (análise completa abaixo)

Ver seção 18.

---

## 18. STORY COVERAGE CHECK — A CRIAÇÃO (Ep. 01)

**Baseado na narração completa (narracao.srt)**

| ID | Evento Narrativo | Importância | Pág. Color | Pág. P&B | Spread | Status |
|---|---|---|---|---|---|---|
| CRI-00 | Abertura — apresentação do narrador | SUPPORTING | Não | Não | Não | ⏳ |
| CRI-01 | O mundo antes da criação — escuridão e vazio | ESSENTIAL | Sim | Sim | Não | ⏳ |
| CRI-02 | **"Haja luz!"** — 1º dia | ESSENTIAL | Sim | Sim | Não | ⏳ |
| CRI-03 | Separação das águas — firmamento — 2º dia | ESSENTIAL | Sim | Sim | Não | ⏳ |
| CRI-04 | Terra seca aparece — 3º dia (início) | ESSENTIAL | Sim | Sim | Não | ⏳ |
| CRI-05 | **Vegetação nasce** — árvores, flores, sementes — 3º dia | ESSENTIAL | Sim | Sim | **Sim** | ⏳ |
| CRI-06 | Sol, Lua e estrelas — 4º dia | ESSENTIAL | Sim | Sim | Não | ⏳ |
| CRI-07 | **Peixes e aves** — 5º dia | ESSENTIAL | Sim | Sim | **Sim** | ⏳ |
| CRI-08 | **Animais terrestres** — leões, girafas, coelhos — 6º dia | ESSENTIAL | Sim | Sim | **Sim** | ⏳ |
| CRI-09 | **Criação de Adão** — pó da terra, fôlego de vida | ESSENTIAL | Sim | Sim | Não | ⏳ |
| CRI-10 | **Criação de Eva** — companheira | ESSENTIAL | Sim | Sim | Não | ⏳ |
| CRI-11 | **Adão e Eva no Jardim do Éden** — alegria e amizade | ESSENTIAL | Sim | Sim | **Sim** | ⏳ |
| CRI-12 | Deus vê que era muito bom | ESSENTIAL | Sim | Sim | Não | ⏳ |
| CRI-13 | **7º dia — Descanso** | ESSENTIAL | Sim | Sim | Não | ⏳ |
| CRI-14 | Lição — cuidar da criação | SUPPORTING | Sim | Sim | Não | ⏳ |
| CRI-15 | Encerramento e convite próximo episódio | OPTIONAL | Não | Não | Não | ⏳ |

**Total de páginas ilustradas previstas:** 14–16 cenas + capa + contracapa
**Eventos ESSENTIAL:** 13 — todos com cobertura garantida
**Spreads planejados:** 4 (vegetação, peixes/aves, animais, Adão+Eva no Éden)

---

## 19. GERAÇÃO DE IMAGENS — REGRAS

### Textos nas imagens
**NUNCA** pedir ao modelo para escrever:
- ❌ Título
- ❌ Versículo
- ❌ Pergunta
- ❌ Nome de personagem
- ❌ Número de página

Todos os textos são adicionados pelo motor editorial (ReportLab/Python).

### Prompts de geração

Cada imagem usa obrigatoriamente:
1. Referência ao CHARACTER MASTER (Adam / Eve)
2. Referência ao EDEN_MASTER (quando aplicável)
3. Referência ao estilo ToonBee aprovado
4. Descrição do SCENE MASTER correspondente
5. `no text, no watermark, no UI elements`

---

## 20. GATE DE QUALIDADE DO PILOTO

Para aprovação do piloto editorial e início do livro completo:

| Critério | Mínimo |
|---|---|
| Consistência de Adão (Color) | ≥ 9.0/10 |
| Consistência de Eva (Color) | ≥ 9.0/10 |
| Consistência Colorido→P&B | ≥ 8.5/10 |
| Qualidade da Capa | ≥ 9.0/10 |
| Qualidade Linha P&B | ≥ 8.5/10 |
| Impressão doméstica OK | SIM |
| Texto PT-BR sem erros | SIM |
| Qualidade comercial geral | ≥ 8.5/10 |

---

*Documento criado: 15/09/2026*
*Integrado com: VISUAL_BIBLE.md PRODUCTION LOCK V1.0*
*Próxima atualização: Após aprovação do piloto editorial*
