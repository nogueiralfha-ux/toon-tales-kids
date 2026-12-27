// Rastreio client-side de afiliados (?ref=CODIGO) + calculadora oficial do Programa de Afiliados Fundadores

const AFFILIATE_STORAGE_KEY = 'toontales_affiliate_ref';
const AFFILIATE_COOKIE_NAME = 'ttk_ref';
const ATTRIBUTION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 dias

export type AffiliateTierKey = 'semeador' | 'embaixador' | 'fundador_elite';

export interface StoredAffiliateRef {
  code: string;
  capturedAt: string;
  expiresAt: number;
}

export interface AffiliatePlanOption {
  id: string;
  label: string;
  shortLabel: string;
  price: number;
  category: 'monthly' | 'pioneer_annual' | 'kit';
  isRecurring: boolean;
}

export const AFFILIATE_PLAN_OPTIONS: AffiliatePlanOption[] = [
  {
    id: 'pessoal_mensal',
    label: 'Pessoal Mensal (R$ 39,90/mês)',
    shortLabel: 'Mensal R$ 39,90',
    price: 39.9,
    category: 'monthly',
    isRecurring: true,
  },
  {
    id: 'familiar_mensal',
    label: 'Familiar Mensal (R$ 79,00/mês)',
    shortLabel: 'Familiar R$ 79',
    price: 79.0,
    category: 'monthly',
    isRecurring: true,
  },
  {
    id: 'vitalicio',
    label: 'Fundador Pioneiro (R$ 1.497,00)',
    shortLabel: 'Fundador R$ 1.497',
    price: 1497.0,
    category: 'pioneer_annual',
    isRecurring: false,
  },
  {
    id: 'pessoal_anual',
    label: 'Combo VIP Anual Pessoal (R$ 598,80)',
    shortLabel: 'Anual R$ 598,80',
    price: 598.8,
    category: 'pioneer_annual',
    isRecurring: false,
  },
  {
    id: 'familiar_anual',
    label: 'Combo VIP Anual Familiar (R$ 1.164,00)',
    shortLabel: 'Anual Fam. R$ 1.164',
    price: 1164.0,
    category: 'pioneer_annual',
    isRecurring: false,
  },
  {
    id: 'kit_atividades_100',
    label: 'Kit 100 Atividades PDF (R$ 27,90)',
    shortLabel: 'Kit PDF R$ 27,90',
    price: 27.9,
    category: 'kit',
    isRecurring: false,
  },
  {
    id: 'labkids_unico',
    label: 'LabKids Ciências (R$ 57,00)',
    shortLabel: 'LabKids R$ 57',
    price: 57.0,
    category: 'kit',
    isRecurring: false,
  },
  {
    id: 'combo_labkids_unico',
    label: 'Combo LabKids + Bíblia (R$ 97,90)',
    shortLabel: 'Combo R$ 97,90',
    price: 97.9,
    category: 'kit',
    isRecurring: false,
  },
];

export const AFFILIATE_TIERS: Array<{
  key: AffiliateTierKey;
  name: string;
  minSales: number;
  maxSalesLabel: string;
  rates: {
    monthly: number;
    pioneer_annual: number;
    kit: number;
  };
}> = [
  {
    key: 'semeador',
    name: 'Semeador',
    minSales: 1,
    maxSalesLabel: '1 a 9 ativas',
    rates: { monthly: 35, pioneer_annual: 30, kit: 40 },
  },
  {
    key: 'embaixador',
    name: 'Embaixador',
    minSales: 10,
    maxSalesLabel: '10 a 29 ativas',
    rates: { monthly: 40, pioneer_annual: 35, kit: 45 },
  },
  {
    key: 'fundador_elite',
    name: 'Fundador Elite',
    minSales: 30,
    maxSalesLabel: '30+ ativas',
    rates: { monthly: 45, pioneer_annual: 40, kit: 50 },
  },
];

export function sanitizeAffiliateCode(raw: string): string {
  const cleaned = (raw || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 20);
  return cleaned;
}

export function isValidAffiliateCode(code: string): boolean {
  return /^[A-Z0-9]{3,20}$/.test(code);
}

function readCookie(name: string): string {
  if (typeof document === 'undefined') return '';
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : '';
}

export function captureAffiliateRefFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('ref') || params.get('afiliado') || '';
    if (!raw) return null;

    const code = sanitizeAffiliateCode(raw);
    if (!isValidAffiliateCode(code)) return null;

    const now = Date.now();
    const payload: StoredAffiliateRef = {
      code,
      capturedAt: new Date(now).toISOString(),
      expiresAt: now + ATTRIBUTION_TTL_MS,
    };

    try {
      localStorage.setItem(AFFILIATE_STORAGE_KEY, JSON.stringify(payload));
    } catch {}

    try {
      document.cookie = `${AFFILIATE_COOKIE_NAME}=${encodeURIComponent(code)}; max-age=2592000; path=/; SameSite=Lax`;
    } catch {}

    return code;
  } catch {
    return null;
  }
}

export function getActiveAffiliateRef(): string | null {
  if (typeof window === 'undefined') return null;

  try {
    const raw = localStorage.getItem(AFFILIATE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredAffiliateRef>;
      const code = sanitizeAffiliateCode(parsed.code || '');
      if (isValidAffiliateCode(code) && typeof parsed.expiresAt === 'number' && parsed.expiresAt > Date.now()) {
        return code;
      }
      localStorage.removeItem(AFFILIATE_STORAGE_KEY);
    }
  } catch {}

  const cookieCode = sanitizeAffiliateCode(readCookie(AFFILIATE_COOKIE_NAME));
  return isValidAffiliateCode(cookieCode) ? cookieCode : null;
}

export function calculateAffiliateEstimate(planId: string, salesCount: number) {
  const safeCount = Math.max(1, Math.floor(salesCount || 1));
  const plan =
    AFFILIATE_PLAN_OPTIONS.find((p) => p.id === planId) || AFFILIATE_PLAN_OPTIONS[0];

  const tier =
    safeCount >= 30
      ? AFFILIATE_TIERS[2]
      : safeCount >= 10
        ? AFFILIATE_TIERS[1]
        : AFFILIATE_TIERS[0];

  const ratePercent = tier.rates[plan.category];
  const unitCommission = Number(((plan.price * ratePercent) / 100).toFixed(2));
  const totalCommission = Number((unitCommission * safeCount).toFixed(2));
  const breakEvenCount = unitCommission > 0 ? Math.ceil(plan.price / unitCommission) : 0;

  return {
    tierKey: tier.key,
    tierName: tier.name,
    ratePercent,
    unitPrice: plan.price,
    unitCommission,
    totalCommission,
    isRecurring: plan.isRecurring,
    breakEvenCount,
  };
}
