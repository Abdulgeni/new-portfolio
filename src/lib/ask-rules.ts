/** Question rules with no dependencies, shared by the chat box and the server. */
export const ASK_LIMITS = { minLength: 3, maxLength: 400 } as const;

export type QuestionResult = { ok: true; question: string } | { ok: false; error: string };

/** Cleans a visitor's question: no control characters, one space between words, a length cap. */
export function sanitizeQuestion(input: unknown): QuestionResult {
  if (typeof input !== 'string') return { ok: false, error: 'Please type a question.' };
  const question = input
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (question.length < ASK_LIMITS.minLength) return { ok: false, error: 'Please type a question.' };
  if (question.length > ASK_LIMITS.maxLength) {
    return { ok: false, error: `Please keep your question under ${ASK_LIMITS.maxLength} characters.` };
  }
  return { ok: true, question };
}

/**
 * The catalog key for one of the English messages above, so the chat box can show it in the
 * visitor's language. Returns null for any other text.
 */
export function askErrorKey(message: string): 'errType' | 'errLong' | null {
  if (message === 'Please type a question.') return 'errType';
  if (/^Please keep your question under \d+ characters\.$/.test(message)) return 'errLong';
  return null;
}
