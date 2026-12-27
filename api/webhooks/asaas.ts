import { timingSafeEqual } from 'node:crypto';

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

  // 1. Locate existing user in Supabase Auth
  const listRes = await fetch(
    `${supabaseUrl}/auth/v1/admin/users?page=1&per_page=1000`,
    { headers }
  );
  if (listRes.ok) {
    const listData = (await listRes.json()) as { users?: SupabaseAdminUser[] };
    authUser = listData.users?.find(
      (u) => u.email?.toLowerCase() === normalizedEmail
    );
  }

  const nextPlanStatus = mapStatusToAppMetaStatus(targetStatus);
  const nowIso = new Date().toISOString();

  // 2. If user exists, merge app_metadata safely (preserve role: 'admin')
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

  // 3. If user does NOT exist and payment is confirmed, auto-provision via Invite (fallback: create confirmed user)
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

  let parsedRef: { planId?: string; email?: string } = {};
  if (body.payment?.externalReference) {
    try {
      parsedRef = JSON.parse(body.payment.externalReference) as { planId?: string; email?: string };
    } catch {
      parsedRef = {};
    }
  }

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

  if (targetStatus && supabaseUrl && serviceKey && parsedRef.email) {
    // 1. Sincroniza app_metadata / auto-provisionamento no Supabase Auth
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

    // 2. Sincroniza tabela subscriptions (enum Prisma: ACTIVE | PAST_DUE | CANCELED)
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

  return res.status(200).json({
    received: true,
    event,
    paymentId: body.payment?.id || null,
    planId: parsedRef.planId || null,
    plan: entitlements.plan,
    mappedStatus: targetStatus,
    authProvisionResult,
  });
}
