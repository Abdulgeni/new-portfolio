export interface SendEmailOptions {
  apiKey: string;
  from: string;
  to: string;
  replyTo: string;
  subject: string;
  text: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

export type SendResult = { ok: true } | { ok: false; status: number };

/** Sends one plain-text email through Resend. It never throws. */
export async function sendEmail(options: SendEmailOptions): Promise<SendResult> {
  const { apiKey, from, to, replyTo, subject, text, fetchImpl = fetch, timeoutMs = 10_000 } = options;
  try {
    const response = await fetchImpl('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [to], reply_to: replyTo, subject, text }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    return response.ok ? { ok: true } : { ok: false, status: response.status };
  } catch {
    return { ok: false, status: 0 };
  }
}
