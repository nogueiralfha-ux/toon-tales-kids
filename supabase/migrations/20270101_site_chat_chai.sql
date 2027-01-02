-- Agente de Atendimento do Site — Chai (Toon Tales Kids)
-- Execute este script no Supabase Dashboard -> SQL Editor (ou via `supabase db push`).
-- Idempotente: pode ser re-executado sem erros.

CREATE TABLE IF NOT EXISTS public.site_conversas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text UNIQUE NOT NULL,
  historico jsonb NOT NULL DEFAULT '[]'::jsonb,
  precisa_humano boolean NOT NULL DEFAULT false,
  email_contato text,
  atualizado_em timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.site_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text NOT NULL,
  mensagem_recebida text NOT NULL,
  resposta_enviada text NOT NULL,
  transbordou boolean NOT NULL DEFAULT false,
  criado_em timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_site_conversas_precisa_humano
  ON public.site_conversas (precisa_humano, atualizado_em DESC);

CREATE INDEX IF NOT EXISTS idx_site_logs_session_criado_em
  ON public.site_logs (session_id, criado_em DESC);

CREATE INDEX IF NOT EXISTS idx_site_logs_criado_em
  ON public.site_logs (criado_em DESC);

-- Seguranca: RLS ativado sem policies para anon/authenticated.
-- Apenas a service role (Edge Functions server-side) pode acessar estas tabelas.
ALTER TABLE public.site_conversas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_logs ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.site_conversas FROM anon, authenticated;
REVOKE ALL ON TABLE public.site_logs FROM anon, authenticated;
