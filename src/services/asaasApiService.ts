import { authService, PlanType, UserAccount } from './authService';

export type AsaasEventType =
  | 'PAYMENT_CONFIRMED'
  | 'PAYMENT_RECEIVED'
  | 'PAYMENT_OVERDUE'
  | 'PAYMENT_REFUNDED'
  | 'SUBSCRIPTION_DELETED';

export interface AsaasWebhookPayload {
  event: AsaasEventType;
  payment: {
    id: string;
    value: number;
    billingType: 'PIX' | 'CREDIT_CARD' | 'UNDEFINED';
    status: string;
    externalReference?: string;
    customerData: {
      name: string;
      email: string;
      mobilePhone?: string;
      cpfCnpj?: string;
    };
  };
}

export interface AsaasCheckoutRequest {
  planId: string;
  name: string;
  email: string;
  phone: string;
  cpfCnpj: string;
  billingType?: 'PIX' | 'CREDIT_CARD' | 'UNDEFINED';
  affiliateCode?: string;
  fbp?: string;
  fbc?: string;
  eventSourceUrl?: string;
}

export interface AsaasCheckoutResponse {
  ok: boolean;
  mode?: 'sandbox' | 'production' | 'sandbox_unconfigured' | 'local_fallback';
  checkoutUrl: string | null;
  paymentId?: string | null;
  subscriptionId?: string | null;
  status?: string;
  message?: string;
  error?: string;
}

export interface WebhookLogItem {
  id: string;
  timestamp: string;
  event: string;
  buyerName: string;
  buyerEmail: string;
  planAssigned: PlanType;
  priceDisplay: string;
  transactionId: string;
  status: 'success' | 'error';
}

const STORAGE_WEBHOOKS_KEY = 'toontales_asaas_webhooks_log';

function mapExternalRefToPlan(rawRef: string | undefined, value: number): PlanType {
  if (rawRef) {
    if (rawRef.includes('familiar')) return 'familiar';
    if (rawRef.includes('pessoal')) return 'pessoal';
    if (rawRef.includes('vitalicio')) return 'vitalicio';
  }
  if (value <= 50) return 'pessoal';
  if (value <= 120) return 'familiar';
  return 'vitalicio';
}

export const asaasApiService = {
  async createCheckout(payload: AsaasCheckoutRequest): Promise<AsaasCheckoutResponse> {
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        return {
          ok: true,
          mode: 'local_fallback',
          checkoutUrl: null,
          message:
            'Endpoint /api/checkout disponível no deploy Vercel (ou com vercel dev). Você pode simular ou falar com o suporte.',
        };
      }

      const data = (await response.json()) as AsaasCheckoutResponse;
      if (!response.ok && !data.error) {
        return {
          ok: false,
          checkoutUrl: null,
          error: `Falha ao iniciar checkout Asaas (HTTP ${response.status}).`,
        };
      }
      return data;
    } catch {
      return {
        ok: true,
        mode: 'local_fallback',
        checkoutUrl: null,
        message: 'Ambiente sem serverless /api ativo neste momento.',
      };
    }
  },

  getLogs(): WebhookLogItem[] {
    try {
      const stored = localStorage.getItem(STORAGE_WEBHOOKS_KEY);
      return stored ? (JSON.parse(stored) as WebhookLogItem[]) : [];
    } catch {
      return [];
    }
  },

  saveLog(log: WebhookLogItem) {
    try {
      const logs = this.getLogs();
      logs.unshift(log);
      localStorage.setItem(STORAGE_WEBHOOKS_KEY, JSON.stringify(logs.slice(0, 50)));
    } catch {}
  },

  clearLogs() {
    try {
      localStorage.removeItem(STORAGE_WEBHOOKS_KEY);
    } catch {}
  },

  processWebhook(payload: AsaasWebhookPayload): { success: boolean; message: string; user?: UserAccount } {
    const { event, payment } = payload;
    const customer = payment.customerData;
    const plan = mapExternalRefToPlan(payment.externalReference, payment.value);

    if (event === 'PAYMENT_CONFIRMED' || event === 'PAYMENT_RECEIVED') {
      const users = authService.getUsers();
      const existing = users.find((u) => u.email.toLowerCase() === customer.email.toLowerCase());

      let resultingUser: UserAccount;
      if (existing) {
        authService.updateUserPlan(existing.id, plan, 'active');
        resultingUser = { ...existing, plan, planStatus: 'active' };
      } else {
        const reg = authService.register({
          name: customer.name,
          email: customer.email,
          phone: customer.mobilePhone,
          plan,
        });
        resultingUser = reg.user!;
      }

      this.saveLog({
        id: 'log-' + Date.now(),
        timestamp: new Date().toISOString(),
        event,
        buyerName: customer.name,
        buyerEmail: customer.email,
        planAssigned: plan,
        priceDisplay: `BRL ${payment.value.toFixed(2)}`,
        transactionId: payment.id,
        status: 'success',
      });

      return {
        success: true,
        message: `Acesso liberado via Asaas para ${customer.name} (${plan.toUpperCase()})!`,
        user: resultingUser,
      };
    }

    if (event === 'PAYMENT_REFUNDED' || event === 'PAYMENT_OVERDUE' || event === 'SUBSCRIPTION_DELETED') {
      const users = authService.getUsers();
      const existing = users.find((u) => u.email.toLowerCase() === customer.email.toLowerCase());
      if (existing) {
        authService.updateUserPlan(existing.id, 'degustacao', 'expired');
      }

      this.saveLog({
        id: 'log-' + Date.now(),
        timestamp: new Date().toISOString(),
        event,
        buyerName: customer.name,
        buyerEmail: customer.email,
        planAssigned: 'degustacao',
        priceDisplay: `BRL ${payment.value.toFixed(2)}`,
        transactionId: payment.id,
        status: 'success',
      });

      return {
        success: true,
        message: `Status Asaas atualizado (${event}): ${customer.email}`,
      };
    }

    return { success: false, message: 'Evento Asaas não suportado' };
  },

  simulateTestPurchase(name: string, email: string, phone: string, plan: PlanType) {
    const priceMap: Record<PlanType, { ref: string; price: number }> = {
      vitalicio: { ref: 'vitalicio', price: 1497.0 },
      familiar: { ref: 'familiar_mensal', price: 79.0 },
      pessoal: { ref: 'pessoal_mensal', price: 39.9 },
      degustacao: { ref: 'degustacao', price: 0.0 },
    };

    const target = priceMap[plan];

    return this.processWebhook({
      event: 'PAYMENT_CONFIRMED',
      payment: {
        id: 'pay_sandbox_' + Math.random().toString(36).substring(2, 9).toUpperCase(),
        value: target.price,
        billingType: 'PIX',
        status: 'CONFIRMED',
        externalReference: JSON.stringify({ planId: target.ref, email }),
        customerData: {
          name,
          email,
          mobilePhone: phone,
        },
      },
    });
  },
};
