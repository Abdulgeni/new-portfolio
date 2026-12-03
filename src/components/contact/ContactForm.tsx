'use client';

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useI18n } from '@/i18n/I18nProvider';
import { fill, isolate } from '@/i18n/messages/shared';
import {
  CONTACT_LIMITS,
  CONTACT_TOPICS,
  buildMailto,
  contactErrorKey,
  validateFields,
  type ContactTopic,
} from '@/lib/contact-rules';

type Status = 'idle' | 'sending' | 'sent' | 'fallback';

interface Values {
  name: string;
  email: string;
  topic: ContactTopic;
  message: string;
}

const FIELD_ORDER = ['name', 'email', 'topic', 'message'] as const;

function fieldClasses(invalid: boolean): string {
  return `mt-2 w-full rounded-2xl border bg-bg/60 px-5 py-3 text-sm text-fg placeholder:text-muted focus:outline-none ${
    invalid ? 'border-danger focus:border-danger' : 'border-line focus:border-accent'
  }`;
}

export function ContactForm({
  toEmail,
  endpoint = '/api/contact',
}: {
  toEmail: string;
  endpoint?: string;
}) {
  const { messages, dir } = useI18n();
  const c = messages.contact;
  const rtl = dir === 'rtl';
  const topicLabels: Record<ContactTopic, string> = {
    project: c.topicProject,
    role: c.topicRole,
    evaluation: c.topicEvaluation,
    other: c.topicOther,
  };
  /** Shows a validation message (the browser and the server write it in English) in the page's language. */
  const say = (message: string): string => {
    const key = contactErrorKey(message);
    return key ? fill(c[key], { min: CONTACT_LIMITS.messageMin }, rtl) : message;
  };
  const [values, setValues] = useState<Values>({ name: '', email: '', topic: 'project', message: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>('idle');
  const [notice, setNotice] = useState('');
  const formRef = useRef<HTMLFormElement>(null);
  const trapRef = useRef<HTMLInputElement>(null);
  const openedAt = useRef(0);

  // Start the clock when the form appears in the browser (not while the page is being built).
  useEffect(() => {
    openedAt.current = Date.now();
  }, []);

  const set = (field: keyof Values) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setValues((current) => ({ ...current, [field]: event.target.value }));
    if (errors[field]) {
      setErrors((prev) => Object.fromEntries(Object.entries(prev).filter(([k]) => k !== field)));
    }
  };

  const focusFirstError = (found: Record<string, string>) => {
    const first = FIELD_ORDER.find((field) => found[field]);
    if (first) (formRef.current?.elements.namedItem(first) as HTMLElement | null)?.focus();
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === 'sending') return;

    const found = validateFields(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      focusFirstError(found);
      return;
    }

    setStatus('sending');
    setNotice('');
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...values,
          website: trapRef.current?.value ?? '',
          // Capped at one day, the most the server accepts, so a form left open overnight still sends.
          elapsedMs: Math.min(Date.now() - openedAt.current, CONTACT_LIMITS.maxElapsedMs),
        }),
      });
      const body = (await response.json().catch(() => ({}))) as {
        code?: string;
        errors?: Record<string, string>;
        retryAfterSeconds?: number;
      };

      if (response.ok) {
        setStatus('sent');
        return;
      }
      if (response.status === 400 && body.errors) {
        setErrors(body.errors);
        setStatus('idle');
        focusFirstError(body.errors);
        return;
      }
      if (response.status === 429) {
        const minutes = Math.max(1, Math.ceil((body.retryAfterSeconds ?? 60) / 60));
        setNotice(fill(minutes === 1 ? c.rateLimitedOne : c.rateLimitedMany, { minutes }, rtl));
        setStatus('fallback');
        return;
      }
      setNotice(body.code === 'not_configured' ? c.notConfigured : c.failed);
      setStatus('fallback');
    } catch {
      setNotice(c.offline);
      setStatus('fallback');
    }
  };

  if (status === 'sent') {
    return (
      <div role="status" className="rounded-3xl border border-accent/40 bg-accent/10 p-8">
        <p className="font-display text-4xl font-medium">{c.sentTitle}</p>
        <p className="mt-3 leading-relaxed text-muted">
          {fill(c.sentBody, {
            name: rtl ? isolate(values.name.trim()) : values.name.trim(),
            email: rtl ? isolate(values.email.trim()) : values.email.trim(),
          })}
        </p>
      </div>
    );
  }

  const fallbackLink = buildMailto(toEmail, values);
  const remaining = CONTACT_LIMITS.messageMax - values.message.length;

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-6" aria-label={c.formAria}>
      {/* A field real visitors never see. Scripts fill it in, and that gives them away. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Leave this empty
          <input ref={trapRef} type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="font-mono text-[11px] uppercase tracking-[0.25em] text-accent">
            {c.name}
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            value={values.name}
            onChange={set('name')}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'contact-name-error' : undefined}
            className={fieldClasses(Boolean(errors.name))}
          />
          {errors.name ? (
            <p id="contact-name-error" className="mt-2 text-xs text-danger">
              {say(errors.name)}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="contact-email" className="font-mono text-[11px] uppercase tracking-[0.25em] text-accent">
            {c.email}
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            dir="ltr"
            value={values.email}
            onChange={set('email')}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'contact-email-error' : undefined}
            className={fieldClasses(Boolean(errors.email))}
          />
          {errors.email ? (
            <p id="contact-email-error" className="mt-2 text-xs text-danger">
              {say(errors.email)}
            </p>
          ) : null}
        </div>
      </div>

      <div>
        <label htmlFor="contact-topic" className="font-mono text-[11px] uppercase tracking-[0.25em] text-accent">
          {c.topic}
        </label>
        <select
          id="contact-topic"
          name="topic"
          value={values.topic}
          onChange={set('topic')}
          aria-invalid={Boolean(errors.topic)}
          className={fieldClasses(Boolean(errors.topic))}
        >
          {CONTACT_TOPICS.map((topic) => (
            <option key={topic} value={topic}>
              {topicLabels[topic]}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="contact-message" className="font-mono text-[11px] uppercase tracking-[0.25em] text-accent">
          {c.message}
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={7}
          maxLength={CONTACT_LIMITS.messageMax + 200}
          value={values.message}
          onChange={set('message')}
          placeholder={c.placeholder}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? 'contact-message-error' : 'contact-message-count'}
          className={fieldClasses(Boolean(errors.message))}
        />
        <div className="mt-2 flex items-start justify-between gap-4 text-xs">
          {errors.message ? (
            <p id="contact-message-error" className="text-danger">
              {say(errors.message)}
            </p>
          ) : (
            <span />
          )}
          <p id="contact-message-count" className={remaining < 0 ? 'text-danger' : 'text-muted'}>
            {fill(c.charsLeft, { count: remaining }, rtl)}
          </p>
        </div>
      </div>

      {status === 'fallback' ? (
        <div role="alert" className="rounded-2xl border border-accent/40 bg-accent/10 p-5 text-sm leading-relaxed">
          <p className="text-accent">{notice}</p>
          <p className="mt-2 text-muted">{fill(c.fallbackKept, { email: rtl ? isolate(toEmail) : toEmail })}</p>
          <a
            href={fallbackLink}
            className="mt-4 inline-flex rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-contrast"
          >
            {c.fallbackButton}
          </a>
        </div>
      ) : null}

      <button
        type="submit"
        disabled={status === 'sending'}
        className="inline-flex items-center justify-center rounded-full bg-accent px-8 py-3.5 text-sm font-semibold text-accent-contrast shadow-[0_10px_40px_-12px_var(--accent)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === 'sending' ? c.sending : c.send}
      </button>
    </form>
  );
}
