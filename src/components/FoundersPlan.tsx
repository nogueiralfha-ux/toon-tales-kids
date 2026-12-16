import React from 'react';
import { Crown, Check, ShieldCheck, Users } from 'lucide-react';
import type { PlanType } from './SalesLandingPage';

interface FoundersPlanProps {
  onCheckout: (plan: PlanType) => void;
}

export const FoundersPlan: React.FC<FoundersPlanProps> = ({ onCheckout }) => {
  const spotsLeft = 73;

  return (
    <section id="planos" className="py-16 sm:py-24 scroll-mt-20 px-4 sm:px-8 lg:px-14">
      <div className="max-w-[1280px] mx-auto space-y-12">
        <div className="text-center space-y-3 max-w-3xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber">
            Planos e Acesso Imediato
          </p>
          <h2 className="text-3xl sm:text-5xl font-black text-white font-brand tracking-tight leading-tight">
            Escolha o plano ideal para sua família
          </h2>
          <p className="text-sm sm:text-base text-muted leading-relaxed">
            Comece com a assinatura mensal flexível ou garanta uma das vagas do Plano Fundador Pioneiro com 3 anos de acesso completo e módulo trilíngue.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {/* 1. PLANO PESSOAL (1 FILHO - R$ 39,90) */}
          <article className="bg-surface rounded-[var(--radius-card)] p-7 ring-1 ring-white/10 shadow-[0_12px_32px_rgba(0,0,0,0.5)] flex flex-col justify-between">
            <div className="space-y-5">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
                  1 Filho · Mensal
                </span>
                <h3 className="text-2xl font-extrabold text-white font-brand mt-1">
                  Plano Pessoal
                </h3>
                <p className="text-xs text-muted mt-1.5 leading-relaxed">
                  Para famílias com 1 criança aproveitando todo o catálogo em Português.
                </p>
              </div>

              <div className="p-4 rounded-[var(--radius-card)] bg-ink/80 ring-1 ring-white/[0.06]">
                <div className="flex items-baseline gap-1">
                  <span className="text-sm font-semibold text-muted">R$</span>
                  <span className="text-4xl font-black text-white tracking-tight font-brand">39,90</span>
                  <span className="text-xs font-semibold text-muted">/ mês</span>
                </div>
                <p className="text-[11px] text-amber font-semibold mt-1">
                  Cancele quando quiser · Acesso imediato
                </p>
              </div>

              <ul className="space-y-2.5 text-xs sm:text-sm text-white/85">
                {[
                  '1 perfil individual para seu filho',
                  'Temporadas bíblicas em áudio e vídeo HD (Português)',
                  'Livros ilustrados em PDF e cadernos P&B para colorir',
                  'Estúdio de Pintura online no aplicativo',
                  'Quizzes bíblicos interativos e Modo Hora de Dormir',
                ].map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-coral shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-7">
              <button
                type="button"
                onClick={() => onCheckout('pessoal_mensal')}
                className="w-full py-3.5 px-5 rounded-[var(--radius-card)] bg-white/12 hover:bg-white/20 text-white font-bold text-sm transition-colors cursor-pointer"
              >
                Assinar Plano 1 Filho (R$ 39,90)
              </button>
            </div>
          </article>

          {/* 2. PLANO FAMILIAR (ATÉ 3 FILHOS - R$ 79,00) */}
          <article className="bg-surface rounded-[var(--radius-card)] p-7 ring-1 ring-white/15 shadow-[0_12px_32px_rgba(0,0,0,0.55)] flex flex-col justify-between relative">
            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber">
                    Até 3 Filhos · Mensal
                  </span>
                  <span className="px-2 py-0.5 rounded bg-coral/20 text-coral text-[10px] font-bold uppercase tracking-wider">
                    Mais escolhido
                  </span>
                </div>
                <h3 className="text-2xl font-extrabold text-white font-brand mt-1">
                  Plano Familiar
                </h3>
                <p className="text-xs text-muted mt-1.5 leading-relaxed">
                  Perfis separados para até 3 filhos com controle parental e progresso individual.
                </p>
              </div>

              <div className="p-4 rounded-[var(--radius-card)] bg-ink/80 ring-1 ring-white/[0.06]">
                <div className="flex items-baseline gap-1">
                  <span className="text-sm font-semibold text-muted">R$</span>
                  <span className="text-4xl font-black text-white tracking-tight font-brand">79,00</span>
                  <span className="text-xs font-semibold text-muted">/ mês</span>
                </div>
                <p className="text-[11px] text-amber font-semibold mt-1">
                  R$ 26,33 por filho · Cancele quando quiser
                </p>
              </div>

              <ul className="space-y-2.5 text-xs sm:text-sm text-white/85">
                {[
                  'Até 3 perfis simultâneos para os filhos',
                  'Temporadas bíblicas em áudio e vídeo HD (Português)',
                  'Livros ilustrados em PDF e cadernos P&B para colorir',
                  'Estúdio de Pintura online no aplicativo',
                  'Área dos Pais com PIN, tempo de uso e relatórios',
                  'Quizzes bíblicos, conquistas e Modo Dormir',
                ].map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-amber shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-7">
              <button
                type="button"
                onClick={() => onCheckout('familiar_mensal')}
                className="w-full py-3.5 px-5 rounded-[var(--radius-card)] bg-coral hover:bg-[#ff6258] text-white font-bold text-sm transition-colors cursor-pointer"
              >
                Assinar Plano 3 Filhos (R$ 79,00)
              </button>
            </div>
          </article>

          {/* 3. PLANO FUNDADOR PIONEIRO (DESTAQUE MÁXIMO - 3 ANOS) */}
          <article className="bg-raised rounded-[var(--radius-card)] p-7 ring-2 ring-amber/75 shadow-[0_20px_48px_rgba(0,0,0,0.75)] flex flex-col justify-between relative">
            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber">
                    <Crown className="w-3.5 h-3.5" />
                    <span>Lote Fundador · 3 Anos</span>
                  </span>
                  <span className="px-2 py-0.5 rounded bg-amber text-[#09090D] text-[10px] font-extrabold uppercase tracking-wider">
                    Completo
                  </span>
                </div>
                <h3 className="text-2xl font-extrabold text-white font-brand mt-1">
                  Plano Fundador Pioneiro
                </h3>
                <p className="text-xs text-white/75 mt-1.5 leading-relaxed">
                  Acesso completo por 3 anos para toda a família, módulo trilíngue e todos os bônus.
                </p>
              </div>

              <div className="p-4 rounded-[var(--radius-card)] bg-[#09090D]/80 ring-1 ring-amber/30">
                <div className="text-[11px] text-amber font-bold uppercase tracking-wider">
                  12x no cartão de
                </div>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-sm font-semibold text-amber">R$</span>
                  <span className="text-4xl font-black text-white tracking-tight font-brand">149,70</span>
                </div>
                <p className="text-xs text-white/80 font-semibold mt-1">
                  ou R$ 1.497,00 à vista · Sem mensalidade por 3 anos
                </p>
              </div>

              <ul className="space-y-2.5 text-xs sm:text-sm text-white/90">
                {[
                  'Até 3 filhos com acesso completo por 3 anos',
                  'Módulo Trilíngue completo (Português, Inglês e Espanhol)',
                  'Temporada 5 (Heróis da Fé) e futuros lançamentos',
                  'Bônus: Canal LabKids Ciências (Português e Inglês)',
                  'Kit 100 Atividades A4, livros ilustrados e colorir PDF',
                  'Certificado Fundador Pioneiro e grupo VIP no WhatsApp',
                ].map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-amber shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <div className="p-3 rounded-[var(--radius-card)] bg-coral/10 ring-1 ring-coral/30 text-xs text-white/90 flex items-center gap-2">
                <Users className="w-4 h-4 text-coral shrink-0" />
                <span>
                  Lote limitado: <strong>{spotsLeft} de 100 vagas</strong> disponíveis.
                </span>
              </div>
            </div>

            <div className="pt-7">
              <button
                type="button"
                onClick={() => onCheckout('vitalicio')}
                className="w-full py-3.5 px-5 rounded-[var(--radius-card)] bg-white hover:bg-white/90 text-[#09090D] font-extrabold text-sm transition-colors cursor-pointer"
              >
                Garantir Plano Fundador Pioneiro
              </button>
            </div>
          </article>
        </div>

        <div className="text-center text-xs sm:text-sm text-muted font-medium flex items-center justify-center gap-2">
          <ShieldCheck className="w-4 h-4 text-amber shrink-0" />
          <span>Pagamento processado via Hotmart · Acesso imediato no celular, tablet e computador</span>
        </div>
      </div>
    </section>
  );
};
