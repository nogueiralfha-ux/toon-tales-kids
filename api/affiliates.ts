interface ApiRequest {
  method?: string;
  body?: unknown;
  query?: Record<string, string | string[] | undefined>;
  headers?: Record<string, string | string[] | undefined>;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

const FOUNDER_LIMIT = 50;

interface AffiliateRow {
  id: string;
  code: string;
  name: string;
  email: string;
  whatsapp: string;
  pix_key: string;
  founder_slot: number | null;
  tier: 'semeador' | 'embaixador' | 'fundador_elite';
  status: 'active' | 'paused';
  created_at: string;
}

interface CommissionRow {
  id: string;
  affiliate_id: string;
  affiliate_code: string;
  asaas_payment_id: string;
  buyer_email: string;
  plan_id: string;
  gross_amount: number | string;
  commission_rate: number | string;
  commission_amount: number | string;
  status: 'pending_d15' | 'available' | 'paid' | 'reversed';
  available_at: string;
  paid_at: string | null;
  created_at: string;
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

function getQueryParam(
  query: Record<string, string | string[] | undefined> | undefined,
  key: string
): string {
  if (!query) return '';
  const val = query[key];
  if (Array.isArray(val)) return val[0] || '';
  return val || '';
}

function sanitizeCode(raw: string): string {
  return (raw || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 20);
}

function isValidCode(code: string): boolean {
  return /^[A-Z0-9]{3,20}$/.test(code);
}

function maskEmail(email: string): string {
  const [local, domain] = (email || '').split('@');
  if (!local || !domain) return '***';
  return `${local.slice(0, 2)}***@${domain}`;
}

function getSupabaseEnv() {
  const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').replace(
    /\/$/,
    ''
  );
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const siteUrl = (process.env.VITE_SITE_URL || 'https://toontaleskids.com.br').replace(
    /\/$/,
    ''
  );
  return { supabaseUrl, serviceKey, siteUrl };
}

function serviceHeaders(serviceKey: string, extra: Record<string, string> = {}) {
  return {
    'Content-Type': 'application/json',
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    ...extra,
  };
}

export async function verifyAdminBearer(
  headers: Record<string, string | string[] | undefined> | undefined,
  supabaseUrl: string,
  serviceKey: string
): Promise<{ ok: true; user: SupabaseAuthUser } | { ok: false; status: number; error: string }> {
  const authHeader = getHeaderValue(headers, 'authorization');
  if (!authHeader.toLowerCase().startsWith('bearer ')) {
    return { ok: false, status: 401, error: 'Token de autenticação ausente.' };
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return { ok: false, status: 401, error: 'Token de autenticação inválido.' };
  }

  try {
    const res = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${token}`,
      },
    });
    if (!res.ok) {
      return { ok: false, status: 401, error: 'Sessão expirada ou inválida.' };
    }
    const user = (await res.json()) as SupabaseAuthUser;
    if (user?.app_metadata?.role !== 'admin') {
      return { ok: false, status: 403, error: 'Acesso restrito a administradores.' };
    }
    return { ok: true, user };
  } catch {
    return { ok: false, status: 401, error: 'Não foi possível validar sua sessão.' };
  }
}

function buildDay3WhatsappText(name: string, siteUrl: string): string {
  const firstName = (name || 'Família').trim().split(/\s+/)[0];
  return `Oi, ${firstName}! Tudo bem? Como seus filhos reagiram às primeiras histórias do Toon Tales Kids? 😊 Passando para te avisar que abrimos apenas 50 vagas no Programa de Afiliados Fundadores: indicando só 3 famílias pelo seu link pessoal, sua assinatura já se paga todo mês (35% a 45% recorrente no PIX!). Quer ativar seu link? ${siteUrl}/afiliados`;
}

function computeSummaryFromCommissions(commissions: CommissionRow[]) {
  const nowMs = Date.now();
  let pendingD15 = 0;
  let available = 0;
  let paid = 0;
  let activeReferralsCount = 0;

  const formatted = commissions.map((c) => {
    const amount = Number(c.commission_amount) || 0;
    const availableAtMs = new Date(c.available_at).getTime();
    let effectiveStatus: CommissionRow['status'] = c.status;

    if (c.status === 'pending_d15' && Number.isFinite(availableAtMs) && availableAtMs <= nowMs) {
      effectiveStatus = 'available';
    }

    if (effectiveStatus !== 'reversed') {
      activeReferralsCount += 1;
    }
    if (effectiveStatus === 'pending_d15') pendingD15 += amount;
    if (effectiveStatus === 'available') available += amount;
    if (effectiveStatus === 'paid') paid += amount;

    return {
      id: c.id,
      asaasPaymentId: c.asaas_payment_id,
      buyerEmailMasked: maskEmail(c.buyer_email),
      planId: c.plan_id,
      grossAmount: Number(c.gross_amount) || 0,
      commissionRate: Number(c.commission_rate) || 0,
      commissionAmount: amount,
      status: effectiveStatus,
      availableAt: c.available_at,
      paidAt: c.paid_at,
      createdAt: c.created_at,
    };
  });

  return {
    pendingD15: Number(pendingD15.toFixed(2)),
    available: Number(available.toFixed(2)),
    paid: Number(paid.toFixed(2)),
    referralsCount: activeReferralsCount,
    commissions: formatted,
  };
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Cache-Control', 'no-store');
  const { supabaseUrl, serviceKey, siteUrl } = getSupabaseEnv();

  if (!supabaseUrl || !serviceKey) {
    return res.status(503).json({
      ok: false,
      error: 'Configuração do Supabase ausente no servidor.',
    });
  }

  // GET routes
  if (req.method === 'GET') {
    const action = getQueryParam(req.query, 'action') || 'stats';

    // Public stats (no PII)
    if (action === 'stats') {
      try {
        const countRes = await fetch(
          `${supabaseUrl}/rest/v1/affiliates?founder_slot=not.is.null&select=id`,
          { headers: serviceHeaders(serviceKey) }
        );
        if (!countRes.ok) {
          return res.status(200).json({
            ok: true,
            founderLimit: FOUNDER_LIMIT,
            founderCount: 0,
            remainingSlots: FOUNDER_LIMIT,
            migrationPending: true,
          });
        }
        const rows = (await countRes.json()) as Array<{ id: string }>;
        const founderCount = rows.length;
        return res.status(200).json({
          ok: true,
          founderLimit: FOUNDER_LIMIT,
          founderCount,
          remainingSlots: Math.max(0, FOUNDER_LIMIT - founderCount),
        });
      } catch {
        return res.status(200).json({
          ok: true,
          founderLimit: FOUNDER_LIMIT,
          founderCount: 0,
          remainingSlots: FOUNDER_LIMIT,
        });
      }
    }

    // Affiliate self lookup (requires BOTH matching code and email)
    if (action === 'lookup') {
      const code = sanitizeCode(getQueryParam(req.query, 'code'));
      const email = getQueryParam(req.query, 'email').trim().toLowerCase();

      if (!isValidCode(code) || !email.includes('@')) {
        return res.status(400).json({
          ok: false,
          error: 'Informe seu código de afiliado e o mesmo e-mail usado no cadastro.',
        });
      }

      try {
        const affRes = await fetch(
          `${supabaseUrl}/rest/v1/affiliates?code=eq.${encodeURIComponent(code)}&email=eq.${encodeURIComponent(email)}&select=id,code,name,founder_slot,tier,status,created_at`,
          { headers: serviceHeaders(serviceKey) }
        );
        if (!affRes.ok) {
          return res.status(503).json({
            ok: false,
            error: 'Tabelas de afiliados ainda não criadas no Supabase.',
          });
        }
        const rows = (await affRes.json()) as AffiliateRow[];
        const aff = rows[0];
        if (!aff) {
          return res.status(404).json({
            ok: false,
            error: 'Nenhum afiliado encontrado com esse código e e-mail.',
          });
        }

        const comRes = await fetch(
          `${supabaseUrl}/rest/v1/affiliate_commissions?affiliate_id=eq.${encodeURIComponent(aff.id)}&order=created_at.desc&limit=50`,
          { headers: serviceHeaders(serviceKey) }
        );
        const commissions = comRes.ok ? ((await comRes.json()) as CommissionRow[]) : [];
        const summary = computeSummaryFromCommissions(commissions);

        return res.status(200).json({
          ok: true,
          affiliate: {
            code: aff.code,
            name: aff.name,
            founderSlot: aff.founder_slot,
            tier: aff.tier,
            status: aff.status,
            referralUrl: `${siteUrl}/?ref=${aff.code}`,
            ...summary,
          },
        });
      } catch {
        return res.status(502).json({
          ok: false,
          error: 'Erro ao consultar painel do afiliado.',
        });
      }
    }

    // Admin overview + Day +3 Queue (strict Bearer admin check)
    if (action === 'admin') {
      const authCheck = await verifyAdminBearer(req.headers, supabaseUrl, serviceKey);
      if ('status' in authCheck) {
        return res.status(authCheck.status).json({ ok: false, error: authCheck.error });
      }

      try {
        const [affRes, comRes, authUsersRes] = await Promise.all([
          fetch(`${supabaseUrl}/rest/v1/affiliates?order=created_at.desc`, {
            headers: serviceHeaders(serviceKey),
          }),
          fetch(`${supabaseUrl}/rest/v1/affiliate_commissions?order=created_at.desc&limit=200`, {
            headers: serviceHeaders(serviceKey),
          }),
          fetch(`${supabaseUrl}/auth/v1/admin/users?page=1&per_page=1000`, {
            headers: serviceHeaders(serviceKey),
          }),
        ]);

        const migrationPending = !affRes.ok || !comRes.ok;
        const affiliates = affRes.ok ? ((await affRes.json()) as AffiliateRow[]) : [];
        const commissions = comRes.ok ? ((await comRes.json()) as CommissionRow[]) : [];
        const authUsersData = authUsersRes.ok
          ? ((await authUsersRes.json()) as { users?: SupabaseAuthUser[] })
          : { users: [] };

        const affiliateEmailSet = new Set(affiliates.map((a) => a.email.toLowerCase()));
        const nowMs = Date.now();
        const DAY_MS = 24 * 60 * 60 * 1000;

        const byAffiliate = new Map<string, CommissionRow[]>();
        for (const c of commissions) {
          const list = byAffiliate.get(c.affiliate_id) || [];
          list.push(c);
          byAffiliate.set(c.affiliate_id, list);
        }

        const formattedAffiliates = affiliates.map((a) => {
          const stats = computeSummaryFromCommissions(byAffiliate.get(a.id) || []);
          return {
            id: a.id,
            code: a.code,
            name: a.name,
            email: a.email,
            whatsapp: a.whatsapp,
            pixKey: a.pix_key,
            founderSlot: a.founder_slot,
            tier: a.tier,
            status: a.status,
            createdAt: a.created_at,
            referralUrl: `${siteUrl}/?ref=${a.code}`,
            referralsCount: stats.referralsCount,
            pendingD15: stats.pendingD15,
            available: stats.available,
            paid: stats.paid,
          };
        });

        const formattedCommissions = commissions.map((c) => {
          const availableAtMs = new Date(c.available_at).getTime();
          const effectiveStatus =
            c.status === 'pending_d15' && Number.isFinite(availableAtMs) && availableAtMs <= nowMs
              ? 'available'
              : c.status;
          return {
            id: c.id,
            affiliateId: c.affiliate_id,
            affiliateCode: c.affiliate_code,
            asaasPaymentId: c.asaas_payment_id,
            buyerEmail: c.buyer_email,
            planId: c.plan_id,
            grossAmount: Number(c.gross_amount) || 0,
            commissionRate: Number(c.commission_rate) || 0,
            commissionAmount: Number(c.commission_amount) || 0,
            status: effectiveStatus,
            availableAt: c.available_at,
            paidAt: c.paid_at,
            createdAt: c.created_at,
          };
        });

        const day3Queue = (authUsersData.users || [])
          .filter((u) => {
            const email = (u.email || '').toLowerCase();
            if (!email || affiliateEmailSet.has(email)) return false;
            const appMeta = u.app_metadata || {};
            if (appMeta.role === 'admin') return false;
            if (appMeta.planStatus !== 'active') return false;
            const purchasedAtIso =
              typeof appMeta.asaasUpdatedAt === 'string'
                ? appMeta.asaasUpdatedAt
                : u.created_at || '';
            const purchasedMs = new Date(purchasedAtIso).getTime();
            if (!Number.isFinite(purchasedMs)) return false;
            const daysSince = Math.floor((nowMs - purchasedMs) / DAY_MS);
            return daysSince >= 3;
          })
          .map((u) => {
            const appMeta = u.app_metadata || {};
            const userMeta = u.user_metadata || {};
            const purchasedAtIso =
              typeof appMeta.asaasUpdatedAt === 'string'
                ? appMeta.asaasUpdatedAt
                : u.created_at || new Date().toISOString();
            const daysSincePurchase = Math.floor(
              (nowMs - new Date(purchasedAtIso).getTime()) / DAY_MS
            );
            const name =
              (typeof userMeta.name === 'string' && userMeta.name.trim()) ||
              (u.email || '').split('@')[0];
            return {
              name,
              email: u.email || '',
              plan: typeof appMeta.plan === 'string' ? appMeta.plan : 'ativo',
              daysSincePurchase,
              purchasedAt: purchasedAtIso,
              whatsappText: buildDay3WhatsappText(name, siteUrl),
            };
          })
          .sort((a, b) => a.daysSincePurchase - b.daysSincePurchase);

        return res.status(200).json({
          ok: true,
          migrationPending,
          founderLimit: FOUNDER_LIMIT,
          founderCount: affiliates.filter((a) => a.founder_slot !== null).length,
          affiliates: formattedAffiliates,
          commissions: formattedCommissions,
          day3Queue,
        });
      } catch (err) {
        console.error('[AffiliatesAdmin] erro:', err);
        return res.status(502).json({
          ok: false,
          error: 'Erro ao carregar dados administrativos de afiliados.',
        });
      }
    }

    return res.status(400).json({ ok: false, error: 'Ação GET inválida.' });
  }

  // POST: register new Founder Affiliate
  if (req.method === 'POST') {
    let body: Record<string, unknown>;
    try {
      body = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {}) as Record<
        string,
        unknown
      >;
    } catch {
      return res.status(400).json({ ok: false, error: 'Payload JSON inválido.' });
    }

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const whatsapp = typeof body.whatsapp === 'string' ? body.whatsapp.replace(/\D/g, '') : '';
    const pixKey = typeof body.pixKey === 'string' ? body.pixKey.trim() : '';
    const requestedCode = sanitizeCode(typeof body.code === 'string' ? body.code : '');

    if (!name || name.length < 2) {
      return res.status(400).json({ ok: false, error: 'Informe seu nome completo.' });
    }
    if (!email.includes('@')) {
      return res.status(400).json({ ok: false, error: 'Informe um e-mail válido.' });
    }
    if (whatsapp.length < 8) {
      return res.status(400).json({ ok: false, error: 'Informe um WhatsApp válido com DDD.' });
    }
    if (!pixKey || pixKey.length < 5) {
      return res.status(400).json({ ok: false, error: 'Informe sua chave PIX para recebimento.' });
    }

    try {
      // Check if email already exists
      const existingRes = await fetch(
        `${supabaseUrl}/rest/v1/affiliates?email=eq.${encodeURIComponent(email)}&select=id,code,name,founder_slot,tier,status`,
        { headers: serviceHeaders(serviceKey) }
      );
      if (!existingRes.ok) {
        return res.status(503).json({
          ok: false,
          error:
            'As tabelas de afiliados ainda não foram ativadas no Supabase. Execute supabase/migrations/20261227_affiliates.sql no SQL Editor.',
        });
      }

      const existingRows = (await existingRes.json()) as AffiliateRow[];
      if (existingRows[0]) {
        const aff = existingRows[0];
        return res.status(200).json({
          ok: true,
          alreadyRegistered: true,
          affiliate: {
            code: aff.code,
            name: aff.name,
            founderSlot: aff.founder_slot,
            tier: aff.tier,
            status: aff.status,
            referralUrl: `${siteUrl}/?ref=${aff.code}`,
          },
        });
      }

      // Generate or verify unique code
      let baseCode = requestedCode;
      if (!isValidCode(baseCode)) {
        const fromName = sanitizeCode(name.split(/\s+/)[0]).slice(0, 12);
        baseCode = fromName.length >= 3 ? fromName : 'FAMILIA';
      }

      let finalCode = baseCode;
      const codeCheckRes = await fetch(
        `${supabaseUrl}/rest/v1/affiliates?code=eq.${encodeURIComponent(baseCode)}&select=id`,
        { headers: serviceHeaders(serviceKey) }
      );
      const codeTaken = codeCheckRes.ok && ((await codeCheckRes.json()) as Array<{ id: string }>).length > 0;

      if (codeTaken) {
        const suffix = String(Math.floor(10 + Math.random() * 89));
        const candidate = `${baseCode.slice(0, 18)}${suffix}`;
        const retryRes = await fetch(
          `${supabaseUrl}/rest/v1/affiliates?code=eq.${encodeURIComponent(candidate)}&select=id`,
          { headers: serviceHeaders(serviceKey) }
        );
        const retryTaken =
          retryRes.ok && ((await retryRes.json()) as Array<{ id: string }>).length > 0;
        if (retryTaken) {
          return res.status(409).json({
            ok: false,
            error: `O código ${baseCode} já está em uso. Tente ${baseCode}${Math.floor(100 + Math.random() * 899)}.`,
          });
        }
        finalCode = candidate;
      }

      // Assign next Founder Slot (1..50)
      const slotsRes = await fetch(
        `${supabaseUrl}/rest/v1/affiliates?founder_slot=not.is.null&select=founder_slot&order=founder_slot.desc&limit=1`,
        { headers: serviceHeaders(serviceKey) }
      );
      let nextSlot: number | null = 1;
      if (slotsRes.ok) {
        const rows = (await slotsRes.json()) as Array<{ founder_slot: number }>;
        const maxSlot = rows[0]?.founder_slot || 0;
        nextSlot = maxSlot < FOUNDER_LIMIT ? maxSlot + 1 : null;
      }

      const insertRes = await fetch(`${supabaseUrl}/rest/v1/affiliates`, {
        method: 'POST',
        headers: serviceHeaders(serviceKey, { Prefer: 'return=representation' }),
        body: JSON.stringify({
          code: finalCode,
          name,
          email,
          whatsapp,
          pix_key: pixKey,
          founder_slot: nextSlot,
          tier: 'semeador',
          status: 'active',
        }),
      });

      if (!insertRes.ok) {
        const errText = await insertRes.text().catch(() => '');
        console.error('[AffiliatesPOST] insert failed:', insertRes.status, errText.slice(0, 200));
        return res.status(409).json({
          ok: false,
          error: 'Não foi possível concluir o cadastro agora. Tente escolher outro código.',
        });
      }

      const created = ((await insertRes.json()) as AffiliateRow[])[0];
      return res.status(201).json({
        ok: true,
        alreadyRegistered: false,
        affiliate: {
          code: created.code,
          name: created.name,
          founderSlot: created.founder_slot,
          tier: created.tier,
          status: created.status,
          referralUrl: `${siteUrl}/?ref=${created.code}`,
        },
      });
    } catch (err) {
      console.error('[AffiliatesPOST] erro:', err);
      return res.status(502).json({
        ok: false,
        error: 'Erro interno ao cadastrar afiliado.',
      });
    }
  }

  // PATCH: admin actions (mark commission paid / pause or resume affiliate)
  if (req.method === 'PATCH') {
    const authCheck = await verifyAdminBearer(req.headers, supabaseUrl, serviceKey);
    if ('status' in authCheck) {
      return res.status(authCheck.status).json({ ok: false, error: authCheck.error });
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

    const action = typeof body.action === 'string' ? body.action : '';

    if (action === 'mark_paid') {
      const commissionId = typeof body.commissionId === 'string' ? body.commissionId.trim() : '';
      if (!commissionId) {
        return res.status(400).json({ ok: false, error: 'commissionId é obrigatório.' });
      }
      const patchRes = await fetch(
        `${supabaseUrl}/rest/v1/affiliate_commissions?id=eq.${encodeURIComponent(commissionId)}`,
        {
          method: 'PATCH',
          headers: serviceHeaders(serviceKey),
          body: JSON.stringify({
            status: 'paid',
            paid_at: new Date().toISOString(),
          }),
        }
      );
      if (!patchRes.ok) {
        return res.status(502).json({ ok: false, error: 'Falha ao marcar comissão como paga.' });
      }
      return res.status(200).json({ ok: true, action: 'mark_paid', commissionId });
    }

    if (action === 'toggle_status') {
      const affiliateId = typeof body.affiliateId === 'string' ? body.affiliateId.trim() : '';
      const status = body.status === 'paused' ? 'paused' : body.status === 'active' ? 'active' : '';
      if (!affiliateId || !status) {
        return res.status(400).json({ ok: false, error: 'affiliateId e status válidos são obrigatórios.' });
      }
      const patchRes = await fetch(
        `${supabaseUrl}/rest/v1/affiliates?id=eq.${encodeURIComponent(affiliateId)}`,
        {
          method: 'PATCH',
          headers: serviceHeaders(serviceKey),
          body: JSON.stringify({ status }),
        }
      );
      if (!patchRes.ok) {
        return res.status(502).json({ ok: false, error: 'Falha ao atualizar status do afiliado.' });
      }
      return res.status(200).json({ ok: true, action: 'toggle_status', affiliateId, status });
    }

    return res.status(400).json({ ok: false, error: 'Ação PATCH inválida.' });
  }

  res.setHeader('Allow', 'GET, POST, PATCH');
  return res.status(405).json({ ok: false, error: 'Método não permitido.' });
}
