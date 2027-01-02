import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowCounterClockwise,
  CheckCircle,
  PaperPlaneRight,
  WhatsappLogo,
  X,
} from '@phosphor-icons/react';
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from '../lib/supabaseClient';

interface ChaiSiteChatProps {
  isLandingPage?: boolean;
  hasFloatingMiniPlayer?: boolean;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

interface PersistedChatState {
  sessionId: string;
  messages: ChatMessage[];
  precisaHumano: boolean;
  emailEnviado: boolean;
}

const SESSION_ID_KEY = 'toontales_chai_session_id';
const CHAT_STATE_KEY = 'toontales_chai_chat_state_v1';
const FALLBACK_CHAT_ENDPOINT = 'https://bbynuvgtwurpygjjyucv.supabase.co/functions/v1/chat-site';
const SUPPORT_WHATSAPP_URL = 'https://wa.me/5516997327255';
const SUPPORT_WHATSAPP_DISPLAY = '(16) 99732-7255';
const MAX_MESSAGE_LENGTH = 1000;

const INITIAL_GREETING =
  'Olá! 👋 Eu sou o Chai, o leãozinho do Toon Tales Kids 🦁\nPosso te ajudar com planos, acesso ou pagamento. Como posso ajudar?';

const QUICK_SUGGESTIONS: readonly string[] = [
  'Quais são os planos?',
  'Como funciona a garantia?',
  'Já paguei e não consigo acessar',
  'Quero falar com uma pessoa',
];

function getChatEndpoint(): string {
  const viteEnvUrl =
    typeof import.meta !== 'undefined'
      ? (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_CHAT_SITE_URL
      : undefined;
  if (viteEnvUrl && viteEnvUrl.trim()) {
    return viteEnvUrl.trim();
  }
  if (isSupabaseConfigured()) {
    return `${SUPABASE_URL.replace(/\/$/, '')}/functions/v1/chat-site`;
  }
  return FALLBACK_CHAT_ENDPOINT;
}

function generateSessionId(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return `web_${crypto.randomUUID().replace(/-/g, '')}`;
    }
  } catch {
    // fallback abaixo
  }
  return `web_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 14)}`;
}

function createGreetingMessage(): ChatMessage {
  return {
    id: 'greeting',
    role: 'assistant',
    text: INITIAL_GREETING,
    timestamp: new Date().toISOString(),
  };
}

