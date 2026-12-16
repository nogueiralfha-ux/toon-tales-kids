# NOTES.md — DIÁRIO EDITORIAL & PIPELINE DE LIVROS v2
## Toon Tales Kids — Episódio 1: "A Criação"

---

## 1. Diagnóstico e Causa-Raiz dos Defeitos da v1

### 1.1 Glifos Corrompidos (Mojibake: Ø, ß, þ, Ø<ß, Ø=Ü)
- **Causa Raiz:** O gerador inicial utilizou `pdfkit` (Node.js) configurado com as fontes padrão PostScript 14 (`Helvetica` / `Helvetica-Bold`). Essas fontes nativas do PDF utilizam internamente a tabela de codificação `WinAnsiEncoding` (Latin-1/CP1252 de 8 bits).
- Ao receber caracteres Unicode multibyte (emojis como 💭 `U+1F4AD`, ✨ `U+2728`, ☀️ `U+2600`, 🍎 `U+1F34E`, 🎨 `U+1F3A8`, etc.), o motor serializou os bytes UTF-8 como caracteres ISO-8859-1 isolados, resultando em sequências visuais truncadas e corrompidas:
  - `U+1F4AD` (Pensamento) virou `Ø=Ü`
  - `U+2728` (Brilho) virou `þ`
  - `U+1F3A8` (Paleta) virou `Ø<ß`
- **Solução Técnica na v2:**
  - Migração para pipeline 100% Python (`reportlab` + `pymupdf` + `Pillow`).
  - Incorporação real de fonte TrueType Unicode (TTF) com *font subsetting*.
  - Eliminação de dependência de emojis de sistema para ícones essenciais.
  - Renderização de badges vetoriais nativos desenhados em código (balões de pergunta, estrelas douradas, lâmpadas de lição) diretamente via primitivas vetoriais (`Drawing`, `String`, `Polygon`, `Circle`).
  - **Resultado Garantido:** 0 glifos corrompidos.

### 1.2 Truncamento de Texto no Livro de Colorir
- **Causa Raiz:** No script original `generate_books.js`, o texto bíblico foi truncado programaticamente pela linha:
  `st.text.slice(0, 140) + '...'`
  Isso cortava palavras no meio da oração em todas as 13 páginas de conteúdo.
- **Solução Técnica na v2:**
  - Redação de síntese infantil completa em no máximo 2 a 3 linhas por página, com fechamento gramatical e sem reticências de corte.

### 1.3 Contagem de Páginas Prometida na Capa
- **Causa Raiz:** A capa afirmava "14 Desenhos Bíblicos com Linhas Grossas Prontos para Colorir!", mas o arquivo continha apenas a Capa + 13 páginas das cenas bíblicas.
- **Solução Técnica na v2:**
  - Inclusão da **Página 14 de Atividade Especial**: "Labirinto Bíblico: Ajude o Leãozinho da Criação a encontrar o Jardim do Éden", com contornos pretos K100 grossos para colorir e resolver, cumprindo rigorosamente a promessa da capa.
  - Inclusão de página formal de créditos editoriais (Ficha Catalográfica, ISBN, Direitos Autorais).
  - Inclusão de contracapa completa com sinopse comercial, indicação de faixa etária (3 a 8 anos) e QR Code geral da plataforma.

### 1.4 Qualidade do Line Art (P&B para Colorir)
- **Causa Raiz:** O filtro inicial utilizou `edgedetect` com curvas lineares simples sobre imagens renderizadas em 3D. Em elementos com texturas suaves ou iluminação difusa, as arestas ficaram finas demais (< 0.5 pt) e com ruído acinzentado, desaparecendo em testes de impressão comum.
- **Solução Técnica na v2:**
  - Pipeline de visão computacional em 5 estágios:
    1. Desruído bilateral (*Bilateral Filter*) para eliminar microtexturas de pele/folhagem preservando arestas duras.
    2. Realce de bordas laplaciano adaptativo + Canny binarizado.
    3. Dilatação morfológica com kernel elíptico (3x3 / 5x5) para encorpar contornos principais para **2.5–3.5 pt** e linhas internas para **1.5–2.0 pt**.
    4. Binarização estrita Otsu/Threshold K=100 (apenas `#000000` puro sobre `#FFFFFF` puro).
    5. Fechamento morfológico para eliminar linhas abertas.
  - Teste de redução a 50%: verificação de legibilidade visual antes da inclusão no PDF.

---

## 2. Padrões de Especificação Técnica

### 2.1 Versão PRINT (Impressão Gráfica / KDP)
- Formato: A4 Retrato (210 x 297 mm) para Colorir / A4 Paisagem (297 x 210 mm) para Ilustrado.
- Sangria (*Bleed*): 3 mm em todas as bordas.
- Margem de Segurança (*Safe Zone*): 10 mm interna.
- Resolução efetiva: >= 300 DPI em escala real 1:1.
- Cores: Conversão para CMYK (Perfil FOGRA39 / US Web Coated SWOP).
- Preto do Line Art: K = 100% puro (C:0 M:0 Y:0 K:100), sem preto composto rico para evitar registro fora de foco em gráficas.
- Padrão PDF: PDF/X-4 compatível com prepress profissional.

### 2.2 Versão DIGITAL
- Formato: RGB sRGB IEC61966-2.1.
- Peso: <= 25 MB por livro.
- Recursos: Marcadores (*Bookmarks / Outlines*) hierárquicos por cena, texto selecionável e pesquisável.
- QR Codes ativos apontando para as trilhas de áudio dramatizadas e canções.
