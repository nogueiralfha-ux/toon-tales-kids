import React, { useEffect, useState } from 'react';
import {
  CheckCircle,
  Copy,
  WhatsappLogo,
  ShieldCheck,
  Sparkle,
  UsersThree,
  Medal,
  ArrowRight,
  Clock,
  CurrencyDollar,
  LinkSimple,
  MagnifyingGlass,
  WarningCircle,
} from '@phosphor-icons/react';
import { FounderCrownEmblem } from './icons/BrandIcons';
import {
  AFFILIATE_PLAN_OPTIONS,
  AFFILIATE_TIERS,
  calculateAffiliateEstimate,
  sanitizeAffiliateCode,
} from '../services/affiliateTracking';
import { SITE_URL } from '../config/site';

interface AffiliatesPageViewProps {
  onBackHome?: () => void;
}

interface AffiliateCommissionItem {
  id: string;
  asaasPaymentId: string;
  buyerEmailMasked: string;
  planId: string;
  grossAmount: number;
  commissionRate: number;
  commissionAmount: number;
  status: 'pending_d15' | 'available' | 'paid' | 'reversed';
  availableAt: string;
  paidAt: string | null;
  createdAt: string;
}

interface AffiliateProfileSummary {
  code: string;
  name: string;
  founderSlot: number | null;
  tier: 'semeador' | 'embaixador' | 'fundador_elite';
  status: 'active' | 'paused';
  referralUrl: string;
  pendingD15?: number;
  available?: number;
  paid?: number;
  referralsCount?: number;
  commissions?: AffiliateCommissionItem[];
}

