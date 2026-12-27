import React, { useState, useEffect } from 'react';
import { X, Medal, CheckCircle, WhatsappLogo, Sparkle, ArrowRight } from '@phosphor-icons/react';
import { FounderCrownEmblem } from './icons/BrandIcons';
import { navigate } from '../lib/router';
import { calculateAffiliateEstimate } from '../services/affiliateTracking';

interface AmbassadorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AmbassadorModal: React.FC<AmbassadorModalProps> = ({ isOpen, onClose }) => {
  const [salesSimulator, setSalesSimulator] = useState<number>(15);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const estimate = calculateAffiliateEstimate('pessoal_mensal', salesSimulator);
  const totalMonthlyGain = estimate.totalCommission.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const whatsappMsg = encodeURIComponent(
    `Olá! Quero saber mais sobre o Programa de Afiliados Fundadores do Toon Tales Kids (nível ${estimate.tierName}, ${estimate.ratePercent}% recorrente no PIX).`
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Programa de Embaixadores Toon Tales Kids"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      <div onClick={onClose} className="fixed inset-0 bg-[#091C16]/85 backdrop-blur-sm" />

      <div className="relative z-10 w-full max-w-2xl rounded-[26px] overflow-hidden bg-[#0E231C] border border-white/15 shadow-2xl text-[#FAF5EC] flex flex-col max-h-[92vh]">
        <div className="bg-[#091C16] px-6 py-5 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
              <FounderCrownEmblem className="w-5 h-5 text-[#D4942A]" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#D4942A]">
                Programa Oficial de Parceiros
              </span>
              <h2 className="font-editorial text-xl sm:text-2xl text-white">
                Seja um Embaixador Toon Tales Kids
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar programa de embaixadores"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" weight="bold" />
          </button>
        </div>

        <div className="p-6 sm:p-8 overflow-y-auto space-y-6 flex-1 text-sm">
          <div className="p-5 rounded-2xl bg-[#153127] border border-white/10 space-y-2">
            <h3 className="font-bold text-[#D4942A] text-base flex items-center gap-2">
              <Sparkle className="w-4 h-4" weight="duotone" />
              <span>Compartilhe histórias bíblicas com famílias e escolas</span>
            </h3>
            <p className="text-[#FAF5EC]/80 leading-relaxed text-xs sm:text-sm">
              Indique o Toon Tales Kids para mães, pais, professores da Escola Bíblica e igrejas. Os primeiros 50 parceiros travam de{' '}
              <strong className="text-white">35% a 45% recorrente</strong> no mensal (indicando 3 famílias, sua assinatura se paga!) — ou 30% a 40% no Fundador Pioneiro.
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-2">
              <Medal className="w-4 h-4 text-[#F2542D]" weight="duotone" />
              <span>Níveis de Comissão</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-4 rounded-2xl bg-[#091C16] border border-white/10 space-y-1">
                <p className="font-bold text-white">Semeador · 35% rec.</p>
                <p className="text-[#A9BDB5]">1 a 9 ativas (mensal)</p>
              </div>
              <div className="p-4 rounded-2xl bg-[#091C16] border border-[#F2542D]/40 space-y-1">
                <p className="font-bold text-[#F2542D]">Embaixador · 40% rec.</p>
                <p className="text-[#A9BDB5]">10 a 29 ativas (mensal)</p>
              </div>
              <div className="p-4 rounded-2xl bg-[#153127] border border-[#D4942A]/50 space-y-1">
                <p className="font-bold text-[#D4942A]">Fundador Elite · 45% rec.</p>
                <p className="text-white/80">30+ ativas (mensal)</p>
              </div>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[#081813] border border-white/10 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="font-bold text-white text-sm">Simulador de Ganhos</h4>
                <p className="text-xs text-[#A9BDB5]">Arraste para estimar seu repasse mensal</p>
              </div>
              <span className="px-3 py-1 rounded-full bg-white/10 text-[#D4942A] text-xs font-bold">
                {estimate.tierName} ({estimate.ratePercent}% recorrente)
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs text-[#FAF5EC]/80">
                <span>
                  Indicações no mês: <strong className="text-[#D4942A]">{salesSimulator}</strong>
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="60"
                value={salesSimulator}
                onChange={(e) => setSalesSimulator(Number(e.target.value))}
                aria-label="Quantidade de indicações mensais"
                className="w-full h-2 bg-[#153127] rounded-lg appearance-none cursor-pointer accent-[#F2542D]"
              />
            </div>

            <div className="p-4 rounded-xl bg-[#153127] flex items-center justify-between">
              <span className="text-xs font-semibold text-[#FAF5EC]/80">Ganho mensal estimado:</span>
              <span className="text-lg sm:text-xl font-black text-[#D4942A]">
                R$ {totalMonthlyGain} / mês
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-[#FAF5EC]/85">
            {[
              'Trailers e vídeos curtos prontos para Reels e Status',
              'Mensagens validadas para grupos de WhatsApp',
              'Capas e materiais gráficos oficiais',
              'Repasse transparente via PIX pela conta Asaas',
            ].map((item) => (
              <div key={item} className="flex items-center gap-2 p-2.5 rounded-xl bg-white/[0.04]">
                <CheckCircle className="w-4 h-4 text-[#D4942A] shrink-0" weight="duotone" />
                <span>{item}</span>
              </div>
            ))}
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                navigate('/afiliados');
              }}
              className="w-full py-3.5 px-6 rounded-full bg-[#F2542D] hover:bg-[#D9421E] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Ativar meu link de Afiliado Fundador</span>
              <ArrowRight className="w-4 h-4" weight="bold" />
            </button>

            <a
              href={`https://wa.me/5516997327255?text=${whatsappMsg}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 px-6 rounded-full bg-white/10 hover:bg-white/15 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
            >
              <WhatsappLogo className="w-4 h-4 text-emerald-400" weight="duotone" />
              <span>Tirar dúvidas no WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
