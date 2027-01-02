# Guia de Configuração, Deploy e Testes — Agente Chai (Chat do Site)

Agente de atendimento automático **Chai** para o site **Toon Tales Kids** (`https://toontaleskids.com.br` e `/app`), rodando em **Supabase Edge Functions** com **Google Gemini**.

> **Nenhuma alteração foi feita em `whatsapp-webhook` nem nos recursos existentes da plataforma.** Apenas os arquivos novos listados abaixo foram criados e o componente flutuante foi montado de forma isolada em `src/App.tsx`.

---

## 1. Arquivos criados e alterados

| Arquivo | Status | Função |
| --- | --- | --- |
| `supabase/migrations/20270101_site_chat_chai.sql` | Novo | Cria as tabelas `site_conversas` e `site_logs`, índices (incluindo rate limit por hora) e RLS restrito à `service_role`. |
| `supabase/functions/chat-site/prompt.ts` | Novo | Base de conhecimento oficial do Chai (verbatim) e mensagens fixas de transbordo, limite e erro. |
| `supabase/functions/chat-site/logic.ts` | Novo | CORS restrito (`toontaleskids.com.br` e `www`), validação de `session_id`/mensagem/e-mail, horário de São Paulo, sanitização de dados sensíveis, parse de `[HUMANO]` e corte do histórico. |
| `supabase/functions/chat-site/index.ts` | Novo | Edge Function `POST /functions/v1/chat-site` com rate limit (30 msgs/hora/sessão), memória (20 msgs), transbordo persistente e chamada segura ao Gemini. |
| `src/components/ChaiSiteChat.tsx` | Novo | Widget flutuante (`"Fale com o Chai 🦁"`), responsivo no celular, com botões rápidos, persistência em `localStorage`, coleta de e-mail no transbordo e aviso discreto de segurança. |
| `src/App.tsx` | Montagem mínima | Lazy import e renderização de `<ChaiSiteChat />` na página de venda e no `/app`. |
| `docs/agente-chat-site-chai-setup.md` | Novo | Este guia passo a passo. |

> ⚠️ **Status atual:** nenhum SQL foi executado no Supabase e nenhum deploy foi feito. Tudo está salvo localmente aguardando sua revisão e OK.

---

## 2. Criar as tabelas no Supabase (SQL)

1. Acesse o **Supabase Dashboard** do projeto **Toon Tales Kids** (`bbynuvgtwurpygjjyucv`).
2. No menu lateral, abra **SQL Editor** → **New query**.
3. Copie todo o conteúdo de `supabase/migrations/20270101_site_chat_chai.sql` e clique em **Run**.
4. Confirme em **Table Editor** que as tabelas `site_conversas` e `site_logs` aparecem com **RLS enabled** (cadeado ativo) e sem policies públicas.

> O script é idempotente: pode ser executado novamente sem erro.

---

## 3. Variáveis de ambiente (Secrets)

As chaves ficam apenas nos **Secrets** do Supabase (nunca no front-end).

### Onde conferir
**Supabase Dashboard** → **Project Settings** → **Edge Functions** → **Secrets** (ou menu **Edge Functions** → **Secrets**).

| Variável | Obrigatória | Observação |
| --- | --- | --- |
| `GEMINI_API_KEY` | Sim | **Já cadastrada** para o agente de WhatsApp — reaproveitada automaticamente. |
| `GEMINI_MODEL` | Não | Padrão: `gemini-3.5-flash-lite`. Só defina se quiser trocar de modelo. |
| `SUPPORT_WHATSAPP_DISPLAY` | Não | Padrão: `(16) 99732-7255`. |
| `SUPPORT_WHATSAPP_URL` | Não | Padrão: `https://wa.me/5516997327255`. |
| `CHAT_SITE_EXTRA_ORIGINS` | Não | Apenas se quiser liberar uma origem extra de staging (separada por vírgula). Em produção, mantenha vazio para aceitar somente `https://toontaleskids.com.br` e `https://www.toontaleskids.com.br`. |

> `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` são injetadas automaticamente pelo Supabase nas Edge Functions.

### Variável opcional no front-end (Vercel)
- `VITE_CHAT_SITE_URL`: opcional. Se não for definida, o componente usa `VITE_SUPABASE_URL + /functions/v1/chat-site` (ou diretamente `https://bbynuvgtwurpygjjyucv.supabase.co/functions/v1/chat-site`).

---

## 4. Deploy da Edge Function `chat-site`

No terminal (PowerShell), dentro da pasta do projeto:

