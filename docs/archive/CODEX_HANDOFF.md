# HANDOFF COMPLETO — TOON TALES KIDS (PROJETO BÍBLICO MULTIMÍDIA)
**Para continuidade imediata no OpenAI Codex / Agente de IA**
**Data de Emissão:** 16 de Setembro de 2026  
**Status do Projeto:** Pipeline Homologado / Masters Travados / Auditoria Concluída / Pronto para Teste A/B de Identidade

---

## 1. VISÃO GERAL E IDENTIDADE DO PROJETO

> ### 👑 DEFINITIVE CHARACTER MASTER LOCK (SOURCE OF TRUTH SUPREMA)
> O proprietário do projeto homologou formalmente que existem **SOMENTE DUAS REFERÊNCIAS OFICIAIS** para todo o universo de Adão e Eva no TOON TALES KIDS:
> 1. **ADÃO:** ADAO ORIGINAL(1).jpg $\equiv$ EDITORIAL_LIBRARY\CHARACTERS\ADAM_CHARACTER_MASTER_GOLD_V1.jpg (Resolução: 768 × 1376)
> 2. **EVA:** EVA ORIGINAL(1).jpg $\equiv$ EDITORIAL_LIBRARY\CHARACTERS\EVE_CHARACTER_MASTER_GOLD_V1.jpg (Resolução: 768 × 1376)
> 
> **REGRA DE OURO:** É expressamente proibido utilizar qualquer crop anterior, rascunho antigo, teste experimental ou imagem aproximada. Toda geração futura de Character Identity deve utilizar **EXCLUSIVAMENTE** os arquivos originais acima.


> ### 🌟 REFERÊNCIA VISUAL SUPREMA HOMOLOGADA (GOLD DESIGN MASTER)
> **ssets/images/09_adao_eva.jpg** é a referência visual soberana escolhida pelo proprietário do projeto para Adão e Eva no Jardim do Éden.
> Todos os assets, crops e renders devem ser rigorosamente auditados em relação a este arquivo mestre.


O **Toon Tales Kids** é uma plataforma multimídia e franquia editorial de animação bíblica infantil premium, composta por:
1. **Episódios Animados ("Living Cinematic 3D"):**
   - Estética visual: Animação 3D estilizada de longa-metragem (nível Disney/Pixar contemporâneo).
   - Elementos obrigatórios: Iluminação volumétrica solar (god rays), atmosfera viva (vento nas folhas, água com reflexos cáusticos, fauna e flora dinâmicas), expressividade sutil dos personagens.
   - **PROIBIÇÃO ABSOLUTA:** Jamais utilizar fotorrealismo humano, atores reais, live-action ou estética hiper-realista.
2. **Franquia de Livros Infantis (KDP / Editorial):**
   - **Livros Ilustrados Coloridos:** Páginas no padrão 3D cinematográfico com diagramação editorial.
   - **Livros de Colorir:** Linhas pretas puras (K100, ~3pt), fundo 100% branco, sem cinzas, sem gradientes, áreas amplas para pintura infantil, preservando estritamente a anatomia e fisionomia dos personagens 3D.
3. **Episódio Piloto em Produção:** "A Criação do Mundo / Jardim do Éden".
   - Áudio Oficial Master: `assets\audio\mix_final.wav` (508,22 segundos = **8 minutos e 28 segundos**, 48 kHz estéreo 16-bit).
   - Roteiro e Cenas Mapeadas: `src\data\creationScript.ts` (12 a 13 sequências cinemáticas).

---

## 2. A REGRA DE OURO SUPREMA: CHARACTER IDENTITY LOCK

> ### ⚠️ LEI SUPREMA DO PROJETO
> **`PERSONAGEM MASTER → PERSONAGEM TRAVADO → CENAS CINEMATOGRÁFICAS LIVRES`**
> 
> `3D MODEL IS LOCKED. SCENE MASTER IS LOCKED. CAMERA MAY MOVE. POSE MAY MOVE. EXPRESSION MAY MOVE. ENVIRONMENT MAY MOVE. IDENTITY MAY NOT MOVE.`
> 
> **`REFERENCE IMAGE > TEXT DESCRIPTION`**

### O que NUNCA fazer:
- **NUNCA regerar o rosto do personagem a partir de descrições textuais** (ex: "homem com barba curta e cabelos ondulados"). Isso gera uma pessoa completamente diferente a cada frame (*facial identity drift*).
- **NUNCA usar imagens do livro de colorir (`adao e eva para colorir.png`) como referência para render 3D ou vídeo.** O livro de colorir é derivativo, nunca fonte de identidade.
- **NUNCA aplicar prompts fotorrealistas.**

### O fluxo obrigatório de geração:
$$\text{CANONICAL IMAGE} \longrightarrow \text{FACE CROP} \longrightarrow \text{CHARACTER REFERENCE (PuLID / InstantID)} \longrightarrow \text{CINEMATIC SHOT}$$

---

## 3. MAPEAMENTO DE PASTAS E ATIVOS CANÔNICOS OFICIAIS

