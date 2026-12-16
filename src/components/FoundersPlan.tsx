import React from 'react';
import { Crown, Check, ShieldCheck, Users } from 'lucide-react';
import type { PlanType } from './SalesLandingPage';

interface FoundersPlanProps {
  onCheckout: (plan: PlanType) => void;
}

export const FoundersPlan: React.FC<FoundersPlanProps> = ({ onCheckout }) => {
  const spotsLeft = 73;

  return (
    <section
      id="planos"
      className="py-16 sm:py-24 scroll-mt-20 px-4 sm:px-8 bg-[#F5EFE4]"
    >
      <div className="max-w-[1280px] mx-auto space-y-12">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#55534E]">
            Acesso imediato no celular, tablet e Smart TV
          </p>
          <h2 className="font-editorial text-4xl sm:text-6xl font-normal text-[#181818] tracking-[-0.02em] leading-[1.06]">
            Escolha o plano da sua família<span className="text-[#F5141C]">.</span>
          </h2>
          <p className="text-sm sm:text-base text-[#55534E] leading-relaxed">
            Assinatura mensal flexível sem fidelidade ou Lote Fundador Pioneiro com 3 anos de acesso completo e módulo trilíngue.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {/* 1. PLANO PESSOAL (1 FILHO - R$ 39,90) */}
          <article className="bg-[#FAF7F1] rounded-[24px] p-7 sm:p-8 border border-[#E6DEC9] shadow-[0_12px_36px_rgba(24,24,24,0.06)] flex flex-col justify-between">
            <div className="space-y-5">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6A655D]">
                  1 Filho · Mensal
                </span>
                <h3 className="font-editorial text-3xl font-medium text-[#181818] mt-1">
                  Plano Pessoal
                </h3>
                <p className="text-xs sm:text-sm text-[#55534E] mt-1.5 leading-relaxed">
                  Para famílias com 1 criança aproveitando todo o catálogo em Português.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#F5EFE4] border border-[#E6DEC9]">
                <div className="flex items-baseline gap-1 text-[#181818]">
                  <span className="text-sm font-bold text-[#6A655D]">R$</span>
                  <span className="text-4xl font-black tracking-tight font-brand">39,90</span>
                  <span className="text-xs font-semibold text-[#6A655D]">/ mês</span>
                </div>
                <p className="text-[11px] text-[#55534E] font-semibold mt-1">
                  Cancele quando quiser · Acesso imediato
                </p>
              </div>

              <ul className="space-y-2.5 text-xs sm:text-sm text-[#2A2926]">
                {[
                  '1 perfil individual para seu filho',
                  'Temporadas bíblicas em áudio e vídeo HD (Português)',
                  'Livros ilustrados em PDF e cadernos P&B para colorir',
                  'Estúdio de Pintura online no aplicativo',
                  'Quizzes bíblicos interativos e Modo Hora de Dormir',
                ].map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#F5141C] shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-8">
              <button
                type="button"
                onClick={() => onCheckout('pessoal_mensal')}
                className="w-full py-3.5 px-5 rounded-full border border-[#181818]/20 bg-white hover:bg-[#181818] hover:text-white text-[#181818] font-bold text-sm transition-colors cursor-pointer"
              >
                Assinar Plano 1 Filho (R$ 39,90)
              </button>
            </div>
          </article>

          {/* 2. PLANO FAMILIAR (ATÉ 3 FILHOS - R$ 79,00) */}
          <article className="bg-[#FAF7F1] rounded-[24px] p-7 sm:p-8 border-2 border-[#F5141C]/50 shadow-[0_16px_44px_rgba(245,20,28,0.1)] flex flex-col justify-between relative">
            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#F5141C]">
                    Até 3 Filhos · Mensal
                  </span>
                  <span className="px-3 py-0.5 rounded-full bg-[#F5141C] text-white text-[10px] font-extrabold uppercase tracking-wider">
                    Mais escolhido
                  </span>
                </div>
                <h3 className="font-editorial text-3xl font-medium text-[#181818] mt-1">
                  Plano Familiar
                </h3>
                <p className="text-xs sm:text-sm text-[#55534E] mt-1.5 leading-relaxed">
                  Perfis separados para até 3 filhos com controle parental e progresso individual.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#FFF3F2] border border-[#F5141C]/20">
                <div className="flex items-baseline gap-1 text-[#181818]">
                  <span className="text-sm font-bold text-[#6A655D]">R$</span>
                  <span className="text-4xl font-black tracking-tight font-brand">79,00</span>
                  <span className="text-xs font-semibold text-[#6A655D]">/ mês</span>
                </div>
                <p className="text-[11px] text-[#C81118] font-bold mt-1">
                  R$ 26,33 por filho · Cancele quando quiser
                </p>
              </div>

              <ul className="space-y-2.5 text-xs sm:text-sm text-[#2A2926]">
                {[
                  'Até 3 perfis simultâneos para os filhos',
                  'Temporadas bíblicas em áudio e vídeo HD (Português)',
                  'Livros ilustrados em PDF e cadernos P&B para colorir',
                  'Estúdio de Pintura online no aplicativo',
                  'Área dos Pais com PIN, tempo de uso e relatórios',
                  'Quizzes bíblicos, conquistas e Modo Dormir',
                ].map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#F5141C] shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-8">
              <button
                type="button"
                onClick={() => onCheckout('familiar_mensal')}
                className="w-full py-3.5 px-5 rounded-full bg-[#F5141C] hover:bg-[#d90f17] text-white font-bold text-sm shadow-[0_10px_26px_rgba(245,20,28,0.28)] transition-colors cursor-pointer"
              >
                Assinar Plano 3 Filhos (R$ 79,00)
              </button>
            </div>
          </article>

          {/* 3. PLANO FUNDADOR PIONEIRO (DESTAQUE OBSIDIAN MARBLE - 3 ANOS) */}
          <article className="bg-[#0B0D10] text-white rounded-[24px] p-7 sm:p-8 border border-white/10 shadow-[0_24px_60px_rgba(11,13,16,0.26)] flex flex-col justify-between relative">
            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#F5B749]">
                    <Crown className="w-3.5 h-3.5" />
                    <span>Lote Fundador · 3 Anos</span>
                  </span>
                  <span className="px-3 py-0.5 rounded-full bg-[#F5B749] text-[#0B0D10] text-[10px] font-extrabold uppercase tracking-wider">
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

              <div className="p-4 rounded-2xl bg-white/[0.06] border border-[#F5B749]/35">
                <div className="text-[11px] text-[#F5B749] font-bold uppercase tracking-wider">
                  12x no cartão de
                </div>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-sm font-semibold text-[#F5B749]">R$</span>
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
                    <Check className="w-4 h-4 text-[#F5B749] shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <div className="p-3 rounded-xl bg-white/[0.06] border border-white/10 text-xs text-white/90 flex items-center gap-2">
                <Users className="w-4 h-4 text-[#F5B749] shrink-0" />
                <span>
                  Lote limitado: <strong>{spotsLeft} de 100 vagas</strong> disponíveis.
                </span>
              </div>
            </div>

            <div className="pt-8">
              <button
                type="button"
                onClick={() => onCheckout('vitalicio')}
                className="w-full py-3.5 px-5 rounded-full bg-white hover:bg-[#F5EFE4] text-[#0B0D10] font-extrabold text-sm transition-colors cursor-pointer"
              >
                Garantir Plano Fundador Pioneiro
              </button>
            </div>
          </article>
        </div>

        <div className="text-center text-xs sm:text-sm text-[#55534E] font-medium flex flex-col sm:flex-row items-center justify-center gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#F5141C] shrink-0" />
            <span>Zero anúncios · Apenas pais gerenciam a assinatura · Garantia Hotmart sem burocracia</span>
          </div>
        </div>
      </div>
    </section>
  );
};
