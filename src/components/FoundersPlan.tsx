import React, { useState } from 'react';
import { Crown, Check, Timer, Users, Sparkles, ShieldCheck } from 'lucide-react';
import type { PlanType } from './SalesLandingPage';

interface FoundersPlanProps {
  onCheckout: (plan: PlanType) => void;
}

export const FoundersPlan: React.FC<FoundersPlanProps> = ({ onCheckout }) => {
  const [spotsLeft] = useState(73);

  return (
    <section className="py-16 sm:py-20 bg-gradient-to-br from-yellow-50 via-orange-50 to-amber-50 rounded-[36px] border-2 border-amber-200/80" id="planos">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Cabeçalho da Seção de Planos */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 bg-red-600 text-white px-5 py-1.5 rounded-full text-xs sm:text-sm font-black uppercase tracking-wider animate-pulse">
            <Timer className="w-4 h-4" />
            <span>LOTE FUNDADOR PIONEIRO • APENAS {spotsLeft} VAGAS RESTANTES</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 font-brand tracking-tight">
            Escolha o Plano Ideal para Sua Família
          </h2>
          <p className="text-sm sm:text-lg text-slate-600 max-w-3xl mx-auto font-medium">
            Comece com a assinatura mensal flexível ou garanta uma das 100 vagas exclusivas do{' '}
            <strong className="text-amber-700">Plano Fundador Pioneiro (3 Anos de Acesso Completo + Bônus Trilíngue)</strong>.
          </p>
        </div>

        {/* Grid dos 3 Planos Oficiais: 1 Filho (R$ 39,90) | 3 Filhos (R$ 79,00) | Fundador Pioneiro (R$ 1.497 / 12x 149,70) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {/* 1. PLANO PESSOAL (1 FILHO - R$ 39,90) */}
          <div className="bg-white rounded-3xl p-7 shadow-lg border-2 border-slate-200 flex flex-col justify-between hover:border-amber-300 transition-all">
            <div className="space-y-5">
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-black uppercase font-brand mb-3">
                  1 Filho • Mensal
                </span>
                <h3 className="text-2xl font-black text-slate-900 font-brand">Plano Pessoal</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Ideal para famílias com 1 criança aproveitando todo o catálogo em Português.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                <div className="flex items-baseline gap-1">
                  <span className="text-sm font-bold text-slate-500">R$</span>
                  <span className="text-4xl font-black text-slate-900 tracking-tight">39,90</span>
                  <span className="text-xs font-bold text-slate-500">/ mês</span>
                </div>
                <p className="text-[11px] text-emerald-700 font-bold mt-1">
                  Cancele quando quiser • Acesso imediato
                </p>
              </div>

              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700">
                {[
                  '1 Perfil Individual para seu Filho',
                  '4 Temporadas Bíblicas em Áudio & Vídeo 3D (Português)',
                  'Livros Ilustrados em PDF + Cadernos P&B para Colorir',
                  'Estúdio de Pintura 3D Online no App',
                  'Quizzes Bíblicos Interativos & Modo Hora de Dormir',
                ].map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-6">
              <button
                type="button"
                onClick={() => onCheckout('pessoal_mensal')}
                className="w-full py-4 px-5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black font-brand text-sm uppercase tracking-wider shadow-md transition-all hover:scale-[1.02] active:scale-95"
              >
                Assinar Plano 1 Filho (R$ 39,90)
              </button>
            </div>
          </div>

          {/* 2. PLANO FAMILIAR (ATÉ 3 FILHOS - R$ 79,00) */}
          <div className="bg-white rounded-3xl p-7 shadow-xl border-2 border-amber-400 flex flex-col justify-between relative hover:scale-[1.01] transition-all">
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-amber-500 text-slate-950 text-[11px] font-black uppercase font-brand shadow-sm whitespace-nowrap">
              ⭐ Mais Escolhido Mensal • Até 3 Filhos
            </div>

            <div className="space-y-5 pt-1">
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-[11px] font-black uppercase font-brand mb-3">
                  Até 3 Filhos • Mensal
                </span>
                <h3 className="text-2xl font-black text-slate-900 font-brand">Plano Familiar</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Perfis separados para até 3 filhos com controle parental e progresso individual.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200">
                <div className="flex items-baseline gap-1">
                  <span className="text-sm font-bold text-slate-600">R$</span>
                  <span className="text-4xl font-black text-slate-900 tracking-tight">79,00</span>
                  <span className="text-xs font-bold text-slate-600">/ mês</span>
                </div>
                <p className="text-[11px] text-amber-800 font-bold mt-1">
                  Apenas R$ 26,33 por filho • Cancele quando quiser
                </p>
              </div>

              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700">
                {[
                  'Até 3 Perfis Simultâneos para os Filhos',
                  '4 Temporadas Bíblicas em Áudio & Vídeo 3D (Português)',
                  'Livros Ilustrados em PDF + Cadernos P&B para Imprimir',
                  'Estúdio de Pintura 3D Online no App',
                  'Painel dos Pais com PIN, Controle de Tempo e Relatórios',
                  'Quizzes Bíblicos, Coroas de Conquista & Modo Dormir',
                ].map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-6">
              <button
                type="button"
                onClick={() => onCheckout('familiar_mensal')}
                className="w-full py-4 px-5 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-black font-brand text-sm uppercase tracking-wider shadow-lg shadow-orange-500/25 transition-all hover:scale-[1.02] active:scale-95"
              >
                Assinar Plano 3 Filhos (R$ 79,00)
              </button>
            </div>
          </div>

          {/* 3. PLANO FUNDADOR PIONEIRO (DESTAQUE MÁXIMO - 3 ANOS) */}
          <div className="bg-gradient-to-b from-slate-950 via-slate-900 to-amber-950 text-white rounded-3xl p-7 shadow-2xl border-4 border-amber-400 flex flex-col justify-between relative">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-yellow-400 via-amber-400 to-orange-500 text-slate-950 text-[11px] font-black uppercase font-brand shadow-lg flex items-center gap-1 whitespace-nowrap">
              <Crown className="w-3.5 h-3.5 fill-current" />
              <span>👑 PLANO FUNDADOR PIONEIRO • 3 ANOS</span>
            </div>

            <div className="space-y-5 pt-2">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-[11px] font-black uppercase font-brand mb-3">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Lote Exclusivo • 100 Primeiros</span>
                </div>
                <h3 className="text-2xl font-black text-white font-brand">
                  Plano Fundador Pioneiro
                </h3>
                <p className="text-xs text-amber-100/90 mt-1">
                  Acesso total e irrestrito por <strong>3 anos</strong> para toda a família + Módulo Trilíngue + Temporada 5 + Todos os Bônus!
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white/10 border border-amber-400/40">
                <div className="text-xs text-amber-300 font-bold uppercase">12x no cartão de</div>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-sm font-bold text-amber-300">R$</span>
                  <span className="text-4xl font-black text-white tracking-tight">149,70</span>
                </div>
                <p className="text-xs text-emerald-300 font-bold mt-1">
                  ou R$ 1.497,00 à vista • Sem mensalidades por 3 anos!
                </p>
              </div>

              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-100">
                {[
                  'Até 3 Filhos + Acesso Completo por 3 Anos Sem Mensalidade',
                  '🌎 Módulo Trilíngue Completo (Português, Inglês e Espanhol)',
                  '⭐ Temporada 5 (Heróis da Fé) + Todos os Futuros Lançamentos',
                  '🔬 BÔNUS: Canal LabKids Ciências (Português + Inglês)',
                  '🎨 Kit 100 Atividades A4 + Livros Ilustrados e Colorir PDF',
                  '🏆 Certificado Fundador Pioneiro + Grupo VIP no WhatsApp',
                ].map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <div className="p-3 rounded-xl bg-red-500/20 border border-red-400/40 text-xs text-red-100 flex items-center gap-2">
                <Users className="w-4 h-4 text-red-300 shrink-0" />
                <span>
                  Restam apenas <strong>{spotsLeft} de 100 vagas</strong> de Fundador Pioneiro.
                </span>
              </div>
            </div>

            <div className="pt-6">
              <button
                type="button"
                onClick={() => onCheckout('vitalicio')}
                className="w-full py-4 px-5 rounded-2xl bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-400 hover:to-green-400 text-white font-black font-brand text-sm uppercase tracking-wider shadow-xl shadow-emerald-500/30 transition-all hover:scale-[1.02] active:scale-95"
              >
                👑 Quero Ser Fundador Pioneiro
              </button>
            </div>
          </div>
        </div>

        <div className="text-center text-xs sm:text-sm text-slate-600 font-bold flex items-center justify-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Pagamento 100% Seguro via Hotmart • Acesso Imediato no Celular, Tablet e Computador</span>
        </div>
      </div>
    </section>
  );
};
