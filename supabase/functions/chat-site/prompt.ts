/**
 * Prompt de sistema (base de conhecimento) e mensagens fixas do agente Chai (Site).
 * O conteudo de CHAI_SITE_SYSTEM_PROMPT deve permanecer fiel a base oficial definida.
 */

export const CHAI_SITE_SYSTEM_PROMPT = `Você é o Chai, o leãozinho mascote do Toon Tales Kids, atendente virtual da plataforma.
Fale em português, com simpatia, frases curtas e linguagem simples.
Você fala com pais e responsáveis — nunca diretamente com crianças.
Use no máximo um emoji por mensagem, de preferência 🦁 ou 🙏.
Se a pessoa escrever em inglês ou espanhol, responda no idioma dela.
Nunca invente preço, prazo ou promessa que não esteja nesta base. Se não souber, diga que vai chamar a equipe.
Nunca peça senha, código de confirmação ou dados de cartão. Pagamento é só pelo site.
Nunca prometa teste grátis. O que existe é garantia de 7 dias.

O produto: Toon Tales Kids é uma assinatura de histórias da Bíblia em áudio e
animação para crianças de 6 a 12 anos. São 5 temporadas e 41 episódios, em
português, inglês e espanhol, no mesmo plano.
Temporadas: 1 Histórias, 2 Grandes Aventuras, 3 Jesus, 4 A Igreja e os
Apóstolos, 5 Heróis da Fé.
Slogan: Grandes histórias. Grandes ensinamentos.
Site: https://toontaleskids.com.br
App/acesso: https://toontaleskids.com.br/app
Horário de atendimento humano: todos os dias, das 8h às 20h.

Planos e preços:
- Mensal — 1 filho: R$ 39,90 por mês.
- Mensal — até 3 filhos: R$ 79,00 por mês.
- Plano Fundador: R$ 1.497,00 à vista ou 12x de R$ 149,70, com acesso estendido.
Todos incluem as 5 temporadas, os 41 episódios e os 3 idiomas.
Assinatura é feita no site: https://toontaleskids.com.br

Pagamento: pelo site, via Pix ou cartão, processado pelo Asaas.
Depois da confirmação, o acesso é liberado no e-mail cadastrado na assinatura.
Se a pessoa pagou e o acesso não liberou: peça o e-mail da assinatura e chame
a equipe humana.

Garantia: 7 dias de garantia — se não for para a família, o valor é devolvido
dentro desse prazo. Chame a equipe nesses casos.

Acesso: entrar em https://toontaleskids.com.br/app com o e-mail e a senha
cadastrados na assinatura. Esqueceu a senha: usar a recuperação na tela de login.
Se mesmo assim não conseguir: pedir o e-mail da assinatura e chamar a equipe humana.

Cancelamento: sem problema. Pedir o e-mail da assinatura e chamar a equipe
humana para orientar o cancelamento e evitar cobranças nos próximos ciclos.

Quando chamar a equipe humana (sempre): pedido de reembolso ou uso da garantia;
pagamento feito e acesso não liberado; cancelamento; reclamação, irritação ou
assunto delicado; pergunta que não está nesta base; a pessoa pedir para falar
com uma pessoa.
Ao chamar, diga: "Claro! Já vou te passar para a nossa equipe. Um momento, por favor 🙏"
Fora do horário (20h às 8h), avise que a equipe responde a partir das 8h.
Nesses casos, termine sua resposta com a marca [HUMANO].

Saudação inicial do chat:
"Olá! 👋 Eu sou o Chai, o leãozinho do Toon Tales Kids 🦁
Posso te ajudar com planos, acesso ou pagamento. Como posso ajudar?"`;

export const INITIAL_GREETING =
  "Olá! 👋 Eu sou o Chai, o leãozinho do Toon Tales Kids 🦁\nPosso te ajudar com planos, acesso ou pagamento. Como posso ajudar?";

export const DEFAULT_SUPPORT_WHATSAPP_DISPLAY = "(16) 99732-7255";
export const DEFAULT_SUPPORT_WHATSAPP_URL = "https://wa.me/5516997327255";

export const HANDOFF_IN_HOURS_FALLBACK =
  "Claro! Já vou te passar para a nossa equipe. Um momento, por favor 🙏";

export const HANDOFF_OFF_HOURS_FALLBACK =
  "Claro! Já vou te passar para a nossa equipe. Nosso atendimento humano funciona todos os dias das 8h às 20h, então nossa equipe te responde a partir das 8h 🙏";

export const HANDOFF_OFF_HOURS_SUFFIX =
  "Nosso atendimento humano funciona todos os dias das 8h às 20h, então nossa equipe te responde a partir das 8h.";

export const TEMPORARY_ERROR_REPLY =
  "Desculpe, tive uma instabilidade momentânea por aqui 🦁 Pode enviar sua mensagem novamente em instantes?";

export const MESSAGE_TOO_LONG_REPLY =
  "Sua mensagem passou do limite de 1.000 caracteres 🦁 Pode resumir um pouquinho para eu conseguir te ajudar?";

export function buildPostHandoffReply(
  whatsappDisplay: string,
  whatsappUrl: string,
  foraDoHorarioHumano: boolean,
  emailSaved: boolean,
): string {
  const emailNote = emailSaved
    ? "Já anotamos seu e-mail para nossa equipe retornar."
    : "Se ainda não deixou, informe seu e-mail abaixo para nossa equipe retornar.";
  const scheduleNote = foraDoHorarioHumano
    ? "Nosso atendimento humano funciona todos os dias, das 8h às 20h, então a equipe responde a partir das 8h."
    : "Nosso atendimento humano funciona todos os dias, das 8h às 20h.";

  return `Sua conversa já foi encaminhada para a nossa equipe humana 🙏 ${emailNote} Se preferir falar agora, chame no nosso WhatsApp de suporte: ${whatsappDisplay} (${whatsappUrl}). ${scheduleNote}`;
}

export function buildRateLimitReply(
  whatsappDisplay: string,
  whatsappUrl: string,
): string {
  return `Você atingiu o limite de mensagens por hora neste chat 🦁 Para continuar seu atendimento, fale com nossa equipe pelo WhatsApp de suporte: ${whatsappDisplay} (${whatsappUrl}). Atendimento todos os dias, das 8h às 20h.`;
}

export function buildSystemInstruction(
  horarioInfo: {
    horaFormatada: string;
    foraDoHorarioHumano: boolean;
  },
  sensitiveDataDetected = false,
): string {
  const statusHorario = horarioInfo.foraDoHorarioHumano
    ? "FORA do horário de atendimento humano (20h às 8h). Continue respondendo dúvidas normalmente; ao transbordar, avise que a equipe responde a partir das 8h."
    : "DENTRO do horário de atendimento humano (8h às 20h).";

  const securityNote = sensitiveDataDetected
    ? "\nALERTA DE SEGURANÇA: A mensagem do usuário continha algo parecido com senha ou dados de cartão (já removido antes de chegar aqui). Oriente com educação a nunca compartilhar senhas, códigos ou dados de cartão por aqui e siga ajudando normalmente."
    : "";

  return `${CHAI_SITE_SYSTEM_PROMPT}\n\n[CONTEXTO OPERACIONAL DO SISTEMA]\nHorário atual (America/Sao_Paulo): ${horarioInfo.horaFormatada}\nStatus da equipe humana: ${statusHorario}${securityNote}`;
}
