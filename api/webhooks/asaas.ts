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

function getHeaderValue(
  headers: Record<string, string | string[] | undefined> | undefined,
  name: string
): string {
  if (!headers) return '';
  const direct = headers[name] ?? headers[name.toLowerCase()];
  if (Array.isArray(direct)) return direct[0] || '';
  return direct || '';
}

function mapEventToPlanStatus(event: string): 'ACTIVE' | 'OVERDUE' | 'CANCELED' | null {
  if (event === 'PAYMENT_CONFIRMED' || event === 'PAYMENT_RECEIVED') return 'ACTIVE';
  if (event === 'PAYMENT_OVERDUE') return 'OVERDUE';
  if (event === 'PAYMENT_REFUNDED' || event === 'SUBSCRIPTION_DELETED') return 'CANCELED';
  return null;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Método não permitido. Use POST.' });
  }

  const expectedToken = (process.env.ASAAS_WEBHOOK_TOKEN || '').trim();
  const receivedToken = getHeaderValue(req.headers, 'asaas-access-token');

  if (expectedToken && receivedToken !== expectedToken) {
    return res.status(401).json({ ok: false, error: 'Token de webhook Asaas inválido.' });
  }

  const body = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {}) as AsaasWebhookBody;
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

  const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').replace(
    /\/$/,
    ''
  );
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

  if (targetStatus && supabaseUrl && serviceKey && parsedRef.email) {
    try {
      // Atualiza assinatura se o usuário existir na base Supabase (idempotente)
      const userRes = await fetch(
        `${supabaseUrl}/rest/v1/users?email=eq.${encodeURIComponent(parsedRef.email)}&select=id`,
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
      console.error('[AsaasWebhook] Falha ao sincronizar Supabase:', err);
    }
  }

  return res.status(200).json({
    received: true,
    event,
    paymentId: body.payment?.id || null,
    planId: parsedRef.planId || null,
    mappedStatus: targetStatus,
  });
}
