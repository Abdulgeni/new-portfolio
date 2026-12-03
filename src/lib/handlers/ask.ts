import { askGemini } from '../gemini';
import { hasLocale } from '../../i18n/config';
import { buildContext, buildSystemPrompt, maxTokensFor, sanitizeQuestion, selectSources } from '../ask';
import { isSameOrigin, jsonResponse, readJsonBody } from '../http';
import { clientIp, hashId, type Env, type Limiter } from '../ratelimit';
import type { SiteData } from '../sanitize';

export interface AskDeps {
  site: SiteData;
  env: Env;
  limiter: Limiter;
  fetchImpl?: typeof fetch;
  now?: () => number;
}

const SHORT_WINDOW = { limit: 8, seconds: 600 };
const DAY_WINDOW = { limit: 40, seconds: 86_400 };
const DEFAULT_DAILY_CAP = 300;

function tooMany(code: 'rate_limited' | 'daily_limit', retryAfterSeconds: number): Response {
  return jsonResponse(429, { ok: false, code, retryAfterSeconds }, { 'Retry-After': String(retryAfterSeconds) });
}

export function isAskConfigured(env: Env): boolean {
  return Boolean(env.GEMINI_API_KEY && env.GEMINI_MODEL);
}

/** Handles one question to the assistant. Every outcome is a small JSON answer. */
export async function handleAsk(request: Request, deps: AskDeps): Promise<Response> {
  if (!isSameOrigin(request.headers)) return jsonResponse(403, { ok: false, code: 'forbidden' });

  const body = await readJsonBody(request, 2_000);
  if (!body.ok) return jsonResponse(body.status, { ok: false, code: body.status === 413 ? 'too_large' : 'invalid' });

  const input = body.value && typeof body.value === 'object' ? (body.value as Record<string, unknown>) : {};
  const checked = sanitizeQuestion(input.question);
  if (!checked.ok) return jsonResponse(400, { ok: false, code: 'invalid', error: checked.error });

  // The page language. Anything unknown means English.
  const lang = hasLocale(input.lang) ? input.lang : 'en';

  if (!isAskConfigured(deps.env)) return jsonResponse(503, { ok: false, code: 'not_configured' });

  const id = hashId(clientIp(request.headers));
  const short = await deps.limiter.consume(`ask:${id}:short`, SHORT_WINDOW.limit, SHORT_WINDOW.seconds);
  if (!short.allowed) return tooMany('rate_limited', short.retryAfterSeconds);
  const day = await deps.limiter.consume(`ask:${id}:day`, DAY_WINDOW.limit, DAY_WINDOW.seconds);
  if (!day.allowed) return tooMany('rate_limited', day.retryAfterSeconds);

  // A site-wide daily ceiling, so the bill can never run away however many visitors arrive.
  const cap = Number(deps.env.ASK_DAILY_CAP) > 0 ? Number(deps.env.ASK_DAILY_CAP) : DEFAULT_DAILY_CAP;
  const all = await deps.limiter.consume('ask:all', cap, 86_400);
  if (!all.allowed) return tooMany('daily_limit', all.retryAfterSeconds);

  const context = buildContext(deps.site, checked.question, lang);
  const result = await askGemini({
    apiKey: deps.env.GEMINI_API_KEY as string,
    model: deps.env.GEMINI_MODEL as string,
    fallbackModel: deps.env.GEMINI_FALLBACK_MODEL || undefined,
    system: buildSystemPrompt(deps.site, context, lang),
    maxOutputTokens: maxTokensFor(lang, checked.question),
    question: `Visitor question: """${checked.question}"""`,
    fetchImpl: deps.fetchImpl,
  });

  if (!result.ok) {
    console.error(`Assistant request failed (${result.reason})`);
    return jsonResponse(502, { ok: false, code: 'ai_unavailable' });
  }
  return jsonResponse(200, {
    ok: true,
    answer: result.text,
    sources: selectSources(deps.site, checked.question, 4, lang),
  });
}
