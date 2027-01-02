import assert from 'node:assert/strict';
import handler, {
  buildPurchaseEventId as serverBuildPurchaseEventId,
  sanitizeErrorSummary,
  sha256Normalized,
} from '../api/webhooks/asaas';
import {
  buildPurchaseEventId as clientBuildPurchaseEventId,
  savePendingPurchase,
  trackPurchaseOnce,
} from '../src/services/metaTracking';

interface MockResponseState {
  statusCode: number;
  body: Record<string, unknown> | null;
  headers: Record<string, string>;
}

function createMockRes() {
  const state: MockResponseState = { statusCode: 200, body: null, headers: {} };
  const res = {
    status(code: number) {
      state.statusCode = code;
      return res;
    },
    json(data: unknown) {
      state.body = data as Record<string, unknown>;
    },
    setHeader(name: string, value: string) {
      state.headers[name] = value;
    },
  };
  return { res, state };
}

class MemoryStorage {
  private map = new Map<string, string>();
  getItem(k: string) {
    return this.map.has(k) ? this.map.get(k)! : null;
  }
  setItem(k: string, v: string) {
    this.map.set(k, String(v));
  }
  removeItem(k: string) {
    this.map.delete(k);
  }
  clear() {
    this.map.clear();
  }
}

interface LogRow {
  payment_id: string;
  event_id: string;
  event_name: string;
  asaas_event: string;
  plan_id: string;
  value: number;
  currency: string;
  status: string;
  action_source?: string;
  included_hashed_pii?: boolean;
  meta_http_status?: number | null;
  meta_events_received?: number | null;
  meta_fbtrace_id?: string | null;
  error_summary?: string | null;
  attempts: number;
  sent_at?: string | null;
  updated_at?: string;
}

interface CapturedMetaCall {
  url: string;
  authHeader: string;
  body: Record<string, unknown>;
}

