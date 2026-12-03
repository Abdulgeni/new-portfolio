export interface GeminiOptions {
  apiKey: string;
  model: string;
  system: string;
  question: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  maxOutputTokens?: number;
}

export type GeminiResult =
  | { ok: true; text: string }
  | { ok: false; reason: 'bad_model' | 'http' | 'blocked' | 'empty' | 'network' };

const MODEL_NAME = /^[A-Za-z0-9][A-Za-z0-9._-]{0,80}$/;

/**
 * Asks Gemini one question. The rules live in the system instruction and the visitor's text is
 * sent separately as the user message, so it can never rewrite the rules. It never throws.
 */
export async function askGemini(options: GeminiOptions): Promise<GeminiResult> {
  const {
    apiKey,
    model,
    system,
    question,
    fetchImpl = fetch,
    timeoutMs = 15_000,
    maxOutputTokens = 400,
  } = options;

  if (!MODEL_NAME.test(model)) return { ok: false, reason: 'bad_model' };

  try {
    const response = await fetchImpl(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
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
    if (!response.ok) return { ok: false, reason: 'http' };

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
