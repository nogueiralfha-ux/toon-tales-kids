import { timingSafeEqual } from 'node:crypto';

interface ApiRequest {
  method?: string;
  headers?: Record<string, string | string[] | undefined>;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

interface SupabaseAuthUser {
  id: string;
  email?: string;
  created_at?: string;
  user_metadata?: Record<string, unknown>;
  app_metadata?: Record<string, unknown>;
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

function verifyBearerSecret(receivedHeader: string, expectedSecret: string): boolean {
  if (!expectedSecret) return false;
  const received = receivedHeader.toLowerCase().startsWith('bearer ')
    ? receivedHeader.slice(7).trim()
    : '';
  if (!received) return false;
  const a = Buffer.from(received, 'utf8');
  const b = Buffer.from(expectedSecret, 'utf8');
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Cache-Control', 'no-store');

  const cronSecret = (process.env.CRON_SECRET || '').trim();
  if (!cronSecret) {
    return res.status(503).json({
      ok: false,
      error: 'CRON_SECRET não configurado no servidor.',
    });
  }

  if (!verifyBearerSecret(getHeaderValue(req.headers, 'authorization'), cronSecret)) {
    return res.status(401).json({ ok: false, error: 'Não autorizado.' });
  }

  const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').replace(
    /\/$/,
    ''
  );
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const siteUrl = (process.env.VITE_SITE_URL || 'https://toon-tales-kids.vercel.app').replace(
    /\/$/,
    ''
  );

  if (!supabaseUrl || !serviceKey) {
    return res.status(503).json({
      ok: false,
      error: 'Configuração do Supabase ausente no servidor.',
    });
  }

  const headers = {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
  };

  try {
    const [affRes, usersRes] = await Promise.all([
      fetch(`${supabaseUrl}/rest/v1/affiliates?select=email`, { headers }),
      fetch(`${supabaseUrl}/auth/v1/admin/users?page=1&per_page=1000`, { headers }),
    ]);

    const affiliates = affRes.ok ? ((await affRes.json()) as Array<{ email: string }>) : [];
    const usersData = usersRes.ok
      ? ((await usersRes.json()) as { users?: SupabaseAuthUser[] })
      : { users: [] };

    const affiliateEmails = new Set(affiliates.map((a) => a.email.toLowerCase()));
    const nowMs = Date.now();
    const DAY_MS = 24 * 60 * 60 * 1000;

    const eligible = (usersData.users || [])
      .filter((u) => {
        const email = (u.email || '').toLowerCase();
        if (!email || affiliateEmails.has(email)) return false;
        const appMeta = u.app_metadata || {};
        if (appMeta.role === 'admin' || appMeta.planStatus !== 'active') return false;
        const purchasedAtIso =
          typeof appMeta.asaasUpdatedAt === 'string'
            ? appMeta.asaasUpdatedAt
            : u.created_at || '';
        const purchasedMs = new Date(purchasedAtIso).getTime();
        if (!Number.isFinite(purchasedMs)) return false;
        const days = Math.floor((nowMs - purchasedMs) / DAY_MS);
        return days >= 3 && days <= 7;
      })
      .map((u) => {
        const appMeta = u.app_metadata || {};
        const userMeta = u.user_metadata || {};
        const name =
          (typeof userMeta.name === 'string' && userMeta.name.trim()) ||
          (u.email || '').split('@')[0];
        const firstName = name.split(/\s+/)[0];
        return {
          name,
          email: u.email || '',
          plan: typeof appMeta.plan === 'string' ? appMeta.plan : 'ativo',
          inviteUrl: `${siteUrl}/afiliados`,
          message: `Oi, ${firstName}! Como seus filhos reagiram às primeiras histórias do Toon Tales Kids? Abrimos 50 vagas no Programa de Afiliados Fundadores: indicando só 3 famílias pelo seu link pessoal, sua assinatura se paga todo mês (35% a 45% recorrente no PIX)! Ative em: ${siteUrl}/afiliados`,
        };
      });

    const webhookUrl = (process.env.DAY3_WEBHOOK_URL || '').trim();
    let webhookDelivered = false;
    if (webhookUrl && eligible.length > 0) {
      const hookRes = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'toon_tales_kids_day3_cron',
          generatedAt: new Date().toISOString(),
          eligible,
        }),
      });
      webhookDelivered = hookRes.ok;
    }

    return res.status(200).json({
      ok: true,
      eligibleCount: eligible.length,
      webhookDelivered,
      eligible,
    });
  } catch (err) {
    console.error('[AffiliateDay3Cron] erro:', err);
    return res.status(502).json({ ok: false, error: 'Erro ao processar fila Dia +3.' });
  }
}