async function runTests() {
  // 1. Event ID alignment between server and front-end
  assert.equal(serverBuildPurchaseEventId('pay_abc123'), 'purchase_pay_abc123');
  assert.equal(clientBuildPurchaseEventId('pay_abc123'), 'purchase_pay_abc123');
  assert.equal(serverBuildPurchaseEventId('purchase_pay_abc123'), 'purchase_pay_abc123');
  console.log('PASS 1: server & client event_id alignment');

  // 2. Sanitizer redacts secrets and PII
  const sanitized = sanitizeErrorSummary(
    'Failed access_token=EAAsecret1234567890 Bearer EAAanother987654321 email mae@exemplo.com phone 16997327255'
  );
  assert.ok(!sanitized.includes('EAAsecret1234567890'));
  assert.ok(!sanitized.includes('EAAanother987654321'));
  assert.ok(!sanitized.includes('mae@exemplo.com'));
  assert.ok(!sanitized.includes('16997327255'));
  console.log('PASS 2: sanitizeErrorSummary redacts tokens and PII');

  // Mock env + in-memory Supabase PostgREST + Meta Graph API
  process.env.ASAAS_WEBHOOK_TOKEN = 'whsec_test_123';
  process.env.SUPABASE_URL = 'https://mock.supabase.co';
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'srv_mock_key';
  process.env.META_PIXEL_ID = '4478262909063613';
  process.env.META_CAPI_TOKEN = 'EAAmocktoken123456789012345';
  delete process.env.META_CAPI_ACCESS_TOKEN;
  delete process.env.META_TEST_EVENT_CODE;
  delete process.env.META_CAPI_SEND_HASHED_PII;

  const logsTable = new Map<string, LogRow>();
  const attributionTable = new Map<string, Record<string, string>>();
  const metaCalls: CapturedMetaCall[] = [];
  let metaNextStatus = 200;
  let metaNextBody: Record<string, unknown> = {
    events_received: 1,
    fbtrace_id: 'TRACE_OK_001',
  };

  attributionTable.set('pay_abc123', {
    fbp: 'fb.1.1700000000.123456',
    fbc: 'fb.1.1700000000.IwAR_TEST',
    client_user_agent: 'Mozilla/5.0 TestBrowser/1.0',
    event_source_url: 'https://toontaleskids.com.br/',
  });

  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
    const method = (init?.method || 'GET').toUpperCase();
    const headers = new Headers(init?.headers);

    if (url.startsWith('https://graph.facebook.com/')) {
      const parsedBody = JSON.parse(String(init?.body || '{}')) as Record<string, unknown>;
      metaCalls.push({
        url,
        authHeader: headers.get('authorization') || '',
        body: parsedBody,
      });
      return new Response(JSON.stringify(metaNextBody), {
        status: metaNextStatus,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (url.includes('/rest/v1/meta_capi_purchase_logs')) {
      const parsedUrl = new URL(url);
      const paymentFilter = parsedUrl.searchParams.get('payment_id');
      const statusFilter = parsedUrl.searchParams.get('status');
      const filterId = paymentFilter?.startsWith('eq.') ? paymentFilter.slice(3) : '';

      if (method === 'POST') {
        const row = JSON.parse(String(init?.body || '{}')) as LogRow;
        if (logsTable.has(row.payment_id)) {
          return new Response(JSON.stringify({ code: '23505', message: 'duplicate key' }), {
            status: 409,
            headers: { 'Content-Type': 'application/json' },
          });
        }
        logsTable.set(row.payment_id, row);
        return new Response(JSON.stringify([row]), {
          status: 201,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      if (method === 'GET') {
        const row = logsTable.get(filterId);
        return new Response(JSON.stringify(row ? [row] : []), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      if (method === 'PATCH') {
        const existing = logsTable.get(filterId);
        if (!existing) {
          return new Response(JSON.stringify([]), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          });
        }
        if (statusFilter === 'neq.sent' && existing.status === 'sent') {
          return new Response(JSON.stringify([]), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          });
        }
        const patch = JSON.parse(String(init?.body || '{}')) as Partial<LogRow>;
        const updated = { ...existing, ...patch };
        logsTable.set(filterId, updated);
        return new Response(JSON.stringify([updated]), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
    }

    if (url.includes('/rest/v1/checkout_attribution')) {
      const parsedUrl = new URL(url);
      const paymentFilter = parsedUrl.searchParams.get('payment_id');
      const filterId = paymentFilter?.startsWith('eq.') ? paymentFilter.slice(3) : '';
      const row = attributionTable.get(filterId);
      return new Response(JSON.stringify(row ? [row] : []), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (url.includes('/auth/v1/admin/users')) {
      return new Response(JSON.stringify({ users: [] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (url.includes('/auth/v1/admin/invite')) {
      return new Response(JSON.stringify({ id: 'usr_mock_1' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (url.includes('/rest/v1/users')) {
      return new Response(JSON.stringify([]), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (url.includes('api-sandbox.asaas.com/v3/customers/')) {
      return new Response(
        JSON.stringify({
          email: 'mae@exemplo.com',
          mobilePhone: '16997327255',
          name: 'Maria Silva',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(JSON.stringify({}), { status: 200 });
  }) as typeof fetch;

  try {
    const baseWebhookBody = {
      event: 'PAYMENT_CONFIRMED',
      payment: {
        id: 'pay_abc123',
        customer: 'cus_001',
        value: 79.0,
        billingType: 'PIX',
        status: 'CONFIRMED',
        description: 'Toon Tales Kids - Plano Familiar Mensal (Até 3 Filhos)',
        externalReference: JSON.stringify({ planId: 'familiar_mensal', email: 'mae@exemplo.com' }),
      },
    };

    // 3. First PAYMENT_CONFIRMED sends exactly 1 Purchase with zero PII
    const call1 = createMockRes();
    await handler(
      {
        method: 'POST',
        headers: { 'asaas-access-token': 'whsec_test_123' },
        body: baseWebhookBody,
      },
      call1.res
    );
    assert.equal(call1.state.statusCode, 200);
    assert.equal(call1.state.body?.metaCapiResult, 'sent');
    assert.equal(call1.state.body?.metaEventId, 'purchase_pay_abc123');
    assert.equal(metaCalls.length, 1);

    const sent = metaCalls[0];
    assert.equal(sent.url, 'https://graph.facebook.com/v21.0/4478262909063613/events');
    assert.ok(!sent.url.includes('EAAmocktoken'));
    assert.equal(sent.authHeader, 'Bearer EAAmocktoken123456789012345');

    const sentEvent = (sent.body.data as Array<Record<string, unknown>>)[0];
    assert.equal(sentEvent.event_name, 'Purchase');
    assert.equal(sentEvent.event_id, 'purchase_pay_abc123');
    assert.equal(sentEvent.action_source, 'website');
    assert.equal(sentEvent.event_source_url, 'https://toontaleskids.com.br/');

    const userData = sentEvent.user_data as Record<string, unknown>;
    assert.equal(userData.fbp, 'fb.1.1700000000.123456');
    assert.equal(userData.fbc, 'fb.1.1700000000.IwAR_TEST');
    assert.equal(userData.client_user_agent, 'Mozilla/5.0 TestBrowser/1.0');
    assert.deepEqual(userData.country, [sha256Normalized('br')]);
    assert.deepEqual(userData.external_id, [sha256Normalized('pay_abc123')]);
    assert.equal(userData.em, undefined);
    assert.equal(userData.ph, undefined);
    assert.equal(userData.fn, undefined);

    const serializedSent = JSON.stringify(sent.body);
    assert.ok(!serializedSent.includes('mae@exemplo.com'));
    assert.ok(!serializedSent.includes('16997327255'));
    assert.ok(!serializedSent.includes('Maria'));

    const customData = sentEvent.custom_data as Record<string, unknown>;
    assert.equal(customData.currency, 'BRL');
    assert.equal(customData.value, 79);
    assert.deepEqual(customData.content_ids, ['familiar_mensal']);
    assert.equal(customData.order_id, 'pay_abc123');

    const logRow1 = logsTable.get('pay_abc123');
    assert.equal(logRow1?.status, 'sent');
    assert.equal(logRow1?.included_hashed_pii, false);
    assert.equal(logRow1?.meta_http_status, 200);
    assert.equal(logRow1?.meta_events_received, 1);
    assert.equal(logRow1?.meta_fbtrace_id, 'TRACE_OK_001');
    assert.ok(!JSON.stringify(logRow1).includes('mae@exemplo.com'));
    console.log('PASS 3: first PAYMENT_CONFIRMED sends 1 PII-free Purchase and logs sent');

    // 4. Duplicate PAYMENT_RECEIVED for same payment_id is skipped (idempotency)
    const call2 = createMockRes();
    await handler(
      {
        method: 'POST',
        headers: { 'asaas-access-token': 'whsec_test_123' },
        body: { ...baseWebhookBody, event: 'PAYMENT_RECEIVED' },
      },
      call2.res
    );
    assert.equal(call2.state.body?.metaCapiResult, 'duplicate_skipped');
    assert.equal(metaCalls.length, 1);
    console.log('PASS 4: duplicate PAYMENT_RECEIVED blocked by idempotency');

    // 5. Missing META_CAPI_TOKEN records skipped_no_token
    delete process.env.META_CAPI_TOKEN;
    const call3 = createMockRes();
    await handler(
      {
        method: 'POST',
        headers: { 'asaas-access-token': 'whsec_test_123' },
        body: {
          ...baseWebhookBody,
          payment: { ...baseWebhookBody.payment, id: 'pay_notoken' },
        },
      },
      call3.res
    );
    assert.equal(call3.state.body?.metaCapiResult, 'skipped');
    assert.equal(logsTable.get('pay_notoken')?.status, 'skipped_no_token');
    assert.equal(metaCalls.length, 1);
    console.log('PASS 5: missing META_CAPI_TOKEN logs skipped_no_token');

    // 6. Meta HTTP 400 logs error, retry succeeds with attempts=2
    process.env.META_CAPI_TOKEN = 'EAAmocktoken123456789012345';
    metaNextStatus = 400;
    metaNextBody = {
      error: { message: 'Invalid token EAAmocktoken123456789012345 for mae@exemplo.com', code: 190 },
      fbtrace_id: 'TRACE_ERR_400',
    };
    const call4 = createMockRes();
    await handler(
      {
        method: 'POST',
        headers: { 'asaas-access-token': 'whsec_test_123' },
        body: {
          ...baseWebhookBody,
          payment: { ...baseWebhookBody.payment, id: 'pay_retry' },
        },
      },
      call4.res
    );
    assert.equal(call4.state.body?.metaCapiResult, 'error');
    const errLog = logsTable.get('pay_retry');
    assert.equal(errLog?.status, 'error');
    assert.equal(errLog?.meta_http_status, 400);
    assert.ok(!String(errLog?.error_summary).includes('EAAmocktoken'));
    assert.ok(!String(errLog?.error_summary).includes('mae@exemplo.com'));

    // Also verify missing attribution uses system_generated
    const retryEvent = (metaCalls[metaCalls.length - 1].body.data as Array<Record<string, unknown>>)[0];
    assert.equal(retryEvent.action_source, 'system_generated');
    assert.equal(retryEvent.event_source_url, undefined);

    metaNextStatus = 200;
    metaNextBody = { events_received: 1, fbtrace_id: 'TRACE_RETRY_OK' };
    const call5 = createMockRes();
    await handler(
      {
        method: 'POST',
        headers: { 'asaas-access-token': 'whsec_test_123' },
        body: {
          ...baseWebhookBody,
          payment: { ...baseWebhookBody.payment, id: 'pay_retry' },
        },
      },
      call5.res
    );
    assert.equal(call5.state.body?.metaCapiResult, 'sent');
    assert.equal(logsTable.get('pay_retry')?.status, 'sent');
    assert.equal(logsTable.get('pay_retry')?.attempts, 2);
    console.log('PASS 6: error logged sanitized, system_generated fallback, retry succeeds (attempts=2)');

    // 7. Opt-in META_CAPI_SEND_HASHED_PII=true sends ONLY SHA-256 hashes (no plaintext)
    process.env.META_CAPI_SEND_HASHED_PII = 'true';
    process.env.ASAAS_API_KEY = 'asaas_mock_key';
    const call6 = createMockRes();
    await handler(
      {
        method: 'POST',
        headers: { 'asaas-access-token': 'whsec_test_123' },
        body: {
          ...baseWebhookBody,
          payment: { ...baseWebhookBody.payment, id: 'pay_hashed_pii' },
        },
      },
      call6.res
    );
    assert.equal(call6.state.body?.metaCapiResult, 'sent');
    const hashedEvent = (metaCalls[metaCalls.length - 1].body.data as Array<Record<string, unknown>>)[0];
    const hashedUserData = hashedEvent.user_data as Record<string, string[]>;
    assert.equal(hashedUserData.em[0], sha256Normalized('mae@exemplo.com'));
    assert.equal(hashedUserData.ph[0], sha256Normalized('5516997327255'));
    assert.equal(hashedUserData.em[0].length, 64);
    assert.equal(hashedUserData.ph[0].length, 64);
    assert.equal(hashedUserData.fn, undefined);
    assert.ok(!JSON.stringify(hashedEvent).includes('mae@exemplo.com'));
    assert.ok(!JSON.stringify(hashedEvent).includes('16997327255'));
    assert.equal(logsTable.get('pay_hashed_pii')?.included_hashed_pii, true);
    console.log('PASS 7: opt-in hashed PII uses 64-char SHA-256 with zero plaintext');

    // 8. Front-end trackPurchaseOnce aligns eventID and requires paymentId
    const mockSession = new MemoryStorage();
    const mockLocal = new MemoryStorage();
    const fbqCalls: unknown[][] = [];
    (globalThis as unknown as Record<string, unknown>).window = {
      location: { search: '?plan=familiar_mensal&value=79&currency=BRL' },
      fbq: (...args: unknown[]) => fbqCalls.push(args),
    };
    (globalThis as unknown as Record<string, unknown>).sessionStorage = mockSession;
    (globalThis as unknown as Record<string, unknown>).localStorage = mockLocal;

    // Without paymentId -> must NOT fire
    const noPaymentId = trackPurchaseOnce();
    assert.equal(noPaymentId.fired, false);
    assert.equal(fbqCalls.length, 0);

    // With paymentId saved -> fires with purchase_<paymentId>
    savePendingPurchase({
      planId: 'familiar_mensal',
      planName: 'Toon Tales Kids - Familiar',
      value: 79,
      currency: 'BRL',
      paymentId: 'pay_abc123',
    });
    const fired1 = trackPurchaseOnce();
    assert.equal(fired1.fired, true);
    assert.equal(fired1.eventId, 'purchase_pay_abc123');
    assert.equal(fbqCalls.length, 1);
    assert.equal(fbqCalls[0][0], 'track');
    assert.equal(fbqCalls[0][1], 'Purchase');
    assert.deepEqual(fbqCalls[0][3], { eventID: 'purchase_pay_abc123' });

    // Second call -> blocked
    savePendingPurchase({
      planId: 'familiar_mensal',
      planName: 'Toon Tales Kids - Familiar',
      value: 79,
      currency: 'BRL',
      paymentId: 'pay_abc123',
    });
    const fired2 = trackPurchaseOnce();
    assert.equal(fired2.fired, false);
    assert.equal(fbqCalls.length, 1);
    console.log('PASS 8: front-end trackPurchaseOnce aligned eventID & blocks duplicates');
  } finally {
    globalThis.fetch = originalFetch;
    delete (globalThis as unknown as Record<string, unknown>).window;
    delete (globalThis as unknown as Record<string, unknown>).sessionStorage;
    delete (globalThis as unknown as Record<string, unknown>).localStorage;
  }

  console.log('\nALL 8 META CAPI PURCHASE TESTS PASSED.');
}

runTests().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
