import { createHash, timingSafeEqual } from 'node:crypto';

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

interface AsaasWebhookBody {
  event?: string;
  payment?: {
    id?: string;
    customer?: string;
    value?: number;
    billingType?: string;
    status?: string;
    description?: string;
    externalReference?: string;
  };
}

export type MappedSubscriptionStatus = 'ACTIVE' | 'PAST_DUE' | 'CANCELED';
export type AppModule = 'biblical' | 'labkids' | 'school';
export type PlanSlug = 'vitalicio' | 'familiar' | 'pessoal' | 'degustacao';

interface PlanEntitlements {
  plan: PlanSlug;
  unlockedModules: AppModule[];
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

export function verifyWebhookToken(receivedToken: string, expectedToken: string): boolean {
  if (!expectedToken || !receivedToken) return false;
  const a = Buffer.from(receivedToken, 'utf8');
  const b = Buffer.from(expectedToken, 'utf8');
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function sha256Normalized(value: string): string {
  return createHash('sha256').update(value.trim().toLowerCase(), 'utf8').digest('hex');
}

export function mapEventToPlanStatus(event: string): MappedSubscriptionStatus | null {
  if (event === 'PAYMENT_CONFIRMED' || event === 'PAYMENT_RECEIVED') return 'ACTIVE';
  if (event === 'PAYMENT_OVERDUE') return 'PAST_DUE';
  if (event === 'PAYMENT_REFUNDED' || event === 'SUBSCRIPTION_DELETED') return 'CANCELED';
  return null;
}

export function resolvePlanEntitlements(planId: string | undefined): PlanEntitlements {
  switch (planId) {
    case 'vitalicio':
      return { plan: 'vitalicio', unlockedModules: ['biblical', 'labkids', 'school'] };
    case 'familiar_mensal':
    case 'familiar_anual':
      return { plan: 'familiar', unlockedModules: ['biblical'] };
    case 'pessoal_mensal':
    case 'pessoal_anual':
      return { plan: 'pessoal', unlockedModules: ['biblical'] };
    case 'labkids_unico':
      return { plan: 'pessoal', unlockedModules: ['labkids'] };
    case 'combo_labkids_unico':
      return { plan: 'familiar', unlockedModules: ['biblical', 'labkids'] };
    case 'kit_atividades_100':
      return { plan: 'pessoal', unlockedModules: ['school'] };
    default:
      return { plan: 'familiar', unlockedModules: ['biblical'] };
  }
}

function mapStatusToAppMetaStatus(
  status: MappedSubscriptionStatus
): 'active' | 'pending' | 'expired' {
  if (status === 'ACTIVE') return 'active';
  if (status === 'PAST_DUE') return 'pending';
  return 'expired';
}

const PLAN_DEFAULT_VALUE_BRL: Record<string, number> = {
  pessoal_mensal: 39.9,
  pessoal_anual: 598.8,
  familiar_mensal: 79.0,
  familiar_anual: 1164.0,
  vitalicio: 1497.0,
  kit_atividades_100: 27.9,
  labkids_unico: 57.0,
  combo_labkids_unico: 97.9,
};

export type AffiliateTierKey = 'semeador' | 'embaixador' | 'fundador_elite';

export function computeAffiliateCommission(
  planId: string,
  activeSalesCount: number
): { tier: AffiliateTierKey; ratePercent: number } {
  const safeCount = Math.max(1, Math.floor(activeSalesCount || 1));
  const tier: AffiliateTierKey =
    safeCount >= 30 ? 'fundador_elite' : safeCount >= 10 ? 'embaixador' : 'semeador';

  const isMonthly = planId === 'pessoal_mensal' || planId === 'familiar_mensal';
  const isKit =
    planId === 'kit_atividades_100' ||
    planId === 'labkids_unico' ||
    planId === 'combo_labkids_unico';

  if (isMonthly) {
    return {
      tier,
      ratePercent: tier === 'fundador_elite' ? 45 : tier === 'embaixador' ? 40 : 35,
    };
  }
  if (isKit) {
    return {
      tier,
      ratePercent: tier === 'fundador_elite' ? 50 : tier === 'embaixador' ? 45 : 40,
    };
  }
  // vitalicio, pessoal_anual, familiar_anual
  return {
    tier,
    ratePercent: tier === 'fundador_elite' ? 40 : tier === 'embaixador' ? 35 : 30,
  };
}

export function parseExternalReference(raw?: string): {
  planId?: string;
  email?: string;
  ref?: string;
} {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const planId =
      typeof parsed.planId === 'string'
        ? parsed.planId
        : typeof parsed.p === 'string'
          ? parsed.p
          : undefined;
    const email =
      typeof parsed.email === 'string'
        ? parsed.email
        : typeof parsed.e === 'string'
          ? parsed.e
          : undefined;
    const refRaw =
      typeof parsed.ref === 'string'
        ? parsed.ref
        : typeof parsed.r === 'string'
          ? parsed.r
          : undefined;
    const ref = refRaw
      ? refRaw.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20)
      : undefined;
    return { planId, email, ref: ref && ref.length >= 3 ? ref : undefined };
  } catch {
    return {};
  }
}

