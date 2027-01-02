/**
 * Logica pura e testavel da Edge Function chat-site — Chai (Toon Tales Kids).
 * Sem dependencias especificas de Deno; usa apenas Web APIs padrao.
 */

import {
  HANDOFF_IN_HOURS_FALLBACK,
  HANDOFF_OFF_HOURS_FALLBACK,
  HANDOFF_OFF_HOURS_SUFFIX,
} from "./prompt.ts";

export interface HistoryEntry {
  role: "user" | "model";
  text: string;
  timestamp: string;
}

export interface BusinessHoursStatus {
  hour: number;
  minute: number;
  horaFormatada: string;
  foraDoHorarioHumano: boolean;
}

export interface ParsedAiReply {
  cleanText: string;
  transbordou: boolean;
}

export interface CorsResolution {
  allowed: boolean;
  allowOrigin: string | null;
}

export interface SanitizationResult {
  sanitized: string;
  hadSensitiveData: boolean;
}

export const ALLOWED_ORIGINS: readonly string[] = [
  "https://toontaleskids.com.br",
  "https://www.toontaleskids.com.br",
];

export const MAX_MESSAGE_LENGTH = 1000;

export function resolveCorsOrigin(
  originHeader: string | null,
  extraOriginsCsv?: string,
): CorsResolution {
  const origin = originHeader?.trim();
  if (!origin) {
    return { allowed: true, allowOrigin: null };
  }

  const allowedSet = new Set<string>(ALLOWED_ORIGINS);
  if (extraOriginsCsv) {
    for (const raw of extraOriginsCsv.split(",")) {
      const cleaned = raw.trim().replace(/\/+$/, "");
      if (cleaned) allowedSet.add(cleaned);
    }
  }

  const normalizedOrigin = origin.replace(/\/+$/, "");
  if (allowedSet.has(normalizedOrigin)) {
    return { allowed: true, allowOrigin: normalizedOrigin };
  }

  return { allowed: false, allowOrigin: null };
}

export function buildCorsHeaders(allowOrigin: string | null): Record<string, string> {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type, authorization, apikey",
    "Access-Control-Max-Age": "86400",
  };

  if (allowOrigin) {
    headers["Access-Control-Allow-Origin"] = allowOrigin;
    headers["Vary"] = "Origin";
  }

  return headers;
}

export function validateSessionId(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (trimmed.length < 8 || trimmed.length > 128) return null;
  if (!/^[a-zA-Z0-9_-]+$/.test(trimmed)) return null;
  return trimmed;
}

export function validateMessage(
  raw: unknown,
  maxLength = MAX_MESSAGE_LENGTH,
): { ok: true; text: string } | { ok: false; code: "empty" | "too_long" } {
  if (typeof raw !== "string") return { ok: false, code: "empty" };
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false, code: "empty" };
  if (trimmed.length > maxLength) return { ok: false, code: "too_long" };
  return { ok: true, text: trimmed };
}

export function isValidEmail(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim().toLowerCase();
  if (trimmed.length < 5 || trimmed.length > 254) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) return null;
  return trimmed;
}

export function extractEmailFromText(text: string): string | null {
  const match = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  if (!match) return null;
  return isValidEmail(match[0]);
}

/**
 * Retorna hora atual em America/Sao_Paulo e se esta fora do horario humano
 * (fora = 20h00 ate 07h59).
 */
export function getSaoPauloHoursStatus(
  now: Date = new Date(),
): BusinessHoursStatus {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Sao_Paulo",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);

  const rawHour = parts.find((p) => p.type === "hour")?.value ?? "00";
  const rawMinute = parts.find((p) => p.type === "minute")?.value ?? "00";

  const parsedHour = Number.parseInt(rawHour, 10);
  const hour = parsedHour === 24 ? 0 : parsedHour;
  const minute = Number.parseInt(rawMinute, 10);

  const horaFormatada = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
  const foraDoHorarioHumano = hour >= 20 || hour < 8;

  return { hour, minute, horaFormatada, foraDoHorarioHumano };
}

export function passesLuhn(digits: string): boolean {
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

/**
 * Remove dados sensiveis (numero de cartao valido por Luhn, CVV explicito e senha explicita)
 * antes de persistir mensagens em historico/logs ou enviar para a IA.
 */
export function sanitizeSensitiveData(input: string): SanitizationResult {
  let sanitized = input;
  let hadSensitiveData = false;

  // Cartoes (13 a 19 digitos com espacos ou hifens opcionais) que passam no algoritmo de Luhn
  sanitized = sanitized.replace(
    /(?<!\d)(?:\d[ -]?){12,18}\d(?!\d)/g,
    (match) => {
      const digits = match.replace(/\D/g, "");
      if (passesLuhn(digits)) {
        hadSensitiveData = true;
        return "[DADO_CARTAO_REMOVIDO]";
      }
      return match;
    },
  );

  // CVV / CVC / codigo de seguranca explicito
  sanitized = sanitized.replace(
    /\b(cvv|cvc|c[oó]digo\s+de\s+seguran[cç]a)(\s*(?:[:=]|é|e)?\s*)\d{3,4}\b/gi,
    (_full, label: string, sep: string) => {
      hadSensitiveData = true;
      return `${label}${sep}[CVV_REMOVIDO]`;
    },
  );

  // Senha / password explicita (ex.: "minha senha é 123456", "senha: abc")
  sanitized = sanitized.replace(
    /\b(senha|password)(\s*(?:[:=]|é|e)\s*)(\S+)/gi,
    (_full, label: string) => {
      hadSensitiveData = true;
      return `${label}: [REMOVIDA]`;
    },
  );

  return { sanitized, hadSensitiveData };
}

/**
 * Remove a marca oculta [HUMANO], detecta transbordo e garante aviso de horario
 * quando fora do expediente (20h as 8h).
 */
export function parseAndFinalizeAiReply(
  rawReply: string,
  foraDoHorarioHumano: boolean,
): ParsedAiReply {
  const handoffRegex = /\[HUMANO\]/gi;
  const transbordou = handoffRegex.test(rawReply);

  let cleanText = rawReply.replace(/\[HUMANO\]/gi, "").trim();

  if (transbordou) {
    if (!cleanText) {
      cleanText = foraDoHorarioHumano
        ? HANDOFF_OFF_HOURS_FALLBACK
        : HANDOFF_IN_HOURS_FALLBACK;
    } else if (
      foraDoHorarioHumano &&
      !/\b0?8\s*h\b|hor[aá]rio|manh[aã]/i.test(cleanText)
    ) {
      cleanText = `${cleanText}\n\n${HANDOFF_OFF_HOURS_SUFFIX}`;
    }
  }

  return { cleanText, transbordou };
}

/**
 * Normaliza o JSONB de historico e mantem apenas as ultimas `maxItems` mensagens.
 */
export function trimHistory(
  history: unknown,
  maxItems = 20,
): HistoryEntry[] {
  if (!Array.isArray(history) || maxItems <= 0) return [];

  const valid: HistoryEntry[] = [];
  for (const item of history) {
    if (!item || typeof item !== "object") continue;
    const entry = item as Record<string, unknown>;
    const role = entry.role;
    const text = entry.text;
    const timestamp = entry.timestamp;

    if (
      (role === "user" || role === "model") &&
      typeof text === "string" &&
      text.trim().length > 0
    ) {
      valid.push({
        role,
        text,
        timestamp:
          typeof timestamp === "string" && timestamp.length > 0
            ? timestamp
            : new Date().toISOString(),
      });
    }
  }

  if (valid.length <= maxItems) return valid;
  return valid.slice(valid.length - maxItems);
}
