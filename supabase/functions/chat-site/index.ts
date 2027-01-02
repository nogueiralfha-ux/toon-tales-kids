import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2";
import {
  DEFAULT_SUPPORT_WHATSAPP_DISPLAY,
  DEFAULT_SUPPORT_WHATSAPP_URL,
  MESSAGE_TOO_LONG_REPLY,
  TEMPORARY_ERROR_REPLY,
  buildPostHandoffReply,
  buildRateLimitReply,
  buildSystemInstruction,
} from "./prompt.ts";
import {
  type HistoryEntry,
  buildCorsHeaders,
  extractEmailFromText,
  getSaoPauloHoursStatus,
  isValidEmail,
  parseAndFinalizeAiReply,
  resolveCorsOrigin,
  sanitizeSensitiveData,
  trimHistory,
  validateMessage,
  validateSessionId,
} from "./logic.ts";

const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
const MAX_HISTORY_MESSAGES = 20;
const MAX_MESSAGES_PER_HOUR = 30;

interface SiteConversaRow {
  id: string;
  session_id: string;
  historico: unknown;
  precisa_humano: boolean;
  email_contato: string | null;
}

function getRequiredEnv(name: string): string {
  const value = Deno.env.get(name)?.trim();
  if (!value) {
    throw new Error(`Variável de ambiente obrigatória ausente: ${name}`);
  }
  return value;
}

function createServiceClient(): SupabaseClient {
  const supabaseUrl = getRequiredEnv("SUPABASE_URL");
  const serviceRoleKey = getRequiredEnv("SUPABASE_SERVICE_ROLE_KEY");
  return createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function jsonResponse(
  body: Record<string, unknown>,
  status: number,
  corsHeaders: Record<string, string>,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json; charset=utf-8",
    },
  });
}

async function generateGeminiReply(
  geminiApiKey: string,
  model: string,
  systemInstruction: string,
  history: HistoryEntry[],
  userText: string,
): Promise<string | null> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  const contents = [
    ...history.map((item) => ({
      role: item.role,
      parts: [{ text: item.text }],
    })),
    {
      role: "user",
      parts: [{ text: userText }],
    },
  ];

  const generationConfig: Record<string, unknown> = {
    temperature: 0.3,
    maxOutputTokens: 450,
  };
  if (model.includes("2.5")) {
    generationConfig.thinkingConfig = { thinkingBudget: 0 };
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": geminiApiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemInstruction }],
        },
        contents,
        generationConfig,
      }),
      signal: AbortSignal.timeout(15_000),
    });

    if (!res.ok) {
      const errBody = await res.text();
      console.error(`[chai-site] Erro Gemini (${res.status}):`, errBody.slice(0, 400));
      return null;
    }

    const data = await res.json() as {
      candidates?: Array<{
        content?: {
          parts?: Array<{ text?: string }>;
        };
      }>;
    };

    const parts = data.candidates?.[0]?.content?.parts;
    if (!Array.isArray(parts)) return null;

    const text = parts
      .map((p) => (typeof p.text === "string" ? p.text : ""))
      .join("")
      .trim();

    return text || null;
  } catch (err) {
    console.error("[chai-site] Erro de rede ao chamar Gemini:", err instanceof Error ? err.message : String(err));
    return null;
  }
}

