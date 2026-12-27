import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { PlanType } from './authService';

export interface PlanDetails {
  id: string;
  slug: PlanType;
  name: string;
  priceFormatted: string;
  priceCents: number;
  periodLabel: string;
  highlight?: boolean;
  badge?: string;
  description: string;
  features: string[];
}

export const SUBSCRIPTION_PLANS: PlanDetails[] = [
  {
    id: 'plan-vitalicio',
    slug: 'vitalicio',
    name: 'Plano Fundador Pioneiro',
    priceFormatted: 'R$ 1.497,00',
    priceCents: 149700,
    periodLabel: 'ou 12x de R$ 149,70 • acesso completo por 3 anos',
    highlight: true,
    badge: 'LOTE FUNDADOR • 100 VAGAS',
    description:
      'Acesso completo por 3 anos para toda a família a todas as temporadas, Módulo Trilíngue e futuros lançamentos.',
    features: [
      'Acesso ilimitado às Temporadas Bíblicas (1 a 5)',
      'Módulo Trilíngue Completo (Português, Inglês e Espanhol)',
      'Canal LabKids Ciências (Português e Inglês) incluso',
      'Até 3 perfis infantis simultâneos para os filhos',
      'Player cinematográfico com áudio e vídeo HD',
      'Estúdio de Pintura online e livros ilustrados em PDF',
      'Sem mensalidades recorrentes durante 3 anos',
    ],
  },
  {
    id: 'plan-familiar',
    slug: 'familiar',
    name: 'Plano Familiar (Até 3 Filhos)',
    priceFormatted: 'R$ 79,00',
    priceCents: 7900,
    periodLabel: 'por mês • até 3 filhos',
    highlight: false,
    badge: 'RECOMENDADO FAMÍLIA',
    description: 'Ideal para famílias com até 3 crianças com perfis individuais e controle parental.',
    features: [
      'Acesso completo às histórias bíblicas em Português',
      'Até 3 perfis individuais para crianças',
      'Livros ilustrados em PDF + Cadernos P&B para colorir',
      'Quizzes bíblicos e Modo Hora de Dormir',
      'Área dos Pais protegida por PIN',
      'Atendimento direto via WhatsApp',
    ],
  },
  {
    id: 'plan-pessoal',
    slug: 'pessoal',
    name: 'Plano Pessoal (1 Filho)',
    priceFormatted: 'R$ 39,90',
    priceCents: 3990,
    periodLabel: 'por mês • cancele quando quiser',
    highlight: false,
    badge: '1 FILHO • FLEXÍVEL',
    description: 'Acesso mensal completo em Português para 1 criança com renovação flexível via Asaas.',
    features: [
      'Histórias bíblicas narradas em Português',
      '1 perfil infantil ativo',
      'Livros ilustrados em PDF + Estúdio de Pintura online',
      'Quizzes de fixação bíblica',
      'Acesso no celular, tablet e computador',
    ],
  },
];

export const subscriptionService = {
  getPlans(): PlanDetails[] {
    return SUBSCRIPTION_PLANS;
  },

  async checkUserSubscription(userId: string): Promise<{
    hasActiveSubscription: boolean;
    plan: PlanType;
    status: string;
    expiresAt?: string;
  }> {
    if (isSupabaseConfigured()) {
      try {
        const { data, error } = await supabase
          .from('subscriptions')
          .select('*, plan:subscription_plans(*)')
          .eq('userId', userId)
          .eq('status', 'ACTIVE')
          .single();

        if (!error && data) {
          return {
            hasActiveSubscription: true,
            plan: (data.plan?.slug as PlanType) || 'familiar',
            status: data.status,
            expiresAt: data.currentPeriodEnd,
          };
        }
      } catch (err) {
        console.warn('[SubscriptionService] Supabase query notice:', err);
      }
    }

    try {
      const stored = localStorage.getItem('toontales_active_session');
      if (stored) {
        const user = JSON.parse(stored) as {
          role?: string;
          plan?: PlanType;
          planStatus?: string;
        };
        const isActivePaid =
          user.role === 'admin' ||
          (user.planStatus === 'active' && Boolean(user.plan) && user.plan !== 'degustacao');
        return {
          hasActiveSubscription: isActivePaid,
          plan: isActivePaid ? user.plan || 'pessoal' : 'degustacao',
          status: isActivePaid ? 'ACTIVE' : user.planStatus || 'INCOMPLETE',
        };
      }
    } catch {}

    return {
      hasActiveSubscription: false,
      plan: 'degustacao',
      status: 'INCOMPLETE',
    };
  },

  async createCheckoutSession(
    planSlug: PlanType,
    _userId?: string,
    email?: string
  ): Promise<{ url: string }> {
    const planIdMap: Record<PlanType, string> = {
      vitalicio: 'vitalicio',
      familiar: 'familiar_mensal',
      pessoal: 'pessoal_mensal',
      degustacao: 'pessoal_mensal',
    };

    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: planIdMap[planSlug] || 'vitalicio',
          email: email || '',
          name: 'Responsável Toon Tales',
        }),
      });

      if (response.ok) {
        const data = (await response.json()) as { checkoutUrl?: string };
        if (data.checkoutUrl) return { url: data.checkoutUrl };
      }
    } catch {}

    return { url: '#planos' };
  },
};
