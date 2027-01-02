interface ApiRequest {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

interface ServerPlanSpec {
  id: string;
  name: string;
  value: number;
  mode: 'subscription' | 'payment';
  maxInstallments?: number;
}

// Tabela autoritativa server-side (nunca confia no preço enviado pelo navegador)
const SERVER_PLANS: Record<string, ServerPlanSpec> = {
  pessoal_mensal: {
    id: 'pessoal_mensal',
    name: 'Toon Tales Kids - Plano Pessoal Mensal (1 Filho)',
    value: 39.9,
    mode: 'subscription',
  },
  pessoal_anual: {
    id: 'pessoal_anual',
    name: 'Toon Tales Kids - Combo VIP Anual Pessoal (1 Filho)',
    value: 598.8,
    mode: 'payment',
    maxInstallments: 12,
  },
  familiar_mensal: {
    id: 'familiar_mensal',
    name: 'Toon Tales Kids - Plano Familiar Mensal (Até 3 Filhos)',
    value: 79.0,
    mode: 'subscription',
  },
  familiar_anual: {
    id: 'familiar_anual',
    name: 'Toon Tales Kids - Combo VIP Anual Familiar (3 Filhos)',
    value: 1164.0,
    mode: 'payment',
    maxInstallments: 12,
  },
  vitalicio: {
    id: 'vitalicio',
    name: 'Toon Tales Kids - Plano Fundador Pioneiro (3 Anos)',
    value: 1497.0,
    mode: 'payment',
    maxInstallments: 12,
  },
  kit_atividades_100: {
    id: 'kit_atividades_100',
    name: 'Kit 100 Atividades Bíblicas para Imprimir (A4)',
    value: 27.9,
    mode: 'payment',
    maxInstallments: 3,
  },
  labkids_unico: {
    id: 'labkids_unico',
    name: 'LabKids Ciências - Acesso Completo (30 Aulas)',
    value: 57.0,
    mode: 'payment',
    maxInstallments: 6,
  },
  combo_labkids_unico: {
    id: 'combo_labkids_unico',
    name: 'Combo LabKids Ciências + Histórias Bíblicas',
    value: 97.9,
    mode: 'payment',
    maxInstallments: 10,
  },
};

function sanitizeDigits(value: unknown): string {
  return typeof value === 'string' ? value.replace(/\D/g, '') : '';
}

function sanitizeAffiliateCode(value: unknown): string {
  if (typeof value !== 'string') return '';
  const cleaned = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 20);
  return /^[A-Z0-9]{3,20}$/.test(cleaned) ? cleaned : '';
}

export function buildExternalReference(
  planId: string,
  email: string,
  affiliateCode: string
): string {
  const fullPayload = affiliateCode
    ? { planId, email, ref: affiliateCode }
    : { planId, email };
  const fullJson = JSON.stringify(fullPayload);
  if (fullJson.length <= 100) return fullJson;

  // Chaves compactas mantendo JSON sempre válido e <= 100 caracteres (limite Asaas)
  const compactBase = affiliateCode ? { p: planId, e: '', r: affiliateCode } : { p: planId, e: '' };
  const overhead = JSON.stringify(compactBase).length;
  const maxEmailLen = Math.max(0, 100 - overhead);
  compactBase.e = email.slice(0, maxEmailLen);
  return JSON.stringify(compactBase);
}

function getHeaderValue(
  headers: Record<string, string | string[] | undefined> | undefined,
  name: string
): string {
  if (!headers) return '';
  const direct = headers[name] ?? headers[name.toLowerCase()];
  if (Array.isArray(direct)) return direct[0] || '';
  return direct || '';
}

function sanitizeOptionalMetaToken(value: unknown, maxLen = 250): string | null {
  if (typeof value !== 'string') return null;
  const cleaned = value.trim();
  if (!cleaned || cleaned.length > maxLen) return null;
  if (!/^[a-zA-Z0-9._-]+$/.test(cleaned)) return null;
  return cleaned;
}

function sanitizeEventSourceUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const cleaned = value.trim();
  if (!cleaned || cleaned.length > 500) return null;
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    // Remove query string para nunca gravar dados pessoais acidentais na URL
    return `${parsed.origin}${parsed.pathname}`.slice(0, 500);
  } catch {
    return null;
  }
}