function passesLuhn(digits: string): boolean {
  if (!/^\d{13,19}$/.test(digits)) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = digits.charCodeAt(i) - 48;
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

function maskSensitiveLocalText(input: string): string {
  let out = input.replace(/(?<!\d)(?:\d[ -]?){12,18}\d(?!\d)/g, (match) => {
    const digits = match.replace(/\D/g, '');
    return passesLuhn(digits) ? '[DADO_CARTAO_REMOVIDO]' : match;
  });
  out = out.replace(
    /\b(cvv|cvc|c[oó]digo\s+de\s+seguran[cç]a)(\s*(?:[:=]|é|e)?\s*)\d{3,4}\b/gi,
    '$1$2[CVV_REMOVIDO]',
  );
  out = out.replace(
    /\b(senha|password)(\s*(?:[:=]|é|e)\s*)(\S+)/gi,
    '$1: [REMOVIDA]',
  );
  return out;
}

function loadInitialState(): PersistedChatState {
  if (typeof window === 'undefined') {
    return {
      sessionId: 'ssr_placeholder',
      messages: [createGreetingMessage()],
      precisaHumano: false,
      emailEnviado: false,
    };
  }

  let sessionId = '';
  try {
    sessionId = window.localStorage.getItem(SESSION_ID_KEY)?.trim() || '';
    if (!sessionId || !/^[a-zA-Z0-9_-]{8,128}$/.test(sessionId)) {
      sessionId = generateSessionId();
      window.localStorage.setItem(SESSION_ID_KEY, sessionId);
    }
  } catch {
    sessionId = generateSessionId();
  }

  try {
    const raw = window.localStorage.getItem(CHAT_STATE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedChatState>;
      if (
        parsed &&
        parsed.sessionId === sessionId &&
        Array.isArray(parsed.messages) &&
        parsed.messages.length > 0
      ) {
        const validMessages = parsed.messages.filter(
          (m): m is ChatMessage =>
            Boolean(m) &&
            typeof m.id === 'string' &&
            (m.role === 'user' || m.role === 'assistant') &&
            typeof m.text === 'string' &&
            typeof m.timestamp === 'string',
        );
        if (validMessages.length > 0) {
          return {
            sessionId,
            messages: validMessages.slice(-40),
            precisaHumano: Boolean(parsed.precisaHumano),
            emailEnviado: Boolean(parsed.emailEnviado),
          };
        }
      }
    }
  } catch {
    // ignora JSON corrompido
  }

  return {
    sessionId,
    messages: [createGreetingMessage()],
    precisaHumano: false,
    emailEnviado: false,
  };
}

function getFriendlyLinkLabel(href: string): string {
  try {
    const url = new URL(href);
    const host = url.hostname.toLowerCase().replace(/^www\./, '');
    const path = url.pathname.replace(/\/+$/, '').toLowerCase();

    if (host === 'toontaleskids.com.br') {
      if (path === '' || path === '/') {
        return 'Ver planos e assinar';
      }
      if (path === '/app' || path.startsWith('/app/')) {
        return 'Acessar o app';
      }
    }

    if (host === 'wa.me' || host === 'api.whatsapp.com') {
      return 'Abrir WhatsApp';
    }
  } catch {
    // mantém a URL original se não for válida
  }
  return href;
}

function renderTextWithLinks(text: string, isUser: boolean): React.ReactNode {
  const urlPattern = /(https?:\/\/[^\s)<>]+)/g;
  const lines = text.split('\n');

  return lines.map((line, lineIdx) => {
    const segments = line.split(urlPattern);
    return (
      <React.Fragment key={lineIdx}>
        {segments.map((seg, segIdx) => {
          if (/^https?:\/\/[^\s)<>]+$/.test(seg)) {
            const trimmedHref = seg.replace(/[.,;:!?]+$/, '');
            const trailing = seg.slice(trimmedHref.length);
            const displayLabel = isUser ? trimmedHref : getFriendlyLinkLabel(trimmedHref);
            return (
              <React.Fragment key={segIdx}>
                <a
                  href={trimmedHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ overflowWrap: 'anywhere', wordBreak: 'break-word' }}
                  className={`underline underline-offset-2 font-semibold ${
                    isUser
                      ? 'text-white hover:text-[#FAF5EC]/90'
                      : 'text-[#F2542D] hover:text-[#D9421E]'
                  }`}
                >
                  {displayLabel}
                </a>
                {trailing}
              </React.Fragment>
            );
          }
          return <React.Fragment key={segIdx}>{seg}</React.Fragment>;
        })}
        {lineIdx < lines.length - 1 && <br />}
      </React.Fragment>
    );
  });
}

const ChaiAvatar: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className}>
    <circle cx="20" cy="20" r="19" fill="#D4942A" />
    <circle cx="20" cy="21" r="14" fill="#B56E1A" />
    <circle cx="11.5" cy="12" r="4" fill="#D4942A" stroke="#F2C97D" strokeWidth="1.2" />
    <circle cx="28.5" cy="12" r="4" fill="#D4942A" stroke="#F2C97D" strokeWidth="1.2" />
    <circle cx="20" cy="22" r="11" fill="#F2C97D" />
    <ellipse cx="20" cy="26" rx="5.5" ry="4" fill="#FAF5EC" />
    <circle cx="16" cy="20" r="1.6" fill="#1C1917" />
    <circle cx="24" cy="20" r="1.6" fill="#1C1917" />
    <circle cx="16.5" cy="19.4" r="0.55" fill="#FFFFFF" />
    <circle cx="24.5" cy="19.4" r="0.55" fill="#FFFFFF" />
    <path d="M18.2 24.1L20 25.8L21.8 24.1C21.2 23.4 18.8 23.4 18.2 24.1Z" fill="#0E2921" />
    <path d="M20 25.8V27.1M18 27.6C18.8 28.4 21.2 28.4 22 27.6" stroke="#0E2921" strokeWidth="1.3" strokeLinecap="round" />
  </svg>
);

