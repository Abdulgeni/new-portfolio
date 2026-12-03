export interface GeminiOptions {
  apiKey: string;
  model: string;
  system: string;
  question: string;
  /** Optional second model, tried when the first one is busy or failing. */
  fallbackModel?: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  maxOutputTokens?: number;
  /** Waits (in milliseconds) before each retry. The number of items is the number of retries. */
  retryDelaysMs?: number[];
}

export type GeminiResult =
  | { ok: true; text: string }
  | { ok: false; reason: 'bad_model' | 'http' | 'blocked' | 'empty' | 'network' };

const MODEL_NAME = /^[A-Za-z0-9][A-Za-z0-9._-]{0,80}$/;
/** Busy or temporarily broken on Google's side. Anything else (a bad key, a wrong model) is not retried. */
const RETRYABLE = new Set([429, 500, 502, 503, 504]);
const DEFAULT_RETRY_DELAYS_MS = [600, 1500];

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Asks Gemini one question. The rules live in the system instruction and the visitor's text is
 * sent separately as the user message, so it can never rewrite the rules. It never throws.
 * When Google says it is busy, it waits briefly and tries again, using the fallback model if one is set.
 */
export async function askGemini(options: GeminiOptions): Promise<GeminiResult> {
  const {
    apiKey,
    model,
    system,
    question,
    fallbackModel,
    fetchImpl = fetch,
    timeoutMs = 15_000,
    maxOutputTokens = 400,
    retryDelaysMs = DEFAULT_RETRY_DELAYS_MS,
  } = options;

  if (!MODEL_NAME.test(model)) return { ok: false, reason: 'bad_model' };
  const fallback = fallbackModel && MODEL_NAME.test(fallbackModel) ? fallbackModel : undefined;

  for (let attempt = 0; ; attempt += 1) {
    const useModel = attempt > 0 && fallback ? fallback : model;
    try {
      const response = await fetchImpl(
        `https://generativelanguage.googleapis.com/v1beta/models/${useModel}:generateContent`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: system }] },
            contents: [{ role: 'user', parts: [{ text: question }] }],
            generationConfig: { temperature: 0.2, maxOutputTokens },
          }),
          signal: AbortSignal.timeout(timeoutMs),
        },
      );

      if (!response.ok) {
        // Only the status and the model name are logged. Never the key or the visitor's text.
        console.error(`Gemini answered HTTP ${response.status} for model ${useModel}`);
        if (RETRYABLE.has(response.status) && attempt < retryDelaysMs.length) {
          await wait(retryDelaysMs[attempt]);
          continue;
        }
        return { ok: false, reason: 'http' };
      }

      const data = (await response.json()) as {
        promptFeedback?: { blockReason?: string };
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      if (data.promptFeedback?.blockReason) return { ok: false, reason: 'blocked' };

      const text = (data.candidates?.[0]?.content?.parts ?? [])
        .map((part) => part.text ?? '')
        .join('')
        .trim();
      return text ? { ok: true, text } : { ok: false, reason: 'empty' };
    } catch {
      return { ok: false, reason: 'network' };
    }
  }
}
