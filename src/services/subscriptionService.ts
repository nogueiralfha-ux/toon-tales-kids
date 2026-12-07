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
  checkoutUrl?: string;
  stripePriceId?: string;
}

export const SUBSCRIPTION_PLANS: PlanDetails[] = [
  {
    id: 'plan-vitalicio',
    slug: 'vitalicio',
    name: '👑 Plano Fundador Pioneiro',
    priceFormatted: 'R$ 1.497,00',
    priceCents: 149700,
    periodLabel: 'ou 12x de R$ 149,70 • acesso completo por 3 anos',
    highlight: true,
    badge: 'LOTE FUNDADOR PIONEIRO • 100 VAGAS',
    description: 'Acesso completo por 3 anos para toda a família a todas as temporadas, Módulo Trilíngue e futuros lançamentos.',
    features: [
      'Acesso ilimitado a todas as Temporadas Bíblicas (1 a 5)',
      'Módulo Trilíngue Completo (Português, Inglês e Espanhol)',
      'Módulo LabKids (Ciência e Bíblia) incluso',
      'Módulo LabKids English (Bilíngue) incluso',
      'Até 3 perfis infantis simultâneos para os filhos',
      'Player cinematográfico com áudio e vídeo 3D',
      'Estúdio de colorir e livros ilustrados em PDF',
      'Sem mensalidades recorrentes durante 3 anos',
    ],
    checkoutUrl: 'https://pay.hotmart.com/T107380286O?off=pflzun2m',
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
      'Acesso às 4 temporadas bíblicas em Português',
      'Até 3 perfis individuais para crianças',
      'Livros ilustrados em PDF + Cadernos P&B para colorir',
      'Sistema de gamificação, quizzes e XP',
      'Relatórios de progresso para os pais',
      'Suporte prioritário via WhatsApp',
    ],
    checkoutUrl: 'https://pay.hotmart.com/T107380286O?off=j8cnv1bc',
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
    description: 'Acesso mensal completo em Português para 1 criança com renovação flexível.',
    features: [
      'Acesso aos episódios das Temporadas 1 a 4 (Português)',
      '1 Perfil infantil ativo',
      'Livros ilustrados em PDF + Estúdio de Pintura 3D',
      'Quizzes de fixação bíblica',
      'Acesso no celular, tablet e computador',
    ],
    checkoutUrl: 'https://pay.hotmart.com/T107380286O?off=323dc9s5',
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

    // Default fallback: Local Storage
    try {
      const stored = localStorage.getItem('toontales_active_session');
      if (stored) {
        const user = JSON.parse(stored);
        return {
          hasActiveSubscription: user.planStatus === 'active',
          plan: user.plan || 'vitalicio',
          status: user.planStatus || 'active',
        };
      }
    } catch {}

    return {
      hasActiveSubscription: true,
      plan: 'vitalicio',
      status: 'active',
    };
  },

  async createCheckoutSession(planSlug: PlanType, userId?: string, email?: string): Promise<{ url: string }> {
    // Try calling the Next.js API route if available
    try {
      const response = await fetch('/api/subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planSlug, userId, email }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.url) return { url: data.url };
      }
    } catch {
      // Fallback
    }

    const plan = SUBSCRIPTION_PLANS.find((p) => p.slug === planSlug) || SUBSCRIPTION_PLANS[0];
    return { url: plan.checkoutUrl || '#planos' };
  },
};
