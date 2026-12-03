import { z } from 'zod';
import {
  CONTACT_LIMITS,
  CONTACT_MESSAGES,
  CONTACT_TOPICS,
  EMAIL_PATTERN,
  TOPIC_LABELS,
  sanitizeHeaderText,
} from './contact-rules';

export { CONTACT_LIMITS, CONTACT_TOPICS, TOPIC_LABELS, buildMailto, sanitizeHeaderText } from './contact-rules';
export type { ContactTopic } from './contact-rules';

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(1, CONTACT_MESSAGES.nameRequired)
    .max(CONTACT_LIMITS.nameMax, CONTACT_MESSAGES.nameTooLong),
  email: z
    .string()
    .trim()
    .max(CONTACT_LIMITS.emailMax, CONTACT_MESSAGES.emailTooLong)
    .regex(EMAIL_PATTERN, CONTACT_MESSAGES.emailInvalid),
  topic: z.enum(CONTACT_TOPICS, { message: CONTACT_MESSAGES.topicInvalid }),
  message: z
    .string()
    .trim()
    .min(CONTACT_LIMITS.messageMin, CONTACT_MESSAGES.messageTooShort)
    .max(CONTACT_LIMITS.messageMax, CONTACT_MESSAGES.messageTooLong),
  website: z.string().max(200).default(''),
  elapsedMs: z.number().min(0).max(CONTACT_LIMITS.maxElapsedMs),
});

export type ContactInput = z.infer<typeof schema>;

export type ParseResult =
  | { ok: true; data: ContactInput }
  | { ok: false; errors: Record<string, string> };

/** Removes control characters that have no place in a message, but keeps line breaks and tabs. */
function clean(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  return value.replace(/\r/g, '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
}

export function parseContact(input: unknown): ParseResult {
  const source = input && typeof input === 'object' ? (input as Record<string, unknown>) : {};
  const result = schema.safeParse({
    name: clean(source.name),
    email: clean(source.email),
    topic: source.topic,
    message: clean(source.message),
    website: clean(source.website ?? ''),
    elapsedMs: source.elapsedMs,
  });

  if (result.success) return { ok: true, data: result.data };

  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const field = String(issue.path[0] ?? 'form');
    if (!(field in errors)) errors[field] = issue.message;
  }
  return { ok: false, errors };
}

/** A filled hidden field, or a form sent faster than a person can write, means a script. */
export function isBot(data: ContactInput): boolean {
  return data.website !== '' || data.elapsedMs < CONTACT_LIMITS.minElapsedMs;
}

export function buildEmail(data: ContactInput): { subject: string; text: string } {
  const label = TOPIC_LABELS[data.topic];
  return {
    subject: sanitizeHeaderText(`[Portfolio] ${label} from ${data.name}`).slice(0, 150),
    text: `New message from your portfolio\n\nName: ${data.name}\nEmail: ${data.email}\nTopic: ${label}\n\n${data.message}\n`,
  };
}