export const ChaiSiteChat: React.FC<ChaiSiteChatProps> = ({
  isLandingPage = false,
  hasFloatingMiniPlayer = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [chatState, setChatState] = useState<PersistedChatState>(() => loadInitialState());
  const [inputValue, setInputValue] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [isSendingEmail, setIsSendingEmail] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(SESSION_ID_KEY, chatState.sessionId);
      window.localStorage.setItem(CHAT_STATE_KEY, JSON.stringify(chatState));
    } catch {
      // ignora erro de quota ou modo privado
    }
  }, [chatState]);

  useEffect(() => {
    if (!isOpen) return;
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatState.messages, isSending, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 80);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  const hasUserMessage = chatState.messages.some((m) => m.role === 'user');

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isSending) return;
    if (trimmed.length > MAX_MESSAGE_LENGTH) return;

    const safeLocalText = maskSensitiveLocalText(trimmed);
    const userMsg: ChatMessage = {
      id: `u_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      role: 'user',
      text: safeLocalText,
      timestamp: new Date().toISOString(),
    };

    const looksLikeEmail = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(trimmed);

    setInputValue('');
    setChatState((prev) => ({
      ...prev,
      messages: [...prev.messages, userMsg].slice(-40),
    }));
    setIsSending(true);

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (isSupabaseConfigured()) {
        headers.apikey = SUPABASE_ANON_KEY;
      }

      const res = await fetch(getChatEndpoint(), {
        method: 'POST',
        headers,
        body: JSON.stringify({
          session_id: chatState.sessionId,
          mensagem: trimmed,
        }),
      });

      const data = (await res.json().catch(() => null)) as {
        resposta?: string;
        precisa_humano?: boolean;
      } | null;

      const replyText =
        data && typeof data.resposta === 'string' && data.resposta.trim()
          ? data.resposta.trim()
          : `Desculpe, tive uma instabilidade momentânea por aqui 🦁 Se preferir, fale no nosso WhatsApp: ${SUPPORT_WHATSAPP_DISPLAY} (${SUPPORT_WHATSAPP_URL}).`;

      const assistantMsg: ChatMessage = {
        id: `a_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        role: 'assistant',
        text: replyText,
        timestamp: new Date().toISOString(),
      };

      setChatState((prev) => ({
        ...prev,
        messages: [...prev.messages, assistantMsg].slice(-40),
        precisaHumano: prev.precisaHumano || Boolean(data?.precisa_humano),
        emailEnviado: prev.emailEnviado || (prev.precisaHumano && looksLikeEmail && res.ok),
      }));
    } catch {
      const fallbackMsg: ChatMessage = {
        id: `err_${Date.now()}`,
        role: 'assistant',
        text: `Não consegui conectar agora 🦁 Tente novamente em instantes ou chame nossa equipe no WhatsApp: ${SUPPORT_WHATSAPP_DISPLAY} (${SUPPORT_WHATSAPP_URL}). Atendimento todos os dias, das 8h às 20h.`,
        timestamp: new Date().toISOString(),
      };
      setChatState((prev) => ({
        ...prev,
        messages: [...prev.messages, fallbackMsg].slice(-40),
      }));
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmitEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = emailInput.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleaned)) {
      setEmailError('Digite um e-mail válido.');
      return;
    }

    setEmailError(null);
    setIsSendingEmail(true);

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (isSupabaseConfigured()) {
        headers.apikey = SUPABASE_ANON_KEY;
      }

      const res = await fetch(getChatEndpoint(), {
        method: 'POST',
        headers,
        body: JSON.stringify({
          session_id: chatState.sessionId,
          email_contato: cleaned,
          mensagem: cleaned,
        }),
      });

      const data = (await res.json().catch(() => null)) as {
        resposta?: string;
        precisa_humano?: boolean;
      } | null;

      if (!res.ok) {
        setEmailError('Não foi possível registrar seu e-mail agora. Tente pelo WhatsApp abaixo.');
        return;
      }

      setEmailInput('');
      setChatState((prev) => {
        const nextMessages: ChatMessage[] = [
          ...prev.messages,
          {
            id: `eu_${Date.now()}`,
            role: 'user',
            text: cleaned,
            timestamp: new Date().toISOString(),
          },
        ];
        if (data?.resposta) {
          nextMessages.push({
            id: `ea_${Date.now() + 1}`,
            role: 'assistant',
            text: data.resposta,
            timestamp: new Date().toISOString(),
          });
        }
        return {
          ...prev,
          messages: nextMessages.slice(-40),
          precisaHumano: true,
          emailEnviado: true,
        };
      });
    } catch {
      setEmailError('Erro de conexão. Tente novamente ou chame no WhatsApp abaixo.');
    } finally {
      setIsSendingEmail(false);
    }
  };

  const handleResetConversation = () => {
    const newSessionId = generateSessionId();
    setInputValue('');
    setEmailInput('');
    setEmailError(null);
    setChatState({
      sessionId: newSessionId,
      messages: [createGreetingMessage()],
      precisaHumano: false,
      emailEnviado: false,
    });
  };

  const triggerPositionClass = isLandingPage
    ? 'bottom-5 right-4 sm:bottom-6 sm:right-6'
    : hasFloatingMiniPlayer
      ? 'bottom-36 right-4 lg:bottom-24 lg:right-6'
      : 'bottom-20 right-4 lg:bottom-6 lg:right-6';

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Abrir chat de atendimento com o Chai"
          className={`fixed ${triggerPositionClass} z-50 inline-flex items-center gap-2.5 rounded-full bg-[#F2542D] hover:bg-[#D9421E] active:scale-[0.98] text-white font-bold text-sm px-5 py-3 shadow-[0_10px_28px_rgba(9,28,22,0.38)] border border-white/15 transition-all duration-200 cursor-pointer`}
        >
          <span>Fale com o Chai 🦁</span>
        </button>
      )}

      {isOpen && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label="Chat com o Chai — Atendimento Toon Tales Kids"
          className="fixed inset-x-2 bottom-2 z-50 flex flex-col h-[82dvh] max-h-[620px] sm:inset-auto sm:right-6 sm:bottom-6 sm:w-[388px] sm:h-[560px] sm:max-h-[calc(100vh-5rem)] rounded-2xl overflow-hidden bg-[#FAF5EC] text-[#1C1917] border border-[#E4DAC8] shadow-[0_20px_56px_rgba(9,28,22,0.42)]"
        >
          {/* Cabeçalho */}
          <div className="bg-[#0E2921] text-[#FAF5EC] px-4 py-3 flex items-center justify-between gap-3 shrink-0 border-b border-white/10">
            <div className="flex items-center gap-2.5 min-w-0">
              <ChaiAvatar className="w-9 h-9 shrink-0" />
              <div className="min-w-0">
                <p className="font-brand font-bold text-base leading-tight text-[#FAF5EC] truncate">
                  Chai
                </p>
                <p className="text-[11px] text-[#A9BDB5] leading-tight truncate">
                  Toon Tales Kids · 8h às 20h
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {hasUserMessage && (
                <button
                  type="button"
                  onClick={handleResetConversation}
                  aria-label="Iniciar nova conversa"
                  title="Nova conversa"
                  className="w-8 h-8 rounded-full hover:bg-white/10 text-[#A9BDB5] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ArrowCounterClockwise className="w-4 h-4" weight="bold" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Fechar chat"
                className="w-8 h-8 rounded-full hover:bg-white/10 text-[#FAF5EC] flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" weight="bold" />
              </button>
            </div>
          </div>

          {/* Área de mensagens */}
          <div
            className="flex-1 overflow-y-auto px-3.5 py-4 space-y-3 bg-[#FAF5EC]"
            aria-live="polite"
          >
            {chatState.messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    style={{ overflowWrap: 'anywhere', wordBreak: 'break-word' }}
                    className={`max-w-[85%] min-w-0 rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed shadow-sm ${
                      isUser
                        ? 'bg-[#0E2921] text-[#FAF5EC] rounded-br-sm'
                        : 'bg-[#FFFDF9] text-[#1C1917] border border-[#E4DAC8] rounded-bl-sm'
                    }`}
                  >
                    {renderTextWithLinks(msg.text, isUser)}
                  </div>
                </div>
              );
            })}

            {/* Botões rápidos de sugestão */}
            {!hasUserMessage && !isSending && (
              <div className="pt-1 flex flex-wrap gap-2">
                {QUICK_SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => void sendMessage(suggestion)}
                    className="text-left text-xs font-semibold px-3 py-1.5 rounded-full bg-[#FFFDF9] hover:bg-[#F1E9DC] text-[#0E2921] border border-[#D4C7B0] transition-colors cursor-pointer"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}

            {/* Indicador de digitação */}
            {isSending && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm bg-[#FFFDF9] border border-[#E4DAC8] px-3.5 py-2 text-xs font-medium text-[#57534E]">
                  <span className="inline-flex gap-1" aria-hidden="true">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#D4942A] animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#D4942A] animate-bounce [animation-delay:120ms]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#D4942A] animate-bounce [animation-delay:240ms]" />
                  </span>
                  <span>Chai está digitando...</span>
                </div>
              </div>
            )}

            {/* Caixa de transbordo humano + coleta de e-mail */}
            {chatState.precisaHumano && (
              <div className="rounded-xl bg-[#F1E9DC] border border-[#D4C7B0] p-3 space-y-2.5">
                {chatState.emailEnviado ? (
                  <div className="flex items-start gap-2 text-xs font-semibold text-[#0E2921]">
                    <CheckCircle className="w-4 h-4 text-[#2A6F5B] shrink-0 mt-0.5" weight="fill" />
                    <span>E-mail registrado! Nossa equipe vai retornar por lá.</span>
                  </div>
                ) : (
                  <form onSubmit={(e) => void handleSubmitEmail(e)} className="space-y-2">
                    <label
                      htmlFor="chai-handoff-email"
                      className="block text-xs font-bold text-[#0E2921]"
                    >
                      Deixe seu e-mail para nossa equipe retornar:
                    </label>
                    <div className="flex gap-1.5">
                      <input
                        id="chai-handoff-email"
                        type="email"
                        required
                        value={emailInput}
                        onChange={(e) => {
                          setEmailInput(e.target.value);
                          if (emailError) setEmailError(null);
                        }}
                        placeholder="seu@email.com"
                        className="flex-1 min-w-0 rounded-lg bg-[#FFFDF9] border border-[#D4C7B0] px-2.5 py-2 text-xs text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:ring-2 focus:ring-[#D4942A]"
                      />
                      <button
                        type="submit"
                        disabled={isSendingEmail}
                        className="rounded-lg bg-[#0E2921] hover:bg-[#173d31] disabled:opacity-60 text-[#FAF5EC] text-xs font-bold px-3 py-2 shrink-0 cursor-pointer transition-colors"
                      >
                        {isSendingEmail ? '...' : 'Enviar'}
                      </button>
                    </div>
                    {emailError && (
                      <p className="text-[11px] font-medium text-[#B91C1C]">{emailError}</p>
                    )}
                  </form>
                )}

                <a
                  href={`${SUPPORT_WHATSAPP_URL}?text=${encodeURIComponent(
                    'Olá! Vim pelo chat do site Toon Tales Kids e preciso de atendimento.',
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#2A6F5B] hover:bg-[#225B4A] text-white text-xs font-bold px-3 py-2 transition-colors"
                >
                  <WhatsappLogo className="w-4 h-4" weight="fill" />
                  <span>WhatsApp {SUPPORT_WHATSAPP_DISPLAY} · 8h às 20h</span>
                </a>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Barra de envio + aviso discreto */}
          <div className="bg-[#FFFDF9] border-t border-[#E4DAC8] px-3 pt-2.5 pb-2.5 shrink-0 space-y-2">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage(inputValue);
              }}
              className="flex items-center gap-2"
            >
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                maxLength={MAX_MESSAGE_LENGTH}
                disabled={isSending}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Digite sua dúvida..."
                aria-label="Escreva sua mensagem para o Chai"
                className="flex-1 min-w-0 rounded-full bg-[#FAF5EC] border border-[#E4DAC8] px-4 py-2.5 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:ring-2 focus:ring-[#D4942A] disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={isSending || !inputValue.trim()}
                aria-label="Enviar mensagem"
                className="w-10 h-10 rounded-full bg-[#F2542D] hover:bg-[#D9421E] disabled:opacity-45 text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <PaperPlaneRight className="w-4 h-4" weight="fill" />
              </button>
            </form>

            <p className="text-[10.5px] text-center text-[#57534E] leading-tight">
              Atendente virtual. Não envie senha nem dados de cartão por aqui.
            </p>
          </div>
        </div>
      )}
    </>
  );
};