### A. Caminho Físico no Windows
- **Diretório Raiz Real:**  
  `C:\Users\lucia\OneDrive\Área de Trabalho\TODAS AS PASTAS\PLATAFORMA TOON TALES KIS AUDIO BIBLICO`
- **Junction no Desktop (Atalho transparente de sistema criado para evitar erros de path):**  
  `C:\Users\lucia\OneDrive\Área de Trabalho\PLATAFORMA TOON TALES KIS AUDIO BIBLICO`
- *Nota de sintaxe:* Use sempre caminhos físicos padrão do Windows com barras invertidas `\` ou relativas ao projeto. **NUNCA** use `%20` em links de arquivos.

### B. Ativos Canônicos e Masters Físicos no Disco (NÃO MODIFICAR OU DELETAR)
Todos os arquivos abaixo estão fisicamente salvos, verificados e prontos para consumo:

| Ativo Master | Caminho Físico Relativo | Descrição e Propósito |
| :--- | :--- | :--- |
| **Adão — Canonical Face** | `EDITORIAL_LIBRARY\CHARACTERS\ADAO_CANONICAL_FACE_V1.png` | Crop facial 100% puro do Adão canônico para injeção via PuLID/InstantID |
| **Adão — Master 3D Gold** | `EDITORIAL_LIBRARY\CHARACTERS\ADAM_MASTER_OFFICIAL_GOLD_V1.png` | Close-up 3D oficial aprovado (barba curta marrom, olhos castanhos, túnica de folhas) |
| **Eva — Canonical Face** | `EDITORIAL_LIBRARY\CHARACTERS\EVA_CANONICAL_FACE_V1.png` | Crop facial 100% puro da Eva canônica para injeção via PuLID/InstantID |
| **Eva — Master 3D Gold** | `EDITORIAL_LIBRARY\CHARACTERS\EVE_MASTER_OFFICIAL_GOLD_V1.png` | Close-up 3D oficial aprovado (cabelos castanhos longos com flores, olhos avelã) |
| **Adão & Eva — Two-Shot** | `EDITORIAL_LIBRARY\CHARACTERS\ADAO_EVA_TWO_SHOT_MASTER_V1.png` | Plano médio canônico de Adão e Eva caminhando juntos no Éden |
| **Éden — Scene Master** | `EDITORIAL_LIBRARY\SCENE_MASTERS\EDEN_SCENE_MASTER_V1.png` | Cenário oficial do Jardim do Éden (luz dourada, cachoeira, folhagens tropicais) |
| **Quadro Fonte Original** | `CANONICAL_IMAGE_ADAO_E_EVA.png` | Frame master 1280x720 extraído do vídeo original `ADAO E EVA 1.mp4` |
| **Davi Jovem — Gold Reference**| `EDITORIAL_LIBRARY\CHARACTERS\DAVI_JOVEM_CHARACTER_LOCK_V1.0.png` | Referência Master travada para Davi Jovem (`DAVI.jpg`) |
| **Prancha de Homologação HD** | `COMPARACAO_IDENTIDADE_CANONICA_ADAO_EVA.png` e `.pdf` | Prancha de auditoria anatômica de 10 parâmetros comprovando fidelidade |
| **Contact Sheet do Piloto** | `CINEMATIC_CONTINUITY_CRIACAO_EDEN.png` e `.pdf` | Folha de continuidade cinematográfica oficial de 4 painéis |

---

## 4. AUDITORIA DE HARDWARE & DECISÃO ARQUITETURAL

Foi realizada auditoria física completa da máquina local (`lucia-PC`):
- **Processador (CPU):** Intel Core i3-3217U @ 1.80GHz (2 núcleos físicos, 4 threads lógicos).
- **Memória RAM:** 7,89 GB Total (apenas ~3,5 GB livres em idle).
- **Placa de Vídeo (GPU):** Intel HD Graphics 4000 (integrada; **0 MB VRAM dedicada**, **SEM NVIDIA**, **SEM CUDA**).
- **Armazenamento (Disco C:):** 222,86 GB Total, com **apenas ~4,7 GB livres (97,9% ocupado)**.
- **Modelos Locais:** Nenhum PyTorch, CUDA, ComfyUI, SDXL ou FLUX instalado.

### Veredito Técnico Inegociável:
> **É 100% IMPOSSÍVEL RODAR MODELOS GENERATIVOS LOCALMENTE.**  
> Qualquer tentativa de instalar ComfyUI, pesos de SDXL (6 GB+) ou FLUX (12 GB+) esgotará o disco rígido imediatamente e travará o sistema operacional.

### Arquitetura Obrigatória: CLOUD-ORCHESTRATED STUDIO
- **Máquina Local (PC):** Orquestradora leve. Roda scripts Python, manipula áudio com FFmpeg, gera PDFs com ReportLab, hospeda o app Vite/React e despacha chamadas para APIs Cloud.
- **Renderização e Vídeo (Cloud):** APIs serverless com GPUs NVIDIA H100 (fal.ai para geração com Identity Lock via PuLID; Kling AI / Hailuo Minimax para Image-to-Video).

---

## 5. TESTE CONTROLADO AUTORIZADO (PRÓXIMO PASSO NO CODEX)

O usuário autorizou formalmente um **TESTE CONTROLADO A/B DE IDENTIDADE** (estritamente 2 imagens, custo estimado de ~$0,06 / R$ 0,33).

### Parâmetros Estritos do Teste:
1. **NÃO gerar vídeos.**
2. **NÃO iniciar geração de episódios inteiros.**
3. **NÃO fazer geração em massa.**
4. **Candidatos em Teste:**
   - **TESTE A — `fal-ai/flux-pulid`:**
     - Endpoint: `fal-ai/flux-pulid`
     - Referência visual: `EDITORIAL_LIBRARY\CHARACTERS\ADAO_CANONICAL_FACE_V1.png`
     - `id_weight`: 1.0
     - Seed fixa: `42109`
     - Formato: `16:9`
     - Saída: `TEST_A_ADAO_FLUX_PULID.png`
   - **TESTE B — `fal-ai/pulid` (Modo Fidelity Multi-Referência):**
     - Endpoint: `fal-ai/pulid`
     - Referências visuais: Apenas os 3 arquivos oficiais de Adão (`ADAO_CANONICAL_FACE_V1.png`, `ADAM_MASTER_OFFICIAL_GOLD_V1.png`, crop de Adão do Two-Shot).
     - `mode`: `"fidelity"`
     - `id_scale`: 1.0
     - Seed fixa: `42109`
     - Formato: `16:9`
     - Saída: `TEST_B_ADAO_PULID_MULTIREF.png`
5. **Prompt Positivo Idêntico para Ambos:**
   ```text
   A cinematic medium shot of Adam in the Garden of Eden, 3/4 body angle, head gently turned looking sideways, Premium Biblical 3D Family Cinematic Animation, sophisticated stylized realism, warm natural golden sunlight, lush living Eden vegetation, atmospheric depth, volumetric light rays, friendly serene masculine expression, green leaf tunic, pristine animation feature-film quality, consistent character model.
   ```
6. **Prompt Negativo Idêntico para Ambos:**
   ```text
   photorealistic human, live action, photograph, real human pores, hyperrealistic adult, different person, different face, different hairstyle, different beard, elderly, child, facial identity drift, low quality, deformed, watermark, text, signature.
   ```
7. **Montagem da Prancha de Comparação:**
   - Montar lado a lado: `CANONICAL MASTER | TESTE A | TESTE B`.
   - Gerar PNG e PDF de auditoria.
   - **PARAR e aguardar aprovação visual humana.**

---

## 6. PRÉ-REQUISITO PARA O CODEX INICIAR
Para executar o teste de 2 imagens no fal.ai, a variável de ambiente `FAL_KEY` deve estar configurada.
1. O Codex deve verificar se `FAL_KEY` existe no arquivo `.env`.
2. Se não existir, deve solicitar ao usuário:
   > *"Por favor, forneça sua chave `FAL_KEY` da fal.ai para configurarmos no `.env` e dispararmos exclusivamente o teste A/B de 2 imagens aprovado (custo ~$0.06)."*

---

## 7. STACK TECNOLÓGICO DO PROJETO

- **Frontend / Aplicação:** React 19, Vite, TypeScript, Tailwind CSS, Lucide Icons.
- **Backend / Database:** Node.js, Express, Prisma ORM, Supabase, Cloudflare R2 (Object Storage).
- **Pipeline de Áudio & Vídeo:** Python 3.14, FFmpeg, Azure Speech (TTS Multilingual), PyDub, SoundFile.
- **Editorial & Livros KDP:** ReportLab (Geração de PDFs A4/KDP), Pillow (Processamento e Crops de Imagem), OpenCV (Inking e Line Art K100).
- **Scripts Principais no Repositório:**
  - `generate_creation_continuity_sheet.py`: Monta pranchas de contato e auditoria de continuidade.
  - `motor_line_art_profissional.py`: Gera traço preto puro K100 para os livros de colorir.
  - `gerar_padrao_ouro_pdf.py`: Compila livros e pranchas em PDF de alta resolução para impressão.
  - `mix_audio.py` / `mux.py`: Mixagem e sincronização do áudio final de 8m28s.

---

## 8. CHECKLIST DE BOAS-VINDAS PARA O CODEX

Ao iniciar este projeto no Codex, execute os seguintes passos mentais e práticos:
1. ✅ **Ler este arquivo `CODEX_HANDOFF.md`.**
2. ✅ **Confirmar a existência dos Masters:** `Test-Path "EDITORIAL_LIBRARY\CHARACTERS\ADAO_CANONICAL_FACE_V1.png"`.
3. ✅ **Nunca tentar instalar ComfyUI ou SDXL localmente.**
4. ✅ **Solicitar a `FAL_KEY` ao usuário caso ainda não esteja no `.env`.**
5. ✅ **Executar estritamente o Teste A/B de 2 imagens.**
6. ✅ **Gerar a prancha comparativa e aguardar a homologação do usuário.**



