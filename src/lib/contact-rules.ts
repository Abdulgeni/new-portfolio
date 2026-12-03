/** Contact rules with no dependencies, so the browser form and the server use exactly the same ones. */
export const CONTACT_TOPICS = ['project', 'role', 'evaluation', 'other'] as const;
export type ContactTopic = (typeof CONTACT_TOPICS)[number];

export const TOPIC_LABELS: Record<ContactTopic, string> = {
  project: 'A freelance or contract project',
  role: 'A full-time remote role',
  evaluation: 'AI output or code evaluation work',
  other: 'Something else',
};

export const CONTACT_LIMITS = {
  nameMax: 80,
  emailMax: 254,
  messageMin: 20,
  messageMax: 4000,
  /** Faster than this is a script, not a person writing a message. */
  minElapsedMs: 2500,
  /** The longest fill time the server accepts (one day). */
  maxElapsedMs: 86_400_000,
} as const;

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const CONTACT_MESSAGES = {
  nameRequired: 'Please tell me your name.',
  nameTooLong: 'That name is too long.',
  emailTooLong: 'That email address is too long.',
  emailInvalid: 'Please enter a valid email address.',
  messageTooShort: `Please write at least ${CONTACT_LIMITS.messageMin} characters so I can help.`,
  messageTooLong: 'That message is too long.',
  topicInvalid: 'Please choose what this is about.',
} as const;

/** The catalog key (contact.*) that holds each validation message in the visitor's language. */
export type ContactErrorKey =
  | 'errNameRequired'
  | 'errNameTooLong'
  | 'errEmailTooLong'
  | 'errEmailInvalid'
  | 'errMessageTooShort'
  | 'errMessageTooLong'
  | 'errTopicInvalid';

const ERROR_KEYS: Record<string, ContactErrorKey> = {
  [CONTACT_MESSAGES.nameRequired]: 'errNameRequired',
  [CONTACT_MESSAGES.nameTooLong]: 'errNameTooLong',
  [CONTACT_MESSAGES.emailTooLong]: 'errEmailTooLong',
  [CONTACT_MESSAGES.emailInvalid]: 'errEmailInvalid',
  [CONTACT_MESSAGES.messageTooShort]: 'errMessageTooShort',
  [CONTACT_MESSAGES.messageTooLong]: 'errMessageTooLong',
  [CONTACT_MESSAGES.topicInvalid]: 'errTopicInvalid',
};

/**
 * The server and the browser both speak English. This finds the catalog key for one of their
 * messages, so the form can show it in the page's language. Unknown messages return undefined.
 */
export function contactErrorKey(message: string): ContactErrorKey | undefined {
  return ERROR_KEYS[message];
}

/** Checks the visible fields. Returns one message per bad field, or an empty object. */
export function validateFields(values: {
  name: string;
  email: string;
  topic: string;
  message: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const message = values.message.trim();

  if (name.length === 0) errors.name = CONTACT_MESSAGES.nameRequired;
  else if (name.length > CONTACT_LIMITS.nameMax) errors.name = CONTACT_MESSAGES.nameTooLong;

  if (email.length > CONTACT_LIMITS.emailMax) errors.email = CONTACT_MESSAGES.emailTooLong;
  else if (!EMAIL_PATTERN.test(email)) errors.email = CONTACT_MESSAGES.emailInvalid;

  if (!(CONTACT_TOPICS as readonly string[]).includes(values.topic)) errors.topic = CONTACT_MESSAGES.topicInvalid;

  if (message.length < CONTACT_LIMITS.messageMin) errors.message = CONTACT_MESSAGES.messageTooShort;
  else if (message.length > CONTACT_LIMITS.messageMax) errors.message = CONTACT_MESSAGES.messageTooLong;

  return errors;
}

/** Line breaks in a header would let someone add extra headers, so they are removed. */
export function sanitizeHeaderText(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

/** A prefilled email link, used when the form cannot send. */
export function buildMailto(
  to: string,
  fields: { name?: string; topic?: ContactTopic; message?: string },
): string {
  const label = fields.topic ? TOPIC_LABELS[fields.topic] : 'A message from your portfolio';
  const subject = sanitizeHeaderText(`${label}${fields.name ? ` from ${fields.name}` : ''}`).slice(0, 150);
  const body = (fields.message ?? '').slice(0, 1800);
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