```powershell
# 1. Login (se ainda não estiver autenticado)
npx supabase login

# 2. Garantir que o projeto está vinculado (bbynuvgtwurpygjjyucv)
npx supabase link --project-ref bbynuvgtwurpygjjyucv

# 3. Publicar SOMENTE a nova função chat-site (não mexe em whatsapp-webhook)
npx supabase functions deploy chat-site --no-verify-jwt
```

> **Por que `--no-verify-jwt` é necessário?**
> Visitantes anônimos da página de vendas (`/`) não têm JWT de usuário logado. A proteção do endpoint é feita por:
> - CORS restrito a `https://toontaleskids.com.br` e `https://www.toontaleskids.com.br`
> - Validação estrita de `session_id` e limite de **1.000 caracteres** por mensagem
> - Rate limit de **30 mensagens por sessão por hora**
> - Sanitização de números de cartão (Luhn), CVV e senhas antes de salvar ou enviar à IA

Endpoint publicado:
```text
https://bbynuvgtwurpygjjyucv.supabase.co/functions/v1/chat-site
```

---

## 5. Deploy do front-end (site)

Depois de aprovar o código e subir a Edge Function:

1. Faça commit e push das alterações (conforme seu fluxo atual para a Vercel publicar `toontaleskids.com.br`).
2. A Vercel executará `npm run build` automaticamente e disponibilizará o botão **"Fale com o Chai 🦁"** na página inicial (`/`) e nas telas do `/app`.

---

## 6. Passo a passo para testar no site publicado

### Teste 1 — Planos e persistência ao recarregar
1. Abra `https://toontaleskids.com.br`.
2. Clique no botão **"Fale com o Chai 🦁"** no canto inferior direito.
3. Confirme que aparecem a saudação inicial, os 4 botões rápidos e o aviso discreto: `"Atendente virtual. Não envie senha nem dados de cartão por aqui."`.
4. Clique em **"Quais são os planos?"** (ou digite a pergunta).
5. **Esperado:** aparece `"Chai está digitando..."` e depois a resposta com os 3 planos (R$ 39,90, R$ 79,00 e Plano Fundador R$ 1.497,00 / 12x de R$ 149,70).
6. Recarregue a página (`F5`) e abra o chat novamente.
7. **Esperado:** a conversa continua na mesma sessão (`localStorage`).

### Teste 2 — Transbordo para humano e coleta de e-mail
1. No chat, envie: `quero cancelar`.
2. **Esperado:**
   - O Chai responde usando a frase de passagem para a equipe (**sem** aparecer `[HUMANO]`).
   - Se for entre **20h e 8h**, avisa que a equipe responde a partir das **8h**.
   - Aparece o campo para deixar o e-mail de retorno + botão do WhatsApp `(16) 99732-7255`.
3. Digite um e-mail de teste e clique em **Enviar**.
4. **Esperado:** o e-mail é salvo em `site_conversas.email_contato` e o chat confirma o registro.
5. Envie outra mensagem qualquer (ex.: `oi?`).
6. **Esperado:** o backend **não** chama mais a IA e devolve sempre a mensagem fixa de passagem com WhatsApp e horário (8h às 20h).

### Teste 3 — Conferir tabelas no Supabase
1. Acesse **Supabase Dashboard** → **Table Editor**.
2. Em **`site_conversas`**: confira `session_id`, `historico` (até 20 mensagens), `precisa_humano = true`, `email_contato` e `atualizado_em`.
3. Em **`site_logs`**: confira cada troca (`mensagem_recebida`, `resposta_enviada`, `transbordou`, `criado_em`).

### Teste 4 — Teste de CORS e validação via PowerShell
```powershell
# Origem autorizada (deve retornar 200 e header Access-Control-Allow-Origin)
curl.exe -i -X POST "https://bbynuvgtwurpygjjyucv.supabase.co/functions/v1/chat-site" `
  -H "Origin: https://toontaleskids.com.br" `
  -H "Content-Type: application/json" `
  -d "{\"session_id\":\"teste_cors_123456\",\"mensagem\":\"Quais sao os planos?\"}"

# Origem não autorizada (deve retornar 403 sem Access-Control-Allow-Origin)
curl.exe -i -X POST "https://bbynuvgtwurpygjjyucv.supabase.co/functions/v1/chat-site" `
  -H "Origin: https://evil.example" `
  -H "Content-Type: application/json" `
  -d "{\"session_id\":\"teste_cors_123456\",\"mensagem\":\"oi\"}"
```
