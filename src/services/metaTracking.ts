// Meta Pixel + Attribution tracking helpers (deduplicated with server-side CAPI via event_id)

const ATTRIBUTION_KEY = 'toontales_attribution';
const PENDING_PURCHASE_KEY = 'toontales_pending_purchase';
const PURCHASE_TRACKED_PREFIX = 'toontales_purchase_tracked_';
const PENDING_PURCHASE_TTL_MS = 24 * 60 * 60 * 1000;

export function buildPurchaseEventId(paymentId: string): string {
  const cleaned = paymentId.trim().replace(/^purchase_/i, '');
  return `purchase_${cleaned}`;
}

type FbqFn = (...args: unknown[]) => void;

function getFbq(): FbqFn | null {
  if (typeof window === 'undefined') return null;
  const candidate = (window as unknown as { fbq?: FbqFn }).fbq;
  return typeof candidate === 'function' ? candidate : null;
}

function readCookie(name: string): string {
  if (typeof document === 'undefined') return '';
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : '';
}

export interface AttributionData {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  fbclid?: string;
  fbc?: string;
  fbp?: string;
  landing_path?: string;
  captured_at?: string;
}

export interface PendingPurchaseData {
  planId: string;
  planName: string;
  value: number;
  currency: string;
  paymentId?: string | null;
  subscriptionId?: string | null;
  createdAt: string;
}

const viewedKeys = new Set<string>();