function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function statusBadge(status: AffiliateCommissionItem['status']) {
  switch (status) {
    case 'available':
      return { label: 'Disponível PIX', cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30' };
    case 'paid':
      return { label: 'Pago', cls: 'bg-sky-500/20 text-sky-300 border-sky-400/30' };
    case 'reversed':
      return { label: 'Estornado', cls: 'bg-rose-500/20 text-rose-300 border-rose-400/30' };
    default:
      return { label: 'Carência D+15', cls: 'bg-amber-500/20 text-amber-200 border-amber-400/30' };
  }
}

export const AffiliatesPageView: React.FC<AffiliatesPageViewProps> = ({ onBackHome }) => {
  const [founderLimit, setFounderLimit] = useState<number>(50);
  const [remainingSlots, setRemainingSlots] = useState<number>(50);

  // Simulator
  const [selectedPlanId, setSelectedPlanId] = useState<string>('pessoal_mensal');
  const [salesCount, setSalesCount] = useState<number>(10);

  // Registration / Lookup
  const [panelMode, setPanelMode] = useState<'register' | 'lookup'>('register');
  const [regName, setRegName] = useState<string>('');
  const [regEmail, setRegEmail] = useState<string>('');
  const [regWhatsapp, setRegWhatsapp] = useState<string>('');
  const [regPixKey, setRegPixKey] = useState<string>('');
  const [regCode, setRegCode] = useState<string>('');
  const [regLoading, setRegLoading] = useState<boolean>(false);
  const [regError, setRegError] = useState<string | null>(null);
  const [regSuccessAlready, setRegSuccessAlready] = useState<boolean>(false);

  const [lookupCode, setLookupCode] = useState<string>('');
  const [lookupEmail, setLookupEmail] = useState<string>('');
  const [lookupLoading, setLookupLoading] = useState<boolean>(false);
  const [lookupError, setLookupError] = useState<string | null>(null);

  const [activeAffiliate, setActiveAffiliate] = useState<AffiliateProfileSummary | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/affiliates?action=stats')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data && data.ok) {
          if (typeof data.founderLimit === 'number') setFounderLimit(data.founderLimit);
          if (typeof data.remainingSlots === 'number') setRemainingSlots(data.remainingSlots);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const estimate = calculateAffiliateEstimate(selectedPlanId, salesCount);
  const activeReferralLink = activeAffiliate?.referralUrl || `${SITE_URL}/?ref=SEUCODIGO`;

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {}
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);
    setRegSuccessAlready(false);
    setRegLoading(true);
    try {
      const response = await fetch('/api/affiliates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: regName.trim(),
          email: regEmail.trim(),
          whatsapp: regWhatsapp.trim(),
          pixKey: regPixKey.trim(),
          code: sanitizeAffiliateCode(regCode),
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.ok) {
        setRegError(data.error || 'Não foi possível concluir seu cadastro agora.');
        return;
      }
      setActiveAffiliate(data.affiliate);
      setRegSuccessAlready(Boolean(data.alreadyRegistered));
      if (!data.alreadyRegistered) {
        setRemainingSlots((prev) => Math.max(0, prev - 1));
      }
    } catch {
      setRegError('Erro de conexão ao ativar seu link. Tente novamente em instantes.');
    } finally {
      setRegLoading(false);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    setLookupLoading(true);
    try {
      const code = sanitizeAffiliateCode(lookupCode);
      const email = lookupEmail.trim().toLowerCase();
      const response = await fetch(
        `/api/affiliates?action=lookup&code=${encodeURIComponent(code)}&email=${encodeURIComponent(email)}`
      );
      const data = await response.json();
      if (!response.ok || !data.ok) {
        setLookupError(data.error || 'Código ou e-mail não encontrados.');
        return;
      }
      setActiveAffiliate(data.affiliate);
    } catch {
      setLookupError('Erro de conexão ao consultar seu painel.');
    } finally {
      setLookupLoading(false);
    }
  };

  const promoScripts = [
    {
      id: 'igreja',
      title: 'Grupo da Igreja / EBD',
      text: `Pessoal, preciso compartilhar algo que transformou a rotina aqui em casa! 🙏 Descobrimos o Toon Tales Kids: histórias da Bíblia em áudio cinematográfico, vídeos HD e desenhos para imprimir, 100% sem anúncios (e ainda tem inglês e espanhol). As crianças pedem para ouvir antes de dormir! Dá para ouvir o Episódio 1 grátis aqui: ${activeReferralLink}`,
    },
    {
      id: 'maes',
      title: 'Grupo de Mães / Escola',
      text: `Mães, para quem também quer tirar as crianças dos vídeos agitados do YouTube: estou usando o Toon Tales Kids aqui em casa. São 5 temporadas bíblicas com áudio calmo, livros em PDF para colorir e controle parental com PIN. A partir de R$ 39,90/mês com 7 dias de garantia. Vale testar a prévia grátis: ${activeReferralLink}`,
    },
    {
      id: 'stories',
      title: 'Stories / Status do WhatsApp',
      text: `Troque telas agitadas por histórias da Bíblia que seu filho pede para ouvir de novo! ✨\n5 temporadas • 41 episódios • Zero anúncios • Livros PDF + 3 idiomas.\nOuça o Episódio 1 grátis aqui 👇\n${activeReferralLink}`,
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-12 text-[#FAF5EC]">
      {/* HERO */}
      <section className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#0E2921] via-[#091C16] to-[#081813] border border-[#D4942A]/35 p-6 sm:p-10 shadow-2xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F4B942] text-[#081813] text-[11px] sm:text-xs font-black uppercase tracking-wider">
            <FounderCrownEmblem className="w-4 h-4" />
            <span>Turma Fundadora · {remainingSlots} de {founderLimit} vagas abertas</span>
          </span>
          {onBackHome && (
            <button
              type="button"
              onClick={onBackHome}
              className="text-xs font-bold text-[#A9BDB5] hover:text-white underline cursor-pointer"
            >
              Voltar para a plataforma
            </button>
          )}
        </div>

        <div className="space-y-3 max-w-3xl">
          <h1 className="font-editorial text-3xl sm:text-5xl text-white leading-tight">
            Programa de Afiliados Fundadores
          </h1>
          <p className="text-sm sm:text-base text-[#FAF5EC]/80 leading-relaxed">
            Compartilhe histórias da Bíblia com outras famílias, escolas bíblicas e igrejas. Os{' '}
            <strong className="text-[#F4B942]">primeiros 50 parceiros</strong> travam comissão{' '}
            <strong className="text-white">recorrente vitalícia de 35% a 45% no PIX</strong> enquanto o indicado permanecer assinante.
          </p>
        </div>

        <div className="rounded-2xl bg-[#153127]/90 border border-[#D4942A]/40 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Sparkle className="w-6 h-6 text-[#F4B942] shrink-0 mt-0.5" weight="duotone" />
            <div className="space-y-1">
              <p className="font-bold text-white text-sm sm:text-base">
                Indique apenas 3 famílias e sua assinatura sai de graça todo mês
              </p>
              <p className="text-xs text-[#A9BDB5]">
                No plano Pessoal (R$ 39,90/mês), 35% = R$ 13,97/mês por família → 3 indicações = R$ 41,90/mês recorrente!
              </p>
            </div>
          </div>
          <a
            href="#ativar-link"
            className="px-6 py-3 rounded-full bg-[#F2542D] hover:bg-[#D9421E] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shrink-0 transition-colors"
          >
            <span>Ativar meu link agora</span>
            <ArrowRight className="w-4 h-4" weight="bold" />
          </a>
        </div>
      </section>

      {/* TABELA DE COMPENSAÇÃO */}
      <section className="space-y-5">
        <div className="space-y-1">
          <h2 className="font-editorial text-2xl sm:text-3xl text-white flex items-center gap-2.5">
            <Medal className="w-6 h-6 text-[#F4B942]" weight="duotone" />
            <span>Plano de Compensação — Turma Fundadora</span>
          </h2>
          <p className="text-xs sm:text-sm text-[#A9BDB5]">
            Sua comissão sobe automaticamente conforme suas indicações ativas crescem.
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-white/15 bg-[#0E231C]">
          <table className="w-full text-left text-xs sm:text-sm min-w-[600px]">
            <thead className="bg-[#091C16] text-[#F4B942] uppercase text-[11px] tracking-wider">
              <tr>
                <th className="p-4">Produto</th>
                <th className="p-4">Semeador (1–9 ativas)</th>
                <th className="p-4">Embaixador (10–29 ativas)</th>
                <th className="p-4">Fundador Elite (30+ ativas)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-[#FAF5EC]/90">
              <tr>
                <td className="p-4 font-bold text-white">
                  Mensal (R$ 39,90 ou R$ 79,00)
                  <span className="block text-[11px] font-normal text-emerald-300">Recorrente todo mês</span>
                </td>
                <td className="p-4">35% recorrente</td>
                <td className="p-4 text-[#F2542D] font-bold">40% recorrente</td>
                <td className="p-4 text-[#F4B942] font-bold">45% recorrente</td>
              </tr>
              <tr>
                <td className="p-4 font-bold text-white">
                  Fundador Pioneiro (R$ 1.497,00) & Anuais
                  <span className="block text-[11px] font-normal text-[#A9BDB5]">Comissão alta na venda</span>
                </td>
                <td className="p-4">30% (R$ 449,10)</td>
                <td className="p-4 text-[#F2542D] font-bold">35% (R$ 523,95)</td>
                <td className="p-4 text-[#F4B942] font-bold">40% (R$ 598,80)</td>
              </tr>
              <tr>
                <td className="p-4 font-bold text-white">
                  Kit 100 PDFs (R$ 27,90) & Avulsos
                  <span className="block text-[11px] font-normal text-[#A9BDB5]">Porta de entrada rápida</span>
                </td>
                <td className="p-4">40% (R$ 11,16)</td>
                <td className="p-4 text-[#F2542D] font-bold">45% (R$ 12,55)</td>
                <td className="p-4 text-[#F4B942] font-bold">50% (R$ 13,95)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* SIMULADOR INTERATIVO */}
      <section className="rounded-[28px] bg-[#0E231C] border border-white/15 p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-editorial text-2xl text-white flex items-center gap-2">
              <CurrencyDollar className="w-6 h-6 text-[#F4B942]" weight="duotone" />
              <span>Simulador Real de Ganhos</span>
            </h2>
            <p className="text-xs text-[#A9BDB5]">
              Escolha o plano e arraste para calcular quanto cai no seu PIX.
            </p>
          </div>
          <span className="px-3.5 py-1.5 rounded-full bg-white/10 text-[#F4B942] text-xs font-bold">
            Nível {estimate.tierName} · {estimate.ratePercent}%
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {AFFILIATE_PLAN_OPTIONS.slice(0, 6).map((plan) => (
            <button
              key={plan.id}
              type="button"
              onClick={() => setSelectedPlanId(plan.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                selectedPlanId === plan.id
                  ? 'bg-[#F4B942] text-[#081813] border-[#F4B942]'
                  : 'bg-[#091C16] text-[#FAF5EC]/80 border-white/15 hover:border-white/35'
              }`}
            >
              {plan.shortLabel}
            </button>
          ))}
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-xs text-[#FAF5EC]/80">
            <span>
              Indicações {estimate.isRecurring ? 'ativas' : 'no mês'}:{' '}
              <strong className="text-[#F4B942] text-sm">{salesCount}</strong>
            </span>
            <span>
              Por venda: <strong className="text-white">{formatBRL(estimate.unitCommission)}</strong>
            </span>
          </div>
          <input
            type="range"
            min="1"
            max="60"
            value={salesCount}
            onChange={(e) => setSalesCount(Number(e.target.value))}
            aria-label="Quantidade de indicações"
            className="w-full h-2.5 bg-[#153127] rounded-lg appearance-none cursor-pointer accent-[#F2542D]"
          />
          <div className="flex justify-between text-[11px] text-[#A9BDB5]">
            <span>1</span>
            <span>10 (Embaixador)</span>
            <span>30 (Fundador Elite)</span>
            <span>60</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-[#081813] border border-white/10 p-4 space-y-1">
            <span className="text-[11px] text-[#A9BDB5] uppercase font-bold">Comissão Unitária</span>
            <p className="text-xl font-black text-white">{formatBRL(estimate.unitCommission)}</p>
          </div>
          <div className="rounded-2xl bg-[#153127] border border-[#F4B942]/40 p-4 space-y-1 sm:col-span-2 flex flex-col justify-center">
            <span className="text-[11px] text-[#F4B942] uppercase font-bold">
              {estimate.isRecurring ? 'Ganho Mensal Recorrente Estimado' : 'Ganho Total Estimado'}
            </span>
            <p className="text-2xl sm:text-3xl font-black text-[#F4B942]">
              {formatBRL(estimate.totalCommission)}
              {estimate.isRecurring ? ' / mês' : ''}
            </p>
          </div>
        </div>
      </section>

      {/* CADASTRO / PAINEL DO AFILIADO */}
      <section id="ativar-link" className="rounded-[28px] bg-[#0E231C] border border-white/15 p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
          <button
            type="button"
            onClick={() => setPanelMode('register')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer ${
              panelMode === 'register'
                ? 'bg-[#F2542D] text-white'
                : 'bg-[#091C16] text-[#A9BDB5] hover:text-white'
            }`}
          >
            <LinkSimple className="w-4 h-4" weight="bold" />
            <span>Ativar meu link de Fundador</span>
          </button>
          <button
            type="button"
            onClick={() => setPanelMode('lookup')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer ${
              panelMode === 'lookup'
                ? 'bg-[#F4B942] text-[#081813]'
                : 'bg-[#091C16] text-[#A9BDB5] hover:text-white'
            }`}
          >
            <MagnifyingGlass className="w-4 h-4" weight="bold" />
            <span>Já sou Afiliado (Consultar Saldo)</span>
          </button>
        </div>

        {/* RESULTADO / PAINEL ATIVO */}
        {activeAffiliate && (
          <div className="rounded-2xl bg-[#153127] border border-emerald-400/40 p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-bold">
                  <CheckCircle className="w-3.5 h-3.5" weight="fill" />
                  {regSuccessAlready ? 'Seu link já estava ativo!' : 'Link Fundador Ativado!'}
                </span>
                <h3 className="text-xl font-bold text-white">
                  Olá, {activeAffiliate.name}!
                </h3>
                <p className="text-xs text-[#A9BDB5]">
                  {activeAffiliate.founderSlot
                    ? `Vaga Fundadora #${activeAffiliate.founderSlot} de ${founderLimit} · `
                    : ''}
                  Nível: <strong className="text-[#F4B942]">{AFFILIATE_TIERS.find((t) => t.key === activeAffiliate.tier)?.name || activeAffiliate.tier}</strong>
                </p>
              </div>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `Conheça o Toon Tales Kids — histórias da Bíblia em áudio e vídeo HD sem anúncios! Ouça o Episódio 1 grátis: ${activeAffiliate.referralUrl}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-2 transition-colors"
              >
                <WhatsappLogo className="w-4 h-4" weight="fill" />
                <span>Compartilhar no WhatsApp</span>
              </a>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                readOnly
                value={activeAffiliate.referralUrl}
                aria-label="Seu link pessoal de afiliado"
                className="flex-1 px-4 py-3 rounded-xl bg-[#081813] border border-white/15 text-xs sm:text-sm font-mono text-[#F4B942]"
              />
              <button
                type="button"
                onClick={() => handleCopy('link', activeAffiliate.referralUrl)}
                className="px-5 py-3 rounded-xl bg-[#F4B942] hover:bg-[#eab034] text-[#081813] font-bold text-xs flex items-center justify-center gap-2 shrink-0 cursor-pointer"
              >
                <Copy className="w-4 h-4" weight="bold" />
                <span>{copiedId === 'link' ? 'Copiado!' : 'Copiar Link'}</span>
              </button>
            </div>

            {typeof activeAffiliate.referralsCount === 'number' && (
              <div className="space-y-4 pt-2 border-t border-white/10">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-[#081813] border border-white/10">
                    <span className="text-[#A9BDB5] block">Indicações Ativas</span>
                    <strong className="text-lg text-white">{activeAffiliate.referralsCount}</strong>
                  </div>
                  <div className="p-3 rounded-xl bg-[#081813] border border-white/10">
                    <span className="text-[#A9BDB5] block">Carência D+15</span>
                    <strong className="text-lg text-amber-300">{formatBRL(activeAffiliate.pendingD15 || 0)}</strong>
                  </div>
                  <div className="p-3 rounded-xl bg-[#081813] border border-emerald-400/30">
                    <span className="text-[#A9BDB5] block">Disponível PIX</span>
                    <strong className="text-lg text-emerald-300">{formatBRL(activeAffiliate.available || 0)}</strong>
                  </div>
                  <div className="p-3 rounded-xl bg-[#081813] border border-white/10">
                    <span className="text-[#A9BDB5] block">Total Pago</span>
                    <strong className="text-lg text-sky-300">{formatBRL(activeAffiliate.paid || 0)}</strong>
                  </div>
                </div>

                {activeAffiliate.commissions && activeAffiliate.commissions.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#A9BDB5]">
                      Últimas Comissões
                    </h4>
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {activeAffiliate.commissions.map((c) => {
                        const badge = statusBadge(c.status);
                        return (
                          <div
                            key={c.id}
                            className="p-3 rounded-xl bg-[#081813] border border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs"
                          >
                            <div>
                              <p className="font-bold text-white">{c.buyerEmailMasked}</p>
                              <p className="text-[#A9BDB5]">
                                {c.planId} · {c.commissionRate}% sobre {formatBRL(c.grossAmount)}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <strong className="text-[#F4B942]">{formatBRL(c.commissionAmount)}</strong>
                              <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${badge.cls}`}>
                                {badge.label}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {panelMode === 'register' ? (
          <form onSubmit={handleRegister} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
            <div className="space-y-1.5">
              <label className="font-bold text-[#FAF5EC]/85 text-xs">Nome completo *</label>
              <input
                type="text"
                required
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder="Ex: Maria Oliveira"
                className="w-full px-4 py-3 rounded-xl bg-[#081813] border border-white/15 text-white focus:border-[#F4B942] focus:outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="font-bold text-[#FAF5EC]/85 text-xs">E-mail (mesmo da conta, se assinante) *</label>
              <input
                type="email"
                required
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="voce@email.com"
                className="w-full px-4 py-3 rounded-xl bg-[#081813] border border-white/15 text-white focus:border-[#F4B942] focus:outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="font-bold text-[#FAF5EC]/85 text-xs">WhatsApp com DDD *</label>
              <input
                type="tel"
                required
                value={regWhatsapp}
                onChange={(e) => setRegWhatsapp(e.target.value)}
                placeholder="(16) 99999-9999"
                className="w-full px-4 py-3 rounded-xl bg-[#081813] border border-white/15 text-white focus:border-[#F4B942] focus:outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="font-bold text-[#FAF5EC]/85 text-xs">Sua Chave PIX para recebimento *</label>
              <input
                type="text"
                required
                value={regPixKey}
                onChange={(e) => setRegPixKey(e.target.value)}
                placeholder="CPF, e-mail, celular ou chave aleatória"
                className="w-full px-4 py-3 rounded-xl bg-[#081813] border border-white/15 text-white focus:border-[#F4B942] focus:outline-none"
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <label className="font-bold text-[#FAF5EC]/85 text-xs">
                Código desejado para seu link (?ref=CODIGO — opcional)
              </label>
              <input
                type="text"
                value={regCode}
                onChange={(e) => setRegCode(sanitizeAffiliateCode(e.target.value))}
                placeholder="Ex: FAMILIASILVA"
                className="w-full px-4 py-3 rounded-xl bg-[#081813] border border-white/15 text-[#F4B942] font-mono uppercase focus:border-[#F4B942] focus:outline-none"
              />
              <p className="text-[11px] text-[#A9BDB5]">
                Seu link ficará assim: <span className="font-mono text-white">{SITE_URL}/?ref={regCode || 'SEUCODIGO'}</span>
              </p>
            </div>

            {regError && (
              <div className="sm:col-span-2 p-3 rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-200 text-xs flex items-center gap-2">
                <WarningCircle className="w-4 h-4 shrink-0" />
                <span>{regError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={regLoading}
              className="sm:col-span-2 py-4 px-6 rounded-full bg-[#F2542D] hover:bg-[#D9421E] disabled:opacity-60 text-white font-bold text-sm transition-colors cursor-pointer"
            >
              {regLoading ? 'Ativando seu link...' : 'Garantir minha vaga de Afiliado Fundador'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleLookup} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
            <div className="space-y-1.5">
              <label className="font-bold text-[#FAF5EC]/85 text-xs">Seu Código de Afiliado *</label>
              <input
                type="text"
                required
                value={lookupCode}
                onChange={(e) => setLookupCode(sanitizeAffiliateCode(e.target.value))}
                placeholder="Ex: FAMILIASILVA"
                className="w-full px-4 py-3 rounded-xl bg-[#081813] border border-white/15 text-[#F4B942] font-mono uppercase focus:border-[#F4B942] focus:outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="font-bold text-[#FAF5EC]/85 text-xs">E-mail do cadastro *</label>
              <input
                type="email"
                required
                value={lookupEmail}
                onChange={(e) => setLookupEmail(e.target.value)}
                placeholder="voce@email.com"
                className="w-full px-4 py-3 rounded-xl bg-[#081813] border border-white/15 text-white focus:border-[#F4B942] focus:outline-none"
              />
            </div>
            {lookupError && (
              <div className="sm:col-span-2 p-3 rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-200 text-xs flex items-center gap-2">
                <WarningCircle className="w-4 h-4 shrink-0" />
                <span>{lookupError}</span>
              </div>
            )}
            <button
              type="submit"
              disabled={lookupLoading}
              className="sm:col-span-2 py-3.5 px-6 rounded-full bg-[#F4B942] hover:bg-[#eab034] disabled:opacity-60 text-[#081813] font-bold text-sm transition-colors cursor-pointer"
            >
              {lookupLoading ? 'Consultando...' : 'Consultar minhas indicações e saldo'}
            </button>
          </form>
        )}
      </section>

      {/* KIT DE DIVULGAÇÃO PRONTO */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-editorial text-2xl text-white flex items-center gap-2">
            <UsersThree className="w-6 h-6 text-[#F2542D]" weight="duotone" />
            <span>Kit de Divulgação Pronto (Copie e Cole)</span>
          </h2>
          <p className="text-xs text-[#A9BDB5]">
            {activeAffiliate
              ? `Os textos abaixo já estão preenchidos com o seu link (${activeAffiliate.code})!`
              : 'Ative seu link acima para que os textos já preencham automaticamente o seu código pessoal.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {promoScripts.map((script) => (
            <div
              key={script.id}
              className="rounded-2xl bg-[#0E231C] border border-white/15 p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <h3 className="font-bold text-sm text-[#F4B942]">{script.title}</h3>
                <p className="text-xs text-[#FAF5EC]/80 whitespace-pre-line leading-relaxed">
                  {script.text}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(script.id, script.text)}
                className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" weight="bold" />
                <span>{copiedId === script.id ? 'Copiado!' : 'Copiar texto'}</span>
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* REGRAS TRANSPARENTES */}
      <section className="rounded-2xl bg-[#091C16] border border-white/10 p-6 grid grid-cols-1 sm:grid-cols-3 gap-5 text-xs">
        <div className="space-y-1.5">
          <p className="font-bold text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#F4B942]" weight="duotone" />
            <span>Carência D+15 e Repasse PIX</span>
          </p>
          <p className="text-[#A9BDB5] leading-relaxed">
            Comissões ficam disponíveis 15 dias após a confirmação (protegendo a garantia legal de 7 dias). Saque mínimo de <strong className="text-white">R$ 50,00</strong> nos dias 15 e 30.
          </p>
        </div>
        <div className="space-y-1.5">
          <p className="font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" weight="duotone" />
            <span>Cookie de 30 Dias & Anti-fraude</span>
          </p>
          <p className="text-[#A9BDB5] leading-relaxed">
            Quem clica no seu link fica atribuído a você por 30 dias. Auto-indicação (mesmo e-mail/CPF do afiliado) é bloqueada automaticamente pelo servidor.
          </p>
        </div>
        <div className="space-y-1.5">
          <p className="font-bold text-white flex items-center gap-2">
            <FounderCrownEmblem className="w-4 h-4 text-[#F2542D]" />
            <span>Exclusividade Turma Fundadora</span>
          </p>
          <p className="text-[#A9BDB5] leading-relaxed">
            Apenas os 50 primeiros cadastrados garantem recorrência vitalícia de 35% a 45%. Após preencher as vagas, novos afiliados entram nas regras padrão.
          </p>
        </div>
      </section>
    </div>
  );
};
