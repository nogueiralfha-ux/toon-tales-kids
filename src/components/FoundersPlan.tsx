import React from 'react';
import { CheckCircle, UsersThree } from '@phosphor-icons/react';
import { FounderCrownEmblem, ParentalShieldEmblem } from './icons/BrandIcons';
import type { PlanType } from './SalesLandingPage';

interface FoundersPlanProps {
  onCheckout: (plan: PlanType) => void;
}

export const FoundersPlan: React.FC<FoundersPlanProps> = ({ onCheckout }) => {
  const spotsLeft = 73;

  return (
    <section
      id="planos"
      className="w-full py-16 sm:py-24 scroll-mt-20 px-4 sm:px-8 bg-[#FAF5EC]"
    >
      <div className="max-w-[1280px] mx-auto space-y-12">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#2A6F5B]">
            Acesso imediato no celular, tablet e Smart TV
          </p>
          <h2 className="font-editorial text-4xl sm:text-6xl font-medium text-[#1C1917] tracking-[-0.02em] leading-[1.06]">
            Escolha o plano da sua família<span className="text-[#F2542D]">.</span>
          </h2>
          <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
            Assinatura mensal sem fidelidade para começar hoje, ou Lote Fundador Pioneiro com 3 anos de acesso completo e módulo trilíngue.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {/* 1. PLANO PESSOAL (1 FILHO - R$ 39,90) */}
          <article className="bg-[#FFFDF9] rounded-[24px] p-7 sm:p-8 border border-[#E4DAC8] shadow-[0_12px_36px_rgba(28,25,23,0.05)] flex flex-col justify-between">
            <div className="space-y-5">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#57534E]">
                  1 Filho · Mensal
                </span>
                <h3 className="font-editorial text-3xl font-medium text-[#1C1917] mt-1">
                  Plano Pessoal
                </h3>
                <p className="text-xs sm:text-sm text-[#57534E] mt-1.5 leading-relaxed">
                  Para famílias com 1 criança aproveitando todo o catálogo em Português.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#F1E9DC]/70 border border-[#E4DAC8]">
                <div className="flex items-baseline gap-1 text-[#1C1917]">
                  <span className="text-sm font-bold text-[#57534E]">R$</span>
                  <span className="text-4xl font-black tracking-tight font-wordmark">39,90</span>
                  <span className="text-xs font-semibold text-[#57534E]">/ mês</span>
                </div>
                <p className="text-[11px] text-[#57534E] font-semibold mt-1">
                  Cancele quando quiser · PIX ou Cartão via Asaas
                </p>
              </div>

              <ul className="space-y-2.5 text-xs sm:text-sm text-[#1C1917]/90">
                {[
                  '1 perfil individual para seu filho',
                  'Temporadas bíblicas em áudio e vídeo HD (Português)',
                  'Livros ilustrados em PDF e cadernos P&B para colorir',
                  'Estúdio de Pintura online no aplicativo',
                  'Quizzes bíblicos interativos e Modo Hora de Dormir',
                ].map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle className="w-4 h-4 text-[#F2542D] shrink-0 mt-0.5" weight="duotone" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-8">
              <button
                type="button"
                onClick={() => onCheckout('pessoal_mensal')}
                className="w-full py-3.5 px-5 rounded-full border border-[#1C1917]/20 bg-white hover:bg-[#0E2921] hover:text-white text-[#1C1917] font-bold text-sm transition-colors cursor-pointer"
              >
                Assinar Plano 1 Filho (R$ 39,90)
              </button>
            </div>
          </article>

          {/* 2. PLANO FAMILIAR (ATÉ 3 FILHOS - R$ 79,00) */}
          <article className="bg-[#FFFDF9] rounded-[24px] p-7 sm:p-8 border-2 border-[#F2542D]/55 shadow-[0_16px_44px_rgba(242,84,45,0.1)] flex flex-col justify-between relative">
            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#F2542D]">
                    Até 3 Filhos · Mensal
                  </span>
                  <span className="px-3 py-0.5 rounded-full bg-[#F2542D] text-white text-[10px] font-extrabold uppercase tracking-wider">
                    Mais escolhido
                  </span>
                </div>
                <h3 className="font-editorial text-3xl font-medium text-[#1C1917] mt-1">
                  Plano Familiar
                </h3>
                <p className="text-xs sm:text-sm text-[#57534E] mt-1.5 leading-relaxed">
                  Perfis separados para até 3 filhos com controle parental e progresso individual.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#FFF3EF] border border-[#F2542D]/25">
                <div className="flex items-baseline gap-1 text-[#1C1917]">
                  <span className="text-sm font-bold text-[#57534E]">R$</span>
                  <span className="text-4xl font-black tracking-tight font-wordmark">79,00</span>
                  <span className="text-xs font-semibold text-[#57534E]">/ mês</span>
                </div>
                <p className="text-[11px] text-[#C83412] font-bold mt-1">
                  R$ 26,33 por filho · PIX ou Cartão via Asaas
                </p>
              </div>

              <ul className="space-y-2.5 text-xs sm:text-sm text-[#1C1917]/90">
                {[
                  'Até 3 perfis simultâneos para os filhos',
                  'Temporadas bíblicas em áudio e vídeo HD (Português)',
                  'Livros ilustrados em PDF e cadernos P&B para colorir',
                  'Estúdio de Pintura online no aplicativo',
                  'Área dos Pais com PIN, tempo de uso e relatórios',
                  'Quizzes bíblicos, conquistas e Modo Dormir',
                ].map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle className="w-4 h-4 text-[#F2542D] shrink-0 mt-0.5" weight="duotone" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-8">
              <button
                type="button"
                onClick={() => onCheckout('familiar_mensal')}
                className="w-full py-3.5 px-5 rounded-full bg-[#F2542D] hover:bg-[#D9421E] text-white font-bold text-sm shadow-[0_10px_26px_rgba(242,84,45,0.28)] transition-colors cursor-pointer"
              >
                Assinar Plano 3 Filhos (R$ 79,00)
              </button>
            </div>
          </article>

          {/* 3. PLANO FUNDADOR PIONEIRO (VERDE-FLORESTA NOTURNO - 3 ANOS) */}
          <article className="bg-[#0E2921] text-white rounded-[24px] p-7 sm:p-8 border border-white/10 shadow-[0_24px_60px_rgba(9,28,22,0.28)] flex flex-col justify-between relative">
            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#D4942A]">
                    <FounderCrownEmblem className="w-4 h-4" />
                    <span>Lote Fundador · 3 Anos</span>
                  </span>
                  <span className="px-3 py-0.5 rounded-full bg-[#D4942A] text-[#091C16] text-[10px] font-extrabold uppercase tracking-wider">
                    Completo
                  </span>
                </div>
                <h3 className="font-editorial text-3xl font-medium text-white mt-1">
                  Plano Fundador Pioneiro
                </h3>
                <p className="text-xs sm:text-sm text-white/75 mt-1.5 leading-relaxed">
                  Acesso completo por 3 anos para toda a família, módulo trilíngue e todos os bônus.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.06] border border-[#D4942A]/35">
                <div className="text-[11px] text-[#D4942A] font-bold uppercase tracking-wider">
                  12x no cartão de
                </div>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-sm font-semibold text-[#D4942A]">R$</span>
                  <span className="text-4xl font-black text-white tracking-tight font-wordmark">149,70</span>
                </div>
                <p className="text-xs text-white/80 font-semibold mt-1">
                  ou R$ 1.497,00 à vista no PIX/Cartão · 3 anos sem mensalidade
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
                    <CheckCircle className="w-4 h-4 text-[#D4942A] shrink-0 mt-0.5" weight="duotone" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <div className="p-3 rounded-xl bg-white/[0.06] border border-white/10 text-xs text-white/90 flex items-center gap-2">
                <UsersThree className="w-4 h-4 text-[#D4942A] shrink-0" weight="duotone" />
                <span>
                  Lote limitado: <strong>{spotsLeft} de 100 vagas</strong> disponíveis.
                </span>
              </div>
            </div>

            <div className="pt-8">
              <button
                type="button"
                onClick={() => onCheckout('vitalicio')}
                className="w-full py-3.5 px-5 rounded-full bg-[#FAF5EC] hover:bg-white text-[#091C16] font-extrabold text-sm transition-colors cursor-pointer"
              >
                Garantir Plano Fundador Pioneiro
              </button>
            </div>
          </article>
        </div>

        <div className="text-center text-xs sm:text-sm text-[#57534E] font-medium flex items-center justify-center gap-2">
          <ParentalShieldEmblem className="w-4 h-4 text-[#2A6F5B] shrink-0" />
          <span>Zero anúncios · Apenas pais gerenciam a assinatura · Pagamento seguro via Asaas (PIX e Cartão)</span>
        </div>
      </div>
    </section>
  );
};
