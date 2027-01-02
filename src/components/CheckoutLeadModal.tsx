import React, { useState, useEffect } from 'react';
import {
  X,
  CheckCircle,
  LockKey,
  ArrowRight,
  WhatsappLogo,
  CreditCard,
  QrCode,
  WarningCircle,
} from '@phosphor-icons/react';
import { FounderCrownEmblem, ParentalShieldEmblem } from './icons/BrandIcons';
import {
  CHECKOUT_PLANS_CONFIG,
  saveLeadCapture,
  PlanConfig,
  SupportedCurrency,
} from '../config/checkoutConfig';
import { asaasApiService } from '../services/asaasApiService';
import {
  getMetaCookies,
  savePendingPurchase,
  trackInitiateCheckout,
  trackLead,
} from '../services/metaTracking';
import { getActiveAffiliateRef } from '../services/affiliateTracking';

interface CheckoutLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  planId: string;
  currency?: SupportedCurrency;
  onSuccessAccess: () => void;
}

function formatCpfCnpj(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 14);
  if (digits.length <= 11) {
    return digits
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  }
  return digits
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d{1,2})$/, '$1-$2');
}

export const CheckoutLeadModal: React.FC<CheckoutLeadModalProps> = ({
  isOpen,
  onClose,
  planId,
  currency = 'BRL',
  onSuccessAccess,
}) => {
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [cpfCnpj, setCpfCnpj] = useState<string>('');
  const [activeCurrency, setActiveCurrency] = useState<SupportedCurrency>(currency);
  const [paymentMethod, setPaymentMethod] = useState<'PIX' | 'CREDIT_CARD'>('PIX');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [sandboxNotice, setSandboxNotice] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [showExitIntent, setShowExitIntent] = useState<boolean>(false);

  const plan: PlanConfig = CHECKOUT_PLANS_CONFIG[planId] || CHECKOUT_PLANS_CONFIG['vitalicio'];
  const currentPricing = plan.prices[activeCurrency] || plan.prices['BRL'];

  useEffect(() => {
    setActiveCurrency(currency);
  }, [currency]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if ((name || email || phone) && !isSuccess) {
          setShowExitIntent(true);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, name, email, phone, isSuccess, onClose]);

  useEffect(() => {
    if (email.length > 5 || phone.length >= 8) {
      saveLeadCapture({
        name: name || 'Visitante',
        email,
        phone,
        cpfCnpj: cpfCnpj.replace(/\D/g, ''),
        planId: plan.id,
        planName: plan.name,
        planPrice: currentPricing.priceDisplay,
        currency: activeCurrency,
        status: 'initiated',
        lastStep: 'preenchendo_dados_asaas',
      });
    }
  }, [name, email, phone, cpfCnpj, plan, currentPricing, activeCurrency]);

  if (!isOpen) return null;

  const handleAttemptClose = () => {
    if ((name || email || phone) && !isSuccess && !sandboxNotice) {
      saveLeadCapture({
        name: name || 'Responsável',
        email,
        phone,
        cpfCnpj: cpfCnpj.replace(/\D/g, ''),
        planId: plan.id,
        planName: plan.name,
        planPrice: currentPricing.priceDisplay,
        currency: activeCurrency,
        status: 'abandoned',
        lastStep: 'carrinho_abandonado',
      });
      setShowExitIntent(true);
    } else {
      onClose();
    }
  };

  const handleProceedToPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSandboxNotice(null);

    if (!name.trim()) {
      setErrorMessage('Informe o nome completo do responsável.');
      return;
    }
    if (!email.includes('@')) {
      setErrorMessage('Informe um e-mail válido para receber o acesso.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 8) {
      setErrorMessage('Informe seu WhatsApp/telefone com DDD.');
      return;
    }
    const cleanDoc = cpfCnpj.replace(/\D/g, '');
    if (cleanDoc.length !== 11 && cleanDoc.length !== 14) {
      setErrorMessage('Informe um CPF (11 dígitos) ou CNPJ válido exigido pelo Asaas.');
      return;
    }

    setIsSubmitting(true);

    saveLeadCapture({
      name,
      email,
      phone,
      cpfCnpj: cleanDoc,
      planId: plan.id,
      planName: plan.name,
      planPrice: currentPricing.priceDisplay,
      currency: activeCurrency,
      status: 'completed',
      lastStep: 'solicitando_checkout_asaas',
    });

    trackLead({
      contentName: plan.name,
      planId: plan.id,
      value: currentPricing.cashPrice,
      currency: activeCurrency,
    });
    trackInitiateCheckout({
      contentName: plan.name,
      planId: plan.id,
      value: currentPricing.cashPrice,
      currency: activeCurrency,
    });

    const { fbp, fbc } = getMetaCookies();
    const result = await asaasApiService.createCheckout({
      planId: plan.id,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      cpfCnpj: cleanDoc,
      billingType: paymentMethod,
      affiliateCode: getActiveAffiliateRef() || undefined,
      fbp: fbp || undefined,
      fbc: fbc || undefined,
      eventSourceUrl: typeof window !== 'undefined' ? window.location.href : undefined,
    });

    setIsSubmitting(false);

    if (!result.ok && result.error) {
      setErrorMessage(result.error);
      return;
    }

    if (result.checkoutUrl) {
      savePendingPurchase({
        planId: plan.id,
        planName: plan.name,
        value: currentPricing.cashPrice,
        currency: activeCurrency,
        paymentId: result.paymentId || null,
        subscriptionId: result.subscriptionId || null,
      });
      window.location.href = result.checkoutUrl;
      return;
    }

    // Ambiente local ou Asaas sem ASAAS_API_KEY definida na Vercel
    setSandboxNotice(
      result.message ||
        'Integração Asaas pronta. Configure ASAAS_API_KEY na Vercel ou finalize pelo atendimento no WhatsApp.'
    );
  };

  const handleSandboxAccessTest = () => {
    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      onSuccessAccess();
    }, 1500);
  };

  const whatsappRecoveryMsg = encodeURIComponent(
    `Olá! Meu nome é ${name || 'pai/mãe'}, telefone ${phone || ''} e e-mail ${email || ''}. Quero concluir a assinatura do ${plan.name} (${currentPricing.priceDisplay}) pelo Asaas.`
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Assinar ${plan.name}`}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      <div
        onClick={handleAttemptClose}
        className="fixed inset-0 bg-[#091C16]/80 backdrop-blur-sm"
      />

      <div className="relative z-10 w-full max-w-xl rounded-[26px] overflow-hidden bg-[#FAF5EC] border border-[#E4DAC8] shadow-[0_28px_72px_rgba(9,28,22,0.45)] flex flex-col max-h-[92vh] text-[#1C1917]">
        {/* Cabeçalho Floresta Profundo */}
        <div className="bg-[#0E2921] text-white px-5 py-4 sm:px-7 sm:py-5 flex items-center justify-between gap-4 border-b border-white/10">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
              <FounderCrownEmblem className="w-5 h-5 text-[#D4942A]" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-0.5">
                <span className="px-2.5 py-0.5 rounded-full bg-[#F2542D] text-white text-[10px] font-extrabold uppercase tracking-wider">
                  {plan.badge}
                </span>
                <div className="inline-flex rounded-full bg-white/10 p-0.5 text-[10px] font-bold">
                  {(['BRL', 'USD', 'EUR'] as SupportedCurrency[]).map((curr) => (
                    <button
                      key={curr}
                      type="button"
                      onClick={() => setActiveCurrency(curr)}
                      className={`px-2 py-0.5 rounded-full transition-colors cursor-pointer ${
                        activeCurrency === curr
                          ? 'bg-[#D4942A] text-[#091C16] font-extrabold'
                          : 'text-white/80 hover:text-white'
                      }`}
                    >
                      {curr}
                    </button>
                  ))}
                </div>
              </div>
              <h3 className="font-editorial text-lg sm:text-xl font-medium text-white truncate">
                Liberar acesso ao Toon Tales Kids
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAttemptClose}
            aria-label="Fechar janela"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" weight="bold" />
          </button>
        </div>

        {/* Corpo */}
        <div className="p-5 sm:p-7 overflow-y-auto flex-1 space-y-5">
          {!isSuccess ? (
            <form onSubmit={handleProceedToPayment} className="space-y-4">
              {/* Resumo do Plano */}
              <div className="p-4 rounded-2xl bg-[#FFFDF9] border border-[#E4DAC8] flex items-center justify-between gap-4">
                <div className="space-y-0.5 min-w-0">
                  <span className="text-[11px] font-bold text-[#2A6F5B] uppercase tracking-wider">
                    Plano selecionado
                  </span>
                  <h4 className="font-bold text-[#1C1917] text-sm sm:text-base truncate">
                    {plan.name}
                  </h4>
                  <p className="text-xs text-[#57534E]">
                    {plan.asaasMode === 'subscription'
                      ? 'Assinatura mensal via Asaas · cancele quando quiser'
                      : 'Pagamento seguro via Asaas (PIX ou Cartão)'}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-base sm:text-xl font-black font-wordmark text-[#F2542D]">
                    {currentPricing.priceDisplay}
                  </span>
                </div>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-[#FEECE8] border border-[#F2542D]/40 text-[#99250A] text-xs font-semibold flex items-start gap-2.5"
                >
                  <WarningCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#F2542D]" weight="duotone" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {sandboxNotice && (
                <div className="p-4 rounded-2xl bg-[#FFFDF9] border border-[#D4942A]/50 space-y-3 text-xs">
                  <p className="font-bold text-[#1C1917]">Checkout Asaas em modo de preparação</p>
                  <p className="text-[#57534E] leading-relaxed">{sandboxNotice}</p>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={`https://wa.me/5516997327255?text=${whatsappRecoveryMsg}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2A6F5B] hover:bg-[#215948] text-white font-bold transition-colors"
                    >
                      <WhatsappLogo className="w-3.5 h-3.5" weight="duotone" />
                      <span>Concluir via WhatsApp</span>
                    </a>
                    {import.meta.env.DEV && (
                      <button
                        type="button"
                        onClick={handleSandboxAccessTest}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#E4DAC8] bg-[#F1E9DC] hover:bg-[#E4DAC8] text-[#1C1917] font-bold transition-colors cursor-pointer"
                      >
                        <span>Simular entrada no App</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              <div className="space-y-3 text-xs">
                <div>
                  <label htmlFor="checkout-name" className="block font-bold text-[#1C1917] mb-1">
                    Nome completo do responsável *
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    required
                    placeholder="Ex: Maria Clara Oliveira"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4DAC8] bg-[#FFFDF9] text-[#1C1917] text-sm focus:outline-none focus:border-[#0E2921]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="checkout-email" className="block font-bold text-[#1C1917] mb-1">
                      E-mail para receber o acesso *
                    </label>
                    <input
                      id="checkout-email"
                      type="email"
                      required
                      placeholder="seuemail@gmail.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4DAC8] bg-[#FFFDF9] text-[#1C1917] text-sm focus:outline-none focus:border-[#0E2921]"
                    />
                  </div>

                  <div>
                    <label htmlFor="checkout-phone" className="block font-bold text-[#1C1917] mb-1">
                      WhatsApp com DDD *
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      required
                      placeholder="(16) 99732-7255"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4DAC8] bg-[#FFFDF9] text-[#1C1917] text-sm focus:outline-none focus:border-[#0E2921]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="checkout-cpf" className="block font-bold text-[#1C1917] mb-1">
                    CPF ou CNPJ do titular (exigido pelo Asaas) *
                  </label>
                  <input
                    id="checkout-cpf"
                    type="text"
                    required
                    inputMode="numeric"
                    placeholder="000.000.000-00"
                    value={cpfCnpj}
                    onChange={(e) => setCpfCnpj(formatCpfCnpj(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4DAC8] bg-[#FFFDF9] text-[#1C1917] text-sm focus:outline-none focus:border-[#0E2921]"
                  />
                </div>

                <div>
                  <span className="block font-bold text-[#1C1917] mb-1.5">
                    Forma de pagamento preferida
                  </span>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('PIX')}
                      className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                        paymentMethod === 'PIX'
                          ? 'border-[#2A6F5B] bg-[#2A6F5B]/10 text-[#0E2921]'
                          : 'border-[#E4DAC8] bg-[#FFFDF9] text-[#57534E] hover:border-[#1C1917]/30'
                      }`}
                    >
                      <QrCode className="w-4 h-4 text-[#2A6F5B]" weight="duotone" />
                      <span>PIX Instantâneo</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('CREDIT_CARD')}
                      className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                        paymentMethod === 'CREDIT_CARD'
                          ? 'border-[#F2542D] bg-[#F2542D]/10 text-[#1C1917]'
                          : 'border-[#E4DAC8] bg-[#FFFDF9] text-[#57534E] hover:border-[#1C1917]/30'
                      }`}
                    >
                      <CreditCard className="w-4 h-4 text-[#F2542D]" weight="duotone" />
                      <span>Cartão de Crédito</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F1E9DC] border border-[#E4DAC8] flex items-center gap-3 text-xs text-[#57534E]">
                <ParentalShieldEmblem className="w-5 h-5 text-[#2A6F5B] shrink-0" />
                <div>
                  <p className="font-bold text-[#1C1917]">
                    Garantia de 7 dias · Cobrança processada via Asaas
                  </p>
                  <p className="text-[11px]">
                    Você conclui o pagamento na fatura oficial criptografada do Asaas.
                  </p>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 px-6 rounded-full bg-[#F2542D] hover:bg-[#D9421E] disabled:opacity-60 text-white font-bold text-sm shadow-[0_10px_26px_rgba(242,84,45,0.28)] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <LockKey className="w-4 h-4" weight="duotone" />
                <span>
                  {isSubmitting ? 'Gerando fatura segura no Asaas...' : 'Ir para pagamento seguro (Asaas)'}
                </span>
                {!isSubmitting && <ArrowRight className="w-4 h-4" weight="bold" />}
              </button>
            </form>
          ) : (
            <div className="text-center py-8 space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-[#2A6F5B]/15 text-[#2A6F5B] flex items-center justify-center">
                <CheckCircle className="w-10 h-10" weight="duotone" />
              </div>
              <h3 className="font-editorial text-2xl sm:text-3xl text-[#1C1917]">
                Acesso confirmado para {name || 'sua família'}
              </h3>
              <p className="text-sm text-[#57534E] max-w-md mx-auto">
                Abrindo o catálogo completo do Toon Tales Kids em seguida.
              </p>
            </div>
          )}
        </div>

        {/* Exit intent recovery */}
        {showExitIntent && (
          <div className="absolute inset-0 z-20 bg-[#0E2921] p-6 sm:p-8 text-white flex flex-col justify-between">
            <div className="space-y-4 text-center pt-4">
              <span className="inline-flex px-3 py-1 rounded-full bg-white/10 text-[#D4942A] text-xs font-bold uppercase tracking-wider">
                Ficou com alguma dúvida?
              </span>
              <h3 className="font-editorial text-2xl sm:text-3xl text-white">
                Podemos ajudar a concluir sua assinatura pelo WhatsApp
              </h3>
              <p className="text-sm text-white/75 max-w-md mx-auto leading-relaxed">
                Se tiver dúvida sobre parcelamento no cartão, PIX pelo Asaas ou ativação de perfis, fale direto com a nossa equipe.
              </p>
            </div>

            <div className="space-y-3 pt-4">
              <a
                href={`https://wa.me/5516997327255?text=${whatsappRecoveryMsg}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 rounded-full bg-[#F2542D] hover:bg-[#D9421E] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <WhatsappLogo className="w-4 h-4" weight="duotone" />
                <span>Tirar dúvidas no WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 text-xs font-semibold text-white/70 hover:text-white cursor-pointer"
              >
                Fechar janela agora
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
