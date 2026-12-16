// Configuração Oficial de Planos e Checkout via Asaas API v3

export type SupportedCurrency = 'BRL' | 'USD' | 'EUR';

export interface CurrencyPricing {
  currency: SupportedCurrency;
  symbol: string;
  priceDisplay: string;
  cashPrice: number;
  installmentPrice: string;
}

export interface PlanConfig {
  id: string;
  name: string;
  badge: string;
  billingType: 'recorrente_mensal' | 'taxa_unica_anual' | 'vitalicio_taxa_unica';
  asaasMode: 'subscription' | 'payment';
  maxInstallments?: number;
  prices: Record<SupportedCurrency, CurrencyPricing>;
  features: string[];
}

export const CHECKOUT_PLANS_CONFIG: Record<string, PlanConfig> = {
  pessoal_mensal: {
    id: 'pessoal_mensal',
    name: 'Plano Pessoal Mensal (1 Filho)',
    badge: 'Cobrança Mensal',
    billingType: 'recorrente_mensal',
    asaasMode: 'subscription',
    prices: {
      BRL: {
        currency: 'BRL',
        symbol: 'R$',
        priceDisplay: 'R$ 39,90 / mês',
        cashPrice: 39.9,
        installmentPrice: 'R$ 39,90/mês',
      },
      USD: {
        currency: 'USD',
        symbol: '$',
        priceDisplay: '$ 7.90 / month',
        cashPrice: 7.9,
        installmentPrice: '$ 7.90/mo',
      },
      EUR: {
        currency: 'EUR',
        symbol: '€',
        priceDisplay: '€ 6.90 / mois',
        cashPrice: 6.9,
        installmentPrice: '€ 6.90/mois',
      },
    },
    features: [
      '1 perfil individual para seu filho',
      'Catálogo completo em áudio e vídeo HD (Português)',
      'Livros ilustrados em PDF e caderno P&B para imprimir',
      'Estúdio de Pintura online e Modo Hora de Dormir',
      'Quizzes bíblicos interativos',
    ],
  },
  pessoal_anual: {
    id: 'pessoal_anual',
    name: 'Combo Anual Pessoal (1 Filho)',
    badge: 'Anual Individual',
    billingType: 'taxa_unica_anual',
    asaasMode: 'payment',
    maxInstallments: 12,
    prices: {
      BRL: {
        currency: 'BRL',
        symbol: 'R$',
        priceDisplay: '12x R$ 49,90 (ou R$ 598,80 / ano)',
        cashPrice: 598.8,
        installmentPrice: '12x R$ 49,90',
      },
      USD: {
        currency: 'USD',
        symbol: '$',
        priceDisplay: '$ 118.80 / year',
        cashPrice: 118.8,
        installmentPrice: '$ 118.80/yr',
      },
      EUR: {
        currency: 'EUR',
        symbol: '€',
        priceDisplay: '€ 106.80 / an',
        cashPrice: 106.8,
        installmentPrice: '€ 106.80/an',
      },
    },
    features: [
      '1 perfil individual para seu filho',
      'Catálogo completo em áudio e vídeo HD (Português)',
      'Bônus: 30 aulas LabKids Ciências em Português',
      'Kit 100 Atividades A4 e Estúdio de Pintura online',
      'Modo Hora de Dormir com timer e quizzes',
    ],
  },
  familiar_mensal: {
    id: 'familiar_mensal',
    name: 'Plano Familiar Mensal (Até 3 Filhos)',
    badge: 'Mais Escolhido · Família',
    billingType: 'recorrente_mensal',
    asaasMode: 'subscription',
    prices: {
      BRL: {
        currency: 'BRL',
        symbol: 'R$',
        priceDisplay: 'R$ 79,00 / mês',
        cashPrice: 79.0,
        installmentPrice: 'R$ 79,00/mês',
      },
      USD: {
        currency: 'USD',
        symbol: '$',
        priceDisplay: '$ 15.90 / month',
        cashPrice: 15.9,
        installmentPrice: '$ 15.90/mo',
      },
      EUR: {
        currency: 'EUR',
        symbol: '€',
        priceDisplay: '€ 14.90 / mois',
        cashPrice: 14.9,
        installmentPrice: '€ 14.90/mois',
      },
    },
    features: [
      'Até 3 perfis simultâneos para os filhos',
      'Catálogo completo em áudio e vídeo HD (Português)',
      'Painel dos Pais com senha PIN e controle de tempo',
      'Estúdio de Pintura online e caderno P&B para imprimir',
      'Quizzes bíblicos e Modo Hora de Dormir',
    ],
  },
  familiar_anual: {
    id: 'familiar_anual',
    name: 'Combo Anual Familiar (Até 3 Filhos)',
    badge: 'Anual Família',
    billingType: 'taxa_unica_anual',
    asaasMode: 'payment',
    maxInstallments: 12,
    prices: {
      BRL: {
        currency: 'BRL',
        symbol: 'R$',
        priceDisplay: '12x R$ 97,00 (ou R$ 1.164,00 / ano)',
        cashPrice: 1164.0,
        installmentPrice: '12x R$ 97,00',
      },
      USD: {
        currency: 'USD',
        symbol: '$',
        priceDisplay: '$ 238.80 / year',
        cashPrice: 238.8,
        installmentPrice: '$ 238.80/yr',
      },
      EUR: {
        currency: 'EUR',
        symbol: '€',
        priceDisplay: '€ 214.80 / an',
        cashPrice: 214.8,
        installmentPrice: '€ 214.80/an',
      },
    },
    features: [
      'Até 3 perfis simultâneos para os filhos',
      'Catálogo completo em áudio e vídeo HD (Português)',
      'Bônus: 30 aulas LabKids Ciências em Português',
      'Kit 100 Atividades A4 + Estúdio de Pintura online',
      'Painel dos Pais com senha PIN e relatórios',
    ],
  },
  vitalicio: {
    id: 'vitalicio',
    name: 'Plano Fundador Pioneiro (3 Anos · Família)',
    badge: 'Lote Fundador · 3 Anos',
    billingType: 'vitalicio_taxa_unica',
    asaasMode: 'payment',
    maxInstallments: 12,
    prices: {
      BRL: {
        currency: 'BRL',
        symbol: 'R$',
        priceDisplay: '12x R$ 149,70 (ou R$ 1.497,00 à vista)',
        cashPrice: 1497.0,
        installmentPrice: '12x R$ 149,70',
      },
      USD: {
        currency: 'USD',
        symbol: '$',
        priceDisplay: '$ 299.00 (Founders Access • 3 Years)',
        cashPrice: 299.0,
        installmentPrice: '$ 299.00',
      },
      EUR: {
        currency: 'EUR',
        symbol: '€',
        priceDisplay: '€ 269.00 (Accès Fondateur • 3 Ans)',
        cashPrice: 269.0,
        installmentPrice: '€ 269.00',
      },
    },
    features: [
      'Acesso completo por 3 anos sem mensalidades',
      'Lote limitado de 100 famílias fundadoras',
      'Todas as 5 temporadas + lançamentos futuros',
      'Módulo Trilíngue completo (Português, Inglês e Espanhol)',
      'Canal LabKids Ciências (Português e Inglês) incluso',
      'Kit 100 Atividades A4 e downloads em MP3 para viagens',
    ],
  },
  kit_atividades_100: {
    id: 'kit_atividades_100',
    name: 'Kit 100 Aventuras Bíblicas para Imprimir (A4)',
    badge: 'Material Impresso A4',
    billingType: 'vitalicio_taxa_unica',
    asaasMode: 'payment',
    maxInstallments: 3,
    prices: {
      BRL: {
        currency: 'BRL',
        symbol: 'R$',
        priceDisplay: 'R$ 27,90 (Taxa Única)',
        cashPrice: 27.9,
        installmentPrice: 'R$ 27,90',
      },
      USD: {
        currency: 'USD',
        symbol: '$',
        priceDisplay: '$ 5.90 (One-time)',
        cashPrice: 5.9,
        installmentPrice: '$ 5.90',
      },
      EUR: {
        currency: 'EUR',
        symbol: '€',
        priceDisplay: '€ 4.90',
        cashPrice: 4.9,
        installmentPrice: '€ 4.90',
      },
    },
    features: [
      '100 páginas de atividades em formato A4 para imprimir',
      '30 desenhos para colorir em traço limpo (economia de tinta)',
      '30 labirintos e caça-palavras bíblicos',
      '20 quizzes e 20 páginas de caligrafia bíblica',
    ],
  },
  labkids_unico: {
    id: 'labkids_unico',
    name: 'LabKids Ciências (Pagamento Único)',
    badge: 'Acesso Fundador LabKids',
    billingType: 'vitalicio_taxa_unica',
    asaasMode: 'payment',
    maxInstallments: 6,
    prices: {
      BRL: {
        currency: 'BRL',
        symbol: 'R$',
        priceDisplay: 'R$ 57,00 (Taxa Única)',
        cashPrice: 57.0,
        installmentPrice: 'R$ 57,00',
      },
      USD: {
        currency: 'USD',
        symbol: '$',
        priceDisplay: '$ 12.90 (One-time)',
        cashPrice: 12.9,
        installmentPrice: '$ 12.90',
      },
      EUR: {
        currency: 'EUR',
        symbol: '€',
        priceDisplay: '€ 11.90',
        cashPrice: 11.9,
        installmentPrice: '€ 11.90',
      },
    },
    features: [
      'Acesso completo às 30 aulas animadas em Full HD',
      '5 trilhas científicas adaptadas para crianças',
      '90 quizzes interativos com XP',
      'Garantia de 7 dias',
    ],
  },
  combo_labkids_unico: {
    id: 'combo_labkids_unico',
    name: 'Combo Tudo (LabKids + Histórias)',
    badge: 'Combo Completo',
    billingType: 'vitalicio_taxa_unica',
    asaasMode: 'payment',
    maxInstallments: 10,
    prices: {
      BRL: {
        currency: 'BRL',
        symbol: 'R$',
        priceDisplay: 'R$ 97,90 (Taxa Única)',
        cashPrice: 97.9,
        installmentPrice: 'R$ 97,90',
      },
      USD: {
        currency: 'USD',
        symbol: '$',
        priceDisplay: '$ 19.90 (One-time)',
        cashPrice: 19.9,
        installmentPrice: '$ 19.90',
      },
      EUR: {
        currency: 'EUR',
        symbol: '€',
        priceDisplay: '€ 17.90',
        cashPrice: 17.9,
        installmentPrice: '€ 17.90',
      },
    },
    features: [
      '30 aulas LabKids de ciências',
      'Histórias bíblicas em áudio cinematográfico',
      'Kit 100 Atividades em PDF A4 + Estúdio de Pintura online',
      'Acesso imediato em Português',
    ],
  },
};