Deno.serve(async (req: Request): Promise<Response> => {
  const extraOriginsCsv = Deno.env.get("CHAT_SITE_EXTRA_ORIGINS")?.trim() || undefined;
  const cors = resolveCorsOrigin(req.headers.get("origin"), extraOriginsCsv);
  const corsHeaders = buildCorsHeaders(cors.allowOrigin);

  try {
    if (req.method === "OPTIONS") {
      if (!cors.allowed) {
        return jsonResponse({ error: "Origem não autorizada." }, 403, {});
      }
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (req.method !== "POST") {
      return jsonResponse({ error: "Method Not Allowed" }, 405, corsHeaders);
    }

    if (!cors.allowed) {
      return jsonResponse({ error: "Origem não autorizada." }, 403, {});
    }

    let body: Record<string, unknown>;
    try {
      const parsed = await req.json();
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return jsonResponse({ error: "JSON inválido." }, 400, corsHeaders);
      }
      body = parsed as Record<string, unknown>;
    } catch {
      return jsonResponse({ error: "JSON inválido." }, 400, corsHeaders);
    }

    const sessionId = validateSessionId(body.session_id);
    if (!sessionId) {
      return jsonResponse({ error: "session_id inválido." }, 400, corsHeaders);
    }

    const explicitEmail = isValidEmail(body.email_contato);
    const hasRawMessage = body.mensagem !== undefined && body.mensagem !== null && String(body.mensagem).trim() !== "";
    const messageCheck = hasRawMessage ? validateMessage(body.mensagem) : null;

    if (messageCheck && !messageCheck.ok && messageCheck.code === "too_long") {
      return jsonResponse(
        { resposta: MESSAGE_TOO_LONG_REPLY, precisa_humano: false },
        400,
        corsHeaders,
      );
    }

    const rawMessageText = messageCheck && messageCheck.ok ? messageCheck.text : "";
    if (!rawMessageText && !explicitEmail) {
      return jsonResponse({ error: "Mensagem vazia." }, 400, corsHeaders);
    }

    const whatsappDisplay =
      Deno.env.get("SUPPORT_WHATSAPP_DISPLAY")?.trim() || DEFAULT_SUPPORT_WHATSAPP_DISPLAY;
    const whatsappUrl =
      Deno.env.get("SUPPORT_WHATSAPP_URL")?.trim() || DEFAULT_SUPPORT_WHATSAPP_URL;

    const supabase = createServiceClient();

    // Anti-abuso: maximo de 30 mensagens por sessao por hora
    const oneHourAgoIso = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count: recentCount, error: countError } = await supabase
      .from("site_logs")
      .select("id", { count: "exact", head: true })
      .eq("session_id", sessionId)
      .gte("criado_em", oneHourAgoIso);

    if (countError) {
      console.error("[chai-site] Erro ao verificar rate limit:", countError.message);
    } else if ((recentCount ?? 0) >= MAX_MESSAGES_PER_HOUR) {
      return jsonResponse(
        {
          resposta: buildRateLimitReply(whatsappDisplay, whatsappUrl),
          precisa_humano: false,
        },
        429,
        corsHeaders,
      );
    }

    // Busca conversa existente pelo session_id
    const { data: conversa, error: fetchError } = await supabase
      .from("site_conversas")
      .select("id, session_id, historico, precisa_humano, email_contato")
      .eq("session_id", sessionId)
      .maybeSingle<SiteConversaRow>();

    if (fetchError) {
      console.error("[chai-site] Erro ao buscar conversa:", fetchError.message);
      return jsonResponse(
        { resposta: TEMPORARY_ERROR_REPLY, precisa_humano: false },
        500,
        corsHeaders,
      );
    }

    const existingHistory = trimHistory(conversa?.historico, MAX_HISTORY_MESSAGES);
    const { sanitized: sanitizedUserText, hadSensitiveData } = sanitizeSensitiveData(
      rawMessageText || (explicitEmail ? `Meu e-mail para retorno: ${explicitEmail}` : ""),
    );
    const capturedEmail =
      explicitEmail ?? extractEmailFromText(sanitizedUserText) ?? conversa?.email_contato ?? null;
    const horarioInfo = getSaoPauloHoursStatus();
    const nowIso = new Date().toISOString();

    // Caso A: sessao ja transbordou para humano OU envio puro de email_contato
    // Nunca chama a IA novamente nesta sessao.
    if (conversa?.precisa_humano || (!rawMessageText && explicitEmail)) {
      const replyText = buildPostHandoffReply(
        whatsappDisplay,
        whatsappUrl,
        horarioInfo.foraDoHorarioHumano,
        Boolean(capturedEmail),
      );

      const nextHistory = trimHistory(
        [
          ...existingHistory,
          { role: "user", text: sanitizedUserText, timestamp: nowIso },
          { role: "model", text: replyText, timestamp: nowIso },
        ],
        MAX_HISTORY_MESSAGES,
      );

      const { error: upsertError } = await supabase
        .from("site_conversas")
        .upsert(
          {
            session_id: sessionId,
            historico: nextHistory,
            precisa_humano: true,
            email_contato: capturedEmail,
            atualizado_em: nowIso,
          },
          { onConflict: "session_id" },
        );

      if (upsertError) {
        console.error("[chai-site] Erro ao atualizar conversa pos-transbordo:", upsertError.message);
      }

      const { error: logError } = await supabase
        .from("site_logs")
        .insert({
          session_id: sessionId,
          mensagem_recebida: sanitizedUserText,
          resposta_enviada: replyText,
          transbordou: true,
        });

      if (logError) {
        console.error("[chai-site] Erro ao inserir site_logs:", logError.message);
      }

      return jsonResponse(
        { resposta: replyText, precisa_humano: true },
        200,
        corsHeaders,
      );
    }

    // Caso B: sessao ativa com IA (Gemini)
    const geminiApiKey = getRequiredEnv("GEMINI_API_KEY");
    const geminiModel = Deno.env.get("GEMINI_MODEL")?.trim() || DEFAULT_GEMINI_MODEL;
    const systemInstruction = buildSystemInstruction(horarioInfo, hadSensitiveData);

    const rawAiReply = await generateGeminiReply(
      geminiApiKey,
      geminiModel,
      systemInstruction,
      existingHistory,
      sanitizedUserText,
    );

    let replyText: string;
    let transbordou = false;

    if (!rawAiReply) {
      replyText = TEMPORARY_ERROR_REPLY;
    } else {
      const parsed = parseAndFinalizeAiReply(
        rawAiReply,
        horarioInfo.foraDoHorarioHumano,
      );
      replyText = parsed.cleanText;
      transbordou = parsed.transbordou;
    }

    const nextHistory = trimHistory(
      [
        ...existingHistory,
        { role: "user", text: sanitizedUserText, timestamp: nowIso },
        { role: "model", text: replyText, timestamp: nowIso },
      ],
      MAX_HISTORY_MESSAGES,
    );

    const { error: upsertError } = await supabase
      .from("site_conversas")
      .upsert(
        {
          session_id: sessionId,
          historico: nextHistory,
          precisa_humano: transbordou,
          email_contato: capturedEmail,
          atualizado_em: nowIso,
        },
        { onConflict: "session_id" },
      );

    if (upsertError) {
      console.error("[chai-site] Erro ao salvar site_conversas:", upsertError.message);
    }

    const { error: logError } = await supabase
      .from("site_logs")
      .insert({
        session_id: sessionId,
        mensagem_recebida: sanitizedUserText,
        resposta_enviada: replyText,
        transbordou,
      });

    if (logError) {
      console.error("[chai-site] Erro ao inserir site_logs:", logError.message);
    }

    return jsonResponse(
      { resposta: replyText, precisa_humano: transbordou },
      200,
      corsHeaders,
    );
  } catch (err) {
    console.error("[chai-site] Erro inesperado:", err instanceof Error ? err.message : String(err));
    return jsonResponse(
      { resposta: TEMPORARY_ERROR_REPLY, precisa_humano: false },
      500,
      corsHeaders,
    );
  }
});