export async function recordAffiliateCommission(params: {
  supabaseUrl: string;
  serviceKey: string;
  affiliateCode: string;
  paymentId: string;
  buyerEmail: string;
  planId: string;
  grossAmount: number;
}): Promise<'credited' | 'self_referral_blocked' | 'affiliate_not_found' | 'skipped' | 'error'> {
  const { supabaseUrl, serviceKey, affiliateCode, paymentId, buyerEmail, planId, grossAmount } =
    params;
  if (!affiliateCode || !paymentId || !supabaseUrl || !serviceKey || grossAmount <= 0) {
    return 'skipped';
  }

  const headers = {
    'Content-Type': 'application/json',
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
  };

  try {
    const affRes = await fetch(
      `${supabaseUrl}/rest/v1/affiliates?code=eq.${encodeURIComponent(affiliateCode)}&status=eq.active&select=id,code,email,tier`,
      { headers }
    );
    if (!affRes.ok) return 'error';
    const affRows = (await affRes.json()) as Array<{
      id: string;
      code: string;
      email: string;
      tier: AffiliateTierKey;
    }>;
    const aff = affRows[0];
    if (!aff) return 'affiliate_not_found';

    // Trava anti auto-indicacao
    if (buyerEmail && aff.email.trim().toLowerCase() === buyerEmail.trim().toLowerCase()) {
      return 'self_referral_blocked';
    }

    const countRes = await fetch(
      `${supabaseUrl}/rest/v1/affiliate_commissions?affiliate_id=eq.${encodeURIComponent(aff.id)}&status=neq.reversed&select=id`,
      { headers }
    );
    const existingCount = countRes.ok
      ? ((await countRes.json()) as Array<{ id: string }>).length
      : 0;
    const nextCount = existingCount + 1;

    const { tier, ratePercent } = computeAffiliateCommission(planId, nextCount);
    const commissionAmount = Number(((grossAmount * ratePercent) / 100).toFixed(2));
    const availableAt = new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString();

    const insertRes = await fetch(`${supabaseUrl}/rest/v1/affiliate_commissions`, {
      method: 'POST',
      headers: {
        ...headers,
        Prefer: 'resolution=ignore-duplicates',
      },
      body: JSON.stringify({
        affiliate_id: aff.id,
        affiliate_code: aff.code,
        asaas_payment_id: paymentId,
        buyer_email: (buyerEmail || '').trim().toLowerCase(),
        plan_id: planId,
        gross_amount: Number(grossAmount.toFixed(2)),
        commission_rate: ratePercent,
        commission_amount: commissionAmount,
        status: 'pending_d15',
        available_at: availableAt,
      }),
    });

    if (!insertRes.ok) return 'error';

    if (tier !== aff.tier) {
      await fetch(`${supabaseUrl}/rest/v1/affiliates?id=eq.${encodeURIComponent(aff.id)}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ tier }),
      });
    }

    return 'credited';
  } catch (err) {
    console.error('[AsaasWebhook] Falha ao registrar comissao de afiliado:', err);
    return 'error';
  }
}

async function fetchAsaasCustomerProfile(customerId: string): Promise<{
  email?: string;
  phone?: string;
  name?: string;
}> {
  const apiKey = (process.env.ASAAS_API_KEY || '').trim();
  if (!apiKey || !customerId) return {};
  const baseUrl =
    process.env.ASAAS_ENV === 'production'
      ? 'https://api.asaas.com/v3'
      : 'https://api-sandbox.asaas.com/v3';
  try {
    const res = await fetch(`${baseUrl}/customers/${encodeURIComponent(customerId)}`, {
      headers: { access_token: apiKey },
    });
    if (!res.ok) return {};
    const data = (await res.json()) as {
      email?: string;
      mobilePhone?: string;
      phone?: string;
      name?: string;
    };
    return {
      email: data.email,
      phone: data.mobilePhone || data.phone,
      name: data.name,
    };
  } catch {
    return {};
  }
}

export async function sendMetaCapiPurchase(params: {
  siteUrl: string;
  paymentId: string;
  planId: string;
  planName: string;
  value: number;
  email?: string;
  phone?: string;
  name?: string;
}): Promise<'sent' | 'skipped' | 'error'> {
  const capiToken = (process.env.META_CAPI_ACCESS_TOKEN || '').trim();
  if (!capiToken) return 'skipped';

  const pixelId = (process.env.META_PIXEL_ID || '4478262909063613').trim();
  const testEventCode = (process.env.META_TEST_EVENT_CODE || '').trim();

  const userData: Record<string, string[]> = {
    country: [sha256Normalized('br')],
  };

  if (params.email && params.email.includes('@')) {
    userData.em = [sha256Normalized(params.email)];
  }
  const phoneDigits = (params.phone || '').replace(/\D/g, '');
  if (phoneDigits.length >= 8) {
    const normalizedPhone = phoneDigits.startsWith('55') ? phoneDigits : `55${phoneDigits}`;
    userData.ph = [sha256Normalized(normalizedPhone)];
  }
  const firstName = (params.name || '').trim().split(/\s+/)[0];
  if (firstName) {
    userData.fn = [sha256Normalized(firstName)];
  }

  const payload: Record<string, unknown> = {
    data: [
      {
        event_name: 'Purchase',
        event_time: Math.floor(Date.now() / 1000),
        event_id: params.paymentId,
        action_source: 'website',
        event_source_url: `${params.siteUrl}/obrigado`,
        user_data: userData,
        custom_data: {
          currency: 'BRL',
          value: params.value,
          content_ids: [params.planId],
          content_name: params.planName,
          content_type: 'product',
        },
      },
    ],
  };

  if (testEventCode) {
    payload.test_event_code = testEventCode;
  }

  try {
    const url = `https://graph.facebook.com/v21.0/${encodeURIComponent(pixelId)}/events?access_token=${encodeURIComponent(capiToken)}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      console.error('[MetaCAPI] Graph API HTTP', response.status, errText.slice(0, 300));
      return 'error';
    }
    return 'sent';
  } catch (err) {
    console.error('[MetaCAPI] Falha ao enviar evento Purchase:', err);
    return 'error';
  }
}

interface SupabaseAdminUser {
  id: string;
  email?: string;
  app_metadata?: Record<string, unknown>;
}

async function syncSupabaseAuthEntitlements(params: {
  supabaseUrl: string;
  serviceKey: string;
  siteUrl: string;
  email: string;
  targetStatus: MappedSubscriptionStatus;
  entitlements: PlanEntitlements;
  paymentId?: string;
  customerId?: string;
}): Promise<'updated' | 'invited' | 'created' | 'skipped'> {
  const { supabaseUrl, serviceKey, siteUrl, email, targetStatus, entitlements, paymentId, customerId } =
    params;

  const headers = {
    'Content-Type': 'application/json',
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
  };

  const normalizedEmail = email.trim().toLowerCase();
  let authUser: SupabaseAdminUser | undefined;

  const listRes = await fetch(`${supabaseUrl}/auth/v1/admin/users?page=1&per_page=1000`, { headers });
  if (listRes.ok) {
    const listData = (await listRes.json()) as { users?: SupabaseAdminUser[] };
    authUser = listData.users?.find((u) => u.email?.toLowerCase() === normalizedEmail);
  }

  const nextPlanStatus = mapStatusToAppMetaStatus(targetStatus);
  const nowIso = new Date().toISOString();

  if (authUser?.id) {
    const currentMeta = authUser.app_metadata || {};
    const existingMods = Array.isArray(currentMeta.unlockedModules)
      ? (currentMeta.unlockedModules as AppModule[])
      : [];
    const mergedMods =
      targetStatus === 'ACTIVE'
        ? Array.from(new Set<AppModule>([...existingMods, ...entitlements.unlockedModules]))
        : targetStatus === 'CANCELED'
        ? []
        : existingMods;

    await fetch(`${supabaseUrl}/auth/v1/admin/users/${encodeURIComponent(authUser.id)}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({
        app_metadata: {
          ...currentMeta,
          plan: targetStatus === 'CANCELED' ? 'degustacao' : entitlements.plan,
          planStatus: nextPlanStatus,
          unlockedModules: mergedMods,
          asaasPaymentId: paymentId || currentMeta.asaasPaymentId || null,
          asaasCustomerId: customerId || currentMeta.asaasCustomerId || null,
          asaasUpdatedAt: nowIso,
        },
      }),
    });
    return 'updated';
  }

  if (targetStatus !== 'ACTIVE') {
    return 'skipped';
  }

  let createdId: string | undefined;
  let outcome: 'invited' | 'created' | 'skipped' = 'skipped';

  const inviteRes = await fetch(`${supabaseUrl}/auth/v1/admin/invite`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      email: normalizedEmail,
      data: { name: normalizedEmail.split('@')[0] },
      redirect_to: `${siteUrl}/app`,
    }),
  });

  if (inviteRes.ok) {
    const invited = (await inviteRes.json()) as { id?: string; user?: { id?: string } };
    createdId = invited.id || invited.user?.id;
    outcome = 'invited';
  } else {
    const createRes = await fetch(`${supabaseUrl}/auth/v1/admin/users`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        email: normalizedEmail,
        email_confirm: true,
        user_metadata: { name: normalizedEmail.split('@')[0] },
      }),
    });
    if (createRes.ok) {
      const created = (await createRes.json()) as { id?: string; user?: { id?: string } };
      createdId = created.id || created.user?.id;
      outcome = 'created';
    }
  }

  if (createdId) {
    await fetch(`${supabaseUrl}/auth/v1/admin/users/${encodeURIComponent(createdId)}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({
        app_metadata: {
          role: 'parent',
          plan: entitlements.plan,
          planStatus: 'active',
          unlockedModules: entitlements.unlockedModules,
          asaasPaymentId: paymentId || null,
          asaasCustomerId: customerId || null,
          asaasUpdatedAt: nowIso,
        },
      }),
    });
  }

  return outcome;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Método não permitido. Use POST.' });
  }

  // Fail-closed: recusa processamento se ASAAS_WEBHOOK_TOKEN não estiver configurado
  const expectedToken = (process.env.ASAAS_WEBHOOK_TOKEN || '').trim();
  if (!expectedToken) {
    return res
      .status(503)
      .json({ ok: false, error: 'ASAAS_WEBHOOK_TOKEN não configurado no servidor.' });
  }

  const receivedToken = getHeaderValue(req.headers, 'asaas-access-token');
  if (!verifyWebhookToken(receivedToken, expectedToken)) {
    return res.status(401).json({ ok: false, error: 'Token de webhook Asaas inválido.' });
  }

  let body: AsaasWebhookBody;
  try {
    body = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {}) as AsaasWebhookBody;
  } catch {
    return res.status(400).json({ ok: false, error: 'Payload JSON inválido.' });
  }

  const event = body.event || 'UNKNOWN';
  const targetStatus = mapEventToPlanStatus(event);

  const parsedRef = parseExternalReference(body.payment?.externalReference);

  const planId = parsedRef.planId || 'familiar_mensal';
  const entitlements = resolvePlanEntitlements(parsedRef.planId);
  const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').replace(
    /\/$/,
    ''
  );
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const siteUrl = (process.env.VITE_SITE_URL || 'https://toon-tales-kids.vercel.app').replace(
    /\/$/,
    ''
  );

  let authProvisionResult: 'updated' | 'invited' | 'created' | 'skipped' = 'skipped';
  let metaCapiResult: 'sent' | 'skipped' | 'error' = 'skipped';
  let affiliateResult:
    | 'credited'
    | 'self_referral_blocked'
    | 'affiliate_not_found'
    | 'reversed'
    | 'skipped'
    | 'error' = 'skipped';

  if (targetStatus && supabaseUrl && serviceKey && parsedRef.email) {
    try {
      authProvisionResult = await syncSupabaseAuthEntitlements({
        supabaseUrl,
        serviceKey,
        siteUrl,
        email: parsedRef.email,
        targetStatus,
        entitlements,
        paymentId: body.payment?.id,
        customerId: body.payment?.customer,
      });
    } catch (err) {
      console.error('[AsaasWebhook] Falha ao sincronizar Supabase Auth:', err);
    }

    try {
      const userRes = await fetch(
        `${supabaseUrl}/rest/v1/users?email=eq.${encodeURIComponent(parsedRef.email.trim().toLowerCase())}&select=id`,
        {
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
          },
        }
      );
      if (userRes.ok) {
        const users = (await userRes.json()) as Array<{ id: string }>;
        const userId = users[0]?.id;
        if (userId) {
          await fetch(
            `${supabaseUrl}/rest/v1/subscriptions?userId=eq.${encodeURIComponent(userId)}`,
            {
              method: 'PATCH',
              headers: {
                'Content-Type': 'application/json',
                apikey: serviceKey,
                Authorization: `Bearer ${serviceKey}`,
              },
              body: JSON.stringify({
                status: targetStatus,
                updatedAt: new Date().toISOString(),
              }),
            }
          );
        }
      }
    } catch (err) {
      console.error('[AsaasWebhook] Falha ao sincronizar Supabase subscriptions:', err);
    }
  }

  // Envia evento Purchase server-side via Meta Conversions API (deduplicado por payment.id)
  const resolvedValue =
    typeof body.payment?.value === 'number' && body.payment.value > 0
      ? body.payment.value
      : PLAN_DEFAULT_VALUE_BRL[planId] || 0;

  if (targetStatus === 'ACTIVE' && body.payment?.id) {
    const customerProfile =
      process.env.META_CAPI_ACCESS_TOKEN && body.payment.customer
        ? await fetchAsaasCustomerProfile(body.payment.customer)
        : {};

    if (resolvedValue > 0) {
      metaCapiResult = await sendMetaCapiPurchase({
        siteUrl,
        paymentId: body.payment.id,
        planId,
        planName: body.payment.description || `Toon Tales Kids (${planId})`,
        value: resolvedValue,
        email: parsedRef.email || customerProfile.email,
        phone: customerProfile.phone,
        name: customerProfile.name,
      });
    }

    if (parsedRef.ref && supabaseUrl && serviceKey) {
      affiliateResult = await recordAffiliateCommission({
        supabaseUrl,
        serviceKey,
        affiliateCode: parsedRef.ref,
        paymentId: body.payment.id,
        buyerEmail: parsedRef.email || customerProfile.email || '',
        planId,
        grossAmount: resolvedValue,
      });
    }
  } else if (targetStatus === 'CANCELED' && body.payment?.id && supabaseUrl && serviceKey) {
    try {
      const revRes = await fetch(
        `${supabaseUrl}/rest/v1/affiliate_commissions?asaas_payment_id=eq.${encodeURIComponent(body.payment.id)}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
          },
          body: JSON.stringify({ status: 'reversed' }),
        }
      );
      if (revRes.ok) affiliateResult = 'reversed';
    } catch (err) {
      console.error('[AsaasWebhook] Falha ao estornar comissao de afiliado:', err);
      affiliateResult = 'error';
    }
  }

  return res.status(200).json({
    received: true,
    event,
    paymentId: body.payment?.id || null,
    planId: parsedRef.planId || null,
    plan: entitlements.plan,
    mappedStatus: targetStatus,
    authProvisionResult,
    metaCapiResult,
    affiliateResult,
  });
}
