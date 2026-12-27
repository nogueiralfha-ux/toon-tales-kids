-- Programa de Afiliados Fundadores - Toon Tales Kids
-- Execute este script uma vez no Supabase Dashboard -> SQL Editor.
-- Idempotente: pode ser re-executado sem erros.

CREATE TABLE IF NOT EXISTS public.affiliates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL CHECK (code ~ '^[A-Z0-9]{3,20}$'),
  name text NOT NULL,
  email text UNIQUE NOT NULL,
  whatsapp text NOT NULL,
  pix_key text NOT NULL,
  founder_slot integer UNIQUE CHECK (founder_slot IS NULL OR (founder_slot >= 1 AND founder_slot <= 50)),
  tier text NOT NULL DEFAULT 'semeador' CHECK (tier IN ('semeador', 'embaixador', 'fundador_elite')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.affiliate_commissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_id uuid NOT NULL REFERENCES public.affiliates(id) ON DELETE CASCADE,
  affiliate_code text NOT NULL,
  asaas_payment_id text UNIQUE NOT NULL,
  buyer_email text NOT NULL,
  plan_id text NOT NULL,
  gross_amount numeric(10, 2) NOT NULL,
  commission_rate numeric(5, 2) NOT NULL,
  commission_amount numeric(10, 2) NOT NULL,
  status text NOT NULL DEFAULT 'pending_d15' CHECK (status IN ('pending_d15', 'available', 'paid', 'reversed')),
  available_at timestamptz NOT NULL,
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_affiliate_commissions_affiliate_status
  ON public.affiliate_commissions (affiliate_id, status);

CREATE INDEX IF NOT EXISTS idx_affiliate_commissions_code
  ON public.affiliate_commissions (affiliate_code);

-- Seguranca: RLS ativado sem policies para anon/authenticated.
-- Apenas chamadas server-side com SUPABASE_SERVICE_ROLE_KEY acessam PII/PIX.
ALTER TABLE public.affiliates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_commissions ENABLE ROW LEVEL SECURITY;
