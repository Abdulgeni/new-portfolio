import { buildEmail, isBot, parseContact } from '../contact';
import { sendEmail } from '../email';
import { isSameOrigin, jsonResponse, readJsonBody } from '../http';
import { clientIp, hashId, type Env, type Limiter } from '../ratelimit';

export interface ContactDeps {
  /** Where messages are delivered. */
  toEmail: string;
  env: Env;
  limiter: Limiter;
  fetchImpl?: typeof fetch;
}

const SHORT_WINDOW = { limit: 3, seconds: 600 };
const DAY_WINDOW = { limit: 10, seconds: 86_400 };
const DEFAULT_FROM = 'Portfolio Inquiry <onboarding@resend.dev>';

function tooMany(retryAfterSeconds: number): Response {
  return jsonResponse(
    429,
    { ok: false, code: 'rate_limited', retryAfterSeconds },
    { 'Retry-After': String(retryAfterSeconds) },
  );
}

/** Handles a contact form submission. Every outcome is a small JSON answer, never an exception. */
export async function handleContact(request: Request, deps: ContactDeps): Promise<Response> {
  if (!isSameOrigin(request.headers)) return jsonResponse(403, { ok: false, code: 'forbidden' });

  const body = await readJsonBody(request, 8_000);
  if (!body.ok) return jsonResponse(body.status, { ok: false, code: body.status === 413 ? 'too_large' : 'invalid' });

  const parsed = parseContact(body.value);
  if (!parsed.ok) return jsonResponse(400, { ok: false, code: 'invalid', errors: parsed.errors });

  // Scripts get a normal-looking success, so they learn nothing. Nothing is sent.
  if (isBot(parsed.data)) return jsonResponse(200, { ok: true });

  const apiKey = deps.env.RESEND_API_KEY;
  if (!apiKey) return jsonResponse(503, { ok: false, code: 'not_configured' });

  const id = hashId(clientIp(request.headers));
  const short = await deps.limiter.consume(`contact:${id}:short`, SHORT_WINDOW.limit, SHORT_WINDOW.seconds);
  if (!short.allowed) return tooMany(short.retryAfterSeconds);
  const day = await deps.limiter.consume(`contact:${id}:day`, DAY_WINDOW.limit, DAY_WINDOW.seconds);
  if (!day.allowed) return tooMany(day.retryAfterSeconds);

  const { subject, text } = buildEmail(parsed.data);
  const sent = await sendEmail({
    apiKey,
    from: deps.env.CONTACT_FROM_EMAIL || DEFAULT_FROM,
    to: deps.toEmail,
    replyTo: parsed.data.email,
    subject,
    text,
    fetchImpl: deps.fetchImpl,
  });
  if (!sent.ok) {
    console.error(`Contact email failed (status ${sent.status})`);
    return jsonResponse(502, { ok: false, code: 'delivery_failed' });
  }
  return jsonResponse(200, { ok: true });
}