export function createEventId(prefix = 'evt'): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`;
}

export function captureAttributionFromUrl(): AttributionData | null {
  if (typeof window === 'undefined') return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const existingRaw = sessionStorage.getItem(ATTRIBUTION_KEY);
    const existing: AttributionData = existingRaw ? (JSON.parse(existingRaw) as AttributionData) : {};

    const keys: Array<keyof AttributionData> = [
      'utm_source',
      'utm_medium',
      'utm_campaign',
      'utm_content',
      'utm_term',
      'fbclid',
    ];

    let changed = false;
    const next: AttributionData = { ...existing };

    for (const k of keys) {
      const val = params.get(k);
      if (val) {
        next[k] = val;
        changed = true;
      }
    }

    const fbclid = next.fbclid;
    const fbpCookie = readCookie('_fbp');
    const fbcCookie = readCookie('_fbc');
    if (fbpCookie) next.fbp = fbpCookie;
    if (fbcCookie) {
      next.fbc = fbcCookie;
    } else if (fbclid && !next.fbc) {
      next.fbc = `fb.1.${Date.now()}.${fbclid}`;
      changed = true;
    }

    if (!next.landing_path) {
      next.landing_path = window.location.pathname;
      next.captured_at = new Date().toISOString();
      changed = true;
    }

    if (changed) {
      sessionStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(next));
    }
    return next;
  } catch {
    return null;
  }
}

export function getMetaCookies(): { fbp: string; fbc: string } {
  const fbp = readCookie('_fbp');
  let fbc = readCookie('_fbc');
  if (!fbc && typeof window !== 'undefined') {
    try {
      const raw = sessionStorage.getItem(ATTRIBUTION_KEY);
      if (raw) {
        const attr = JSON.parse(raw) as AttributionData;
        if (attr.fbc) fbc = attr.fbc;
      }
    } catch {}
  }
  return { fbp, fbc };
}

export function trackViewContent(params: {
  contentName: string;
  contentCategory: string;
  contentId?: string;
  value?: number;
  currency?: string;
  dedupeKey?: string;
}): void {
  const key = params.dedupeKey || `${params.contentCategory}:${params.contentId || params.contentName}`;
  if (viewedKeys.has(key)) return;
  viewedKeys.add(key);

  const fbq = getFbq();
  if (!fbq) return;
  try {
    fbq('track', 'ViewContent', {
      content_name: params.contentName,
      content_category: params.contentCategory,
      content_ids: params.contentId ? [params.contentId] : undefined,
      content_type: 'product',
      value: params.value,
      currency: params.currency || 'BRL',
    });
  } catch {}
}

export function trackLead(params: {
  contentName: string;
  planId: string;
  value: number;
  currency: string;
  eventId?: string;
}): string {
  const eventId = params.eventId || createEventId('lead');
  const fbq = getFbq();
  if (fbq) {
    try {
      fbq(
        'track',
        'Lead',
        {
          content_name: params.contentName,
          content_category: 'Toon Tales Kids',
          content_ids: [params.planId],
          value: params.value,
          currency: params.currency,
        },
        { eventID: eventId }
      );
    } catch {}
  }
  return eventId;
}

export function trackInitiateCheckout(params: {
  contentName: string;
  planId: string;
  value: number;
  currency: string;
  eventId?: string;
}): string {
  const eventId = params.eventId || createEventId('ic');
  const fbq = getFbq();
  if (fbq) {
    try {
      fbq(
        'track',
        'InitiateCheckout',
        {
          content_name: params.contentName,
          content_category: 'Bible Audio Subscription',
          content_ids: [params.planId],
          content_type: 'product',
          value: params.value,
          currency: params.currency,
        },
        { eventID: eventId }
      );
    } catch {}
  }
  return eventId;
}

export function savePendingPurchase(data: Omit<PendingPurchaseData, 'createdAt'>): void {
  if (typeof window === 'undefined') return;
  try {
    const serialized = JSON.stringify({
      ...data,
      createdAt: new Date().toISOString(),
    } satisfies PendingPurchaseData);
    sessionStorage.setItem(PENDING_PURCHASE_KEY, serialized);
    localStorage.setItem(PENDING_PURCHASE_KEY, serialized);
  } catch {}
}

function readPendingPurchase(): PendingPurchaseData | null {
  let raw: string | null = null;
  try {
    raw = sessionStorage.getItem(PENDING_PURCHASE_KEY);
  } catch {}
  if (!raw) {
    try {
      raw = localStorage.getItem(PENDING_PURCHASE_KEY);
    } catch {}
  }
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as PendingPurchaseData;
    if (!parsed || !parsed.createdAt) return null;
    const ageMs = Date.now() - Date.parse(parsed.createdAt);
    if (Number.isFinite(ageMs) && ageMs > PENDING_PURCHASE_TTL_MS) {
      sessionStorage.removeItem(PENDING_PURCHASE_KEY);
      localStorage.removeItem(PENDING_PURCHASE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function trackPurchaseOnce(): { fired: boolean; eventId?: string; value?: number } {
  if (typeof window === 'undefined') return { fired: false };

  try {
    const params = new URLSearchParams(window.location.search);
    const pending = readPendingPurchase();

    const queryPlan = params.get('plan') || '';
    const queryValueRaw = params.get('value');
    const queryValue = queryValueRaw ? Number(queryValueRaw) : NaN;
    const queryCurrency = params.get('currency') || '';
    const queryPaymentId = params.get('payment_id') || '';

    const planId = queryPlan || pending?.planId || '';
    const value = Number.isFinite(queryValue) && queryValue > 0 ? queryValue : pending?.value || 0;
    const currency = (queryCurrency || pending?.currency || 'BRL').toUpperCase();
    const contentName = pending?.planName || (planId ? `Toon Tales Kids (${planId})` : 'Toon Tales Kids');
    // Exige paymentId real para alinhar 100% com o event_id do servidor (purchase_<payment_id>).
    // Sem paymentId real, não dispara no front-end para evitar evento sem deduplicação.
    const paymentId = (queryPaymentId || pending?.paymentId || '').trim();

    if (!planId || !value || value <= 0 || !paymentId) {
      return { fired: false };
    }

    const eventId = buildPurchaseEventId(paymentId);
    const storageKey = `${PURCHASE_TRACKED_PREFIX}${eventId}`;
    if (
      sessionStorage.getItem(storageKey) === '1' ||
      localStorage.getItem(storageKey) === '1'
    ) {
      return { fired: false };
    }

    const fbq = getFbq();
    if (!fbq) {
      return { fired: false };
    }

    fbq(
      'track',
      'Purchase',
      {
        value,
        currency,
        content_name: contentName,
        content_ids: [planId],
        content_type: 'product',
        order_id: paymentId,
      },
      { eventID: eventId }
    );

    sessionStorage.setItem(storageKey, '1');
    localStorage.setItem(storageKey, '1');
    sessionStorage.removeItem(PENDING_PURCHASE_KEY);
    localStorage.removeItem(PENDING_PURCHASE_KEY);
    return { fired: true, eventId, value };
  } catch {
    return { fired: false };
  }
}
