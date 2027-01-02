-- Meta Conversions API (CAPI) Purchase idempotencia, auditoria sem PII e atribuicao tecnica
-- Execute este script no Supabase Dashboard -> SQL Editor.
-- Idempotente: pode ser re-executado sem erros.

CREATE TABLE IF NOT EXISTS public.meta_capi_purchase_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id text UNIQUE NOT NULL,
  event_id text NOT NULL,
  event_name text NOT NULL DEFAULT 'Purchase',
  asaas_event text NOT NULL,
  plan_id text NOT NULL,
  value numeric(10, 2) NOT NULL,
  currency text NOT NULL DEFAULT 'BRL',
  status text NOT NULL DEFAULT 'processing'
    CHECK (status IN ('processing', 'sent', 'error', 'skipped_no_token')),
  action_source text NOT NULL DEFAULT 'website',
  included_hashed_pii boolean NOT NULL DEFAULT false,
  meta_http_status integer,
  meta_events_received integer,
  meta_fbtrace_id text,
  error_summary text,
  attempts integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  sent_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_meta_capi_purchase_logs_status_updated
  ON public.meta_capi_purchase_logs (status, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_meta_capi_purchase_logs_created_at
  ON public.meta_capi_purchase_logs (created_at DESC);

CREATE TABLE IF NOT EXISTS public.checkout_attribution (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id text UNIQUE,
  subscription_id text,
  plan_id text NOT NULL,
  fbp text,
  fbc text,
  client_user_agent text,
  event_source_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_checkout_attribution_subscription_id
  ON public.checkout_attribution (subscription_id)
  WHERE subscription_id IS NOT NULL;

-- Seguranca: RLS ativado sem policies para anon/authenticated.
-- Apenas chamadas server-side com SUPABASE_SERVICE_ROLE_KEY acessam estas tabelas.
ALTER TABLE public.meta_capi_purchase_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.checkout_attribution ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.meta_capi_purchase_logs FROM anon, authenticated;
REVOKE ALL ON TABLE public.checkout_attribution FROM anon, authenticated;