async function saveCheckoutAttribution(params: {
  paymentId?: string | null;
  subscriptionId?: string | null;
  planId: string;
  fbp: string | null;
  fbc: string | null;
  clientUserAgent: string | null;
  eventSourceUrl: string | null;
}): Promise<void> {
  const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').replace(
    /\/$/,
    ''
  );
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!supabaseUrl || !serviceKey) return;
  if (!params.paymentId && !params.subscriptionId) return;
  if (!params.fbp && !params.fbc && !params.clientUserAgent && !params.eventSourceUrl) return;

  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/checkout_attribution`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify({
        payment_id: params.paymentId || null,
        subscription_id: params.subscriptionId || null,
        plan_id: params.planId,
        fbp: params.fbp,
        fbc: params.fbc,
        client_user_agent: params.clientUserAgent,
        event_source_url: params.eventSourceUrl,
      }),
    });
    if (!res.ok) {
      console.warn('[Checkout] Nao foi possivel salvar atribuicao tecnica:', res.status);
    }
  } catch (err) {
    console.warn(
      '[Checkout] Erro ao salvar atribuicao tecnica:',
      err instanceof Error ? err.message : String(err)
    );
  }
}

function getDueDateIso(daysAhead = 2): string {
  const date = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);
  return date.toISOString().slice(0, 10);
}

async function asaasFetch<T>(
  baseUrl: string,
  apiKey: string,
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      access_token: apiKey,
      ...(options.headers || {}),
    },
  });

  const data = (await response.json().catch(() => ({}))) as T & {
    errors?: Array<{ description?: string }>;
  };

  if (!response.ok) {
    const errMsg =
      data?.errors?.map((e) => e.description).filter(Boolean).join('; ') ||
      `Asaas HTTP ${response.status}`;
    throw new Error(errMsg);
  }

  return data;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Método não permitido. Use POST.' });
  }

  let body: Record<string, unknown>;
  try {
    body = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {}) as Record<
      string,
      unknown
    >;
  } catch {
    return res.status(400).json({ ok: false, error: 'Payload JSON inválido.' });
  }

  const planId = typeof body.planId === 'string' ? body.planId : 'vitalicio';
  const plan = SERVER_PLANS[planId];
  if (!plan) {
    return res.status(400).json({ ok: false, error: 'Plano inválido.' });
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const phone = sanitizeDigits(body.phone);
  const cpfCnpj = sanitizeDigits(body.cpfCnpj);
  const affiliateCode = sanitizeAffiliateCode(body.affiliateCode);
  const billingTypeRaw = typeof body.billingType === 'string' ? body.billingType.toUpperCase() : 'UNDEFINED';
  const billingType = ['PIX', 'CREDIT_CARD', 'BOLETO', 'UNDEFINED'].includes(billingTypeRaw)
    ? billingTypeRaw
    : 'UNDEFINED';
  const fbp = sanitizeOptionalMetaToken(body.fbp);
  const fbc = sanitizeOptionalMetaToken(body.fbc);
  const eventSourceUrl = sanitizeEventSourceUrl(body.eventSourceUrl);
  const rawUserAgent = getHeaderValue(req.headers, 'user-agent').trim();
  const clientUserAgent = rawUserAgent ? rawUserAgent.slice(0, 500) : null;

  if (!name || !email.includes('@')) {
    return res.status(400).json({ ok: false, error: 'Nome e e-mail válidos são obrigatórios.' });
  }

  const env = process.env.ASAAS_ENV === 'production' ? 'production' : 'sandbox';
  const apiKey = (process.env.ASAAS_API_KEY || '').trim();

  if (!apiKey) {
    return res.status(200).json({
      ok: true,
      mode: 'sandbox_unconfigured',
      env,
      checkoutUrl: null,
      planId: plan.id,
      value: plan.value,
      message:
        'Integração Asaas pronta em modo sandbox. Defina ASAAS_API_KEY na Vercel para gerar o link real de pagamento.',
    });
  }

  if (cpfCnpj.length !== 11 && cpfCnpj.length !== 14) {
    return res.status(400).json({
      ok: false,
      error: 'Informe um CPF (11 dígitos) ou CNPJ (14 dígitos) válido para emissão no Asaas.',
    });
  }

  const baseUrl =
    env === 'production' ? 'https://api.asaas.com/v3' : 'https://api-sandbox.asaas.com/v3';

  try {
    // 1. Localizar ou criar cliente no Asaas
    const existing = await asaasFetch<{ data?: Array<{ id: string }> }>(
      baseUrl,
      apiKey,
      `/customers?email=${encodeURIComponent(email)}`
    );

    let customerId = existing.data?.[0]?.id;
    if (!customerId) {
      const created = await asaasFetch<{ id: string }>(baseUrl, apiKey, '/customers', {
        method: 'POST',
        body: JSON.stringify({
          name,
          email,
          cpfCnpj,
          mobilePhone: phone || undefined,
          notificationDisabled: false,
        }),
      });
      customerId = created.id;
    }

    const externalReference = buildExternalReference(plan.id, email, affiliateCode);
    const siteUrl = (process.env.VITE_SITE_URL || 'https://toontaleskids.com.br').replace(
      /\/$/,
      ''
    );

    if (plan.mode === 'subscription') {
      const subscription = await asaasFetch<{ id: string; status: string }>(
        baseUrl,
        apiKey,
        '/subscriptions',
        {
          method: 'POST',
          body: JSON.stringify({
            customer: customerId,
            billingType,
            value: plan.value,
            nextDueDate: getDueDateIso(1),
            cycle: 'MONTHLY',
            description: plan.name,
            externalReference,
          }),
        }
      );

      // Buscar primeira cobrança gerada pela assinatura para obter invoiceUrl
      const subPayments = await asaasFetch<{
        data?: Array<{ id: string; invoiceUrl?: string; status?: string }>;
      }>(baseUrl, apiKey, `/subscriptions/${subscription.id}/payments`);

      const firstPayment = subPayments.data?.[0];
      await saveCheckoutAttribution({
        paymentId: firstPayment?.id || null,
        subscriptionId: subscription.id,
        planId: plan.id,
        fbp,
        fbc,
        clientUserAgent,
        eventSourceUrl,
      });

      return res.status(200).json({
        ok: true,
        mode: env,
        subscriptionId: subscription.id,
        paymentId: firstPayment?.id || null,
        checkoutUrl: firstPayment?.invoiceUrl || null,
        status: firstPayment?.status || subscription.status,
      });
    }

    const paymentBasePayload = {
      customer: customerId,
      billingType,
      value: plan.value,
      dueDate: getDueDateIso(2),
      description: plan.name,
      externalReference,
      installmentCount: billingType === 'CREDIT_CARD' ? plan.maxInstallments || 1 : undefined,
      installmentValue:
        billingType === 'CREDIT_CARD' && plan.maxInstallments
          ? Number((plan.value / plan.maxInstallments).toFixed(2))
          : undefined,
    };

    type PaymentResponse = {
      id: string;
      invoiceUrl?: string;
      bankSlipUrl?: string;
      status: string;
    };

    let payment: PaymentResponse;
    try {
      payment = await asaasFetch<PaymentResponse>(baseUrl, apiKey, '/payments', {
        method: 'POST',
        body: JSON.stringify({
          ...paymentBasePayload,
          callback: {
            successUrl: `${siteUrl}/obrigado?plan=${encodeURIComponent(plan.id)}&value=${plan.value}&currency=BRL`,
            autoRedirect: true,
          },
        }),
      });
    } catch (callbackErr) {
      const msg = callbackErr instanceof Error ? callbackErr.message : '';
      // Se a conta Asaas ainda não tiver domínio cadastrado em Minha Conta -> Informações,
      // refaz a cobrança sem callback para nunca bloquear o checkout.
      if (/dom[íi]nio|domain|callback|minha conta/i.test(msg)) {
        payment = await asaasFetch<PaymentResponse>(baseUrl, apiKey, '/payments', {
          method: 'POST',
          body: JSON.stringify(paymentBasePayload),
        });
      } else {
        throw callbackErr;
      }
    }

    await saveCheckoutAttribution({
      paymentId: payment.id,
      subscriptionId: null,
      planId: plan.id,
      fbp,
      fbc,
      clientUserAgent,
      eventSourceUrl,
    });

    return res.status(200).json({
      ok: true,
      mode: env,
      paymentId: payment.id,
      checkoutUrl: payment.invoiceUrl || payment.bankSlipUrl || null,
      status: payment.status,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro ao comunicar com a API do Asaas.';
    return res.status(502).json({ ok: false, error: message });
  }
}
