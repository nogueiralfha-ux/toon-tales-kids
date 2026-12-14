/**
 * Remove emojis e simbolos decorativos do inicio de rotulos do catalogo
 * apenas na camada de exibicao, preservando os dados originais.
 */
export function cleanLabel(text: string | undefined | null): string {
  if (!text) return '';
  return text
    .replace(/^[\p{Extended_Pictographic}\p{Emoji_Presentation}\uFE0F\u200D\s•·]+/u, '')
    .trim();
}