export interface CapturedLead {
  id: string;
  name: string;
  email: string;
  phone: string;
  cpfCnpj?: string;
  planId: string;
  planName: string;
  planPrice: string;
  currency: SupportedCurrency;
  status: 'initiated' | 'abandoned' | 'completed';
  createdAt: string;
  lastStep: string;
}

export const saveLeadCapture = (leadData: Omit<CapturedLead, 'id' | 'createdAt'>): CapturedLead => {
  const id = 'lead_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
  const newLead: CapturedLead = {
    ...leadData,
    id,
    createdAt: new Date().toISOString(),
  };

  try {
    const existingRaw = localStorage.getItem('toontales_captured_leads');
    const leads: CapturedLead[] = existingRaw ? (JSON.parse(existingRaw) as CapturedLead[]) : [];

    const existingIndex = leads.findIndex(
      (l) => l.email === newLead.email || l.phone === newLead.phone
    );
    if (existingIndex >= 0) {
      leads[existingIndex] = { ...leads[existingIndex], ...newLead };
    } else {
      leads.unshift(newLead);
    }

    localStorage.setItem('toontales_captured_leads', JSON.stringify(leads));
  } catch (err) {
    console.error('Erro ao salvar lead:', err);
  }

  return newLead;
};

export const getCapturedLeads = (): CapturedLead[] => {
  try {
    const existingRaw = localStorage.getItem('toontales_captured_leads');
    return existingRaw ? (JSON.parse(existingRaw) as CapturedLead[]) : [];
  } catch {
    return [];
  }
};
