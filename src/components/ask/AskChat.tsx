'use client';

import Link from 'next/link';
import { useRef, useState, type ChangeEvent, type KeyboardEvent } from 'react';
import { sourceLabel } from '@/i18n/ask-labels';
import { useI18n } from '@/i18n/I18nProvider';
import { fill } from '@/i18n/messages/shared';
import { ASK_LIMITS, askErrorKey, sanitizeQuestion } from '@/lib/ask-rules';

interface Source {
  label: string;
  href: string;
}

interface Exchange {
  question: string;
  answer: string;
  sources: Source[];
}

type Status = 'idle' | 'loading' | 'off';

export function AskChat({
  enabled,
  starters,
  email,
  endpoint = '/api/ask',
}: {
  enabled: boolean;
  starters: string[];
  email: string;
  endpoint?: string;
}) {
  const { lang, dir, messages, path } = useI18n();
  const a = messages.ask;
  const rtl = dir === 'rtl';
  const [question, setQuestion] = useState('');
  const [status, setStatus] = useState<Status>(enabled ? 'idle' : 'off');
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLTextAreaElement>(null);

  /** Shows a validation message (the browser and the server write it in English) in the page's language. */
  const say = (message: string): string => {
    const key = askErrorKey(message);
    return key ? fill(a[key], { max: ASK_LIMITS.maxLength }, rtl) : message;
  };

  const ask = async (raw: string) => {
    if (status !== 'idle') return;
    const checked = sanitizeQuestion(raw);
    if (!checked.ok) {
      setError(say(checked.error));
      inputRef.current?.focus();
      return;
    }

    setStatus('loading');
    setError('');
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: checked.question, lang }),
      });
      const body = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        answer?: string;
        sources?: Source[];
        code?: string;
        error?: string;
        retryAfterSeconds?: number;
      };

      if (response.ok && body.ok && body.answer) {
        setExchanges((current) => [
          ...current,
          { question: checked.question, answer: body.answer as string, sources: body.sources ?? [] },
        ]);
        setQuestion('');
        setStatus('idle');
        return;
      }
      if (body.code === 'not_configured') {
        setStatus('off');
        return;
      }
      if (body.code === 'daily_limit') {
        setError(a.errDaily);
      } else if (response.status === 429) {
        const seconds = body.retryAfterSeconds ?? 60;
        setError(fill(seconds === 1 ? a.errRateOne : a.errRateMany, { seconds }, rtl));
      } else if (response.status === 400 && body.error) {
        setError(say(body.error));
      } else {
        setError(a.errFailed);
      }
    } catch {
      setError(a.errOffline);
    }
    setStatus('idle');
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void ask(question);
    }
  };

  if (status === 'off') {
    const [before, after = ''] = a.offBody.split('{email}');
    return (
      <div role="note" className="rounded-3xl border border-dashed border-accent/50 bg-accent/10 p-8">
        <p className="font-display text-3xl font-medium">{a.offTitle}</p>
        <p className="mt-3 leading-relaxed text-muted">
          {before}
          <a
            href={`mailto:${email}`}
            lang="en"
            dir="ltr"
            className="text-accent underline underline-offset-4"
          >
            {email}
          </a>
          {after}
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2" aria-label={a.suggested}>
        {starters.map((starter) => (
          <button
            key={starter}
            type="button"
            onClick={() => void ask(starter)}
            disabled={status === 'loading'}
            className="rounded-full border border-line px-4 py-2 text-start text-xs text-muted transition hover:border-accent/60 hover:text-fg disabled:opacity-50"
          >
            {starter}
          </button>
        ))}
      </div>

      <div className="mt-6 space-y-6" aria-live="polite">
        {exchanges.map((exchange, index) => (
          <div key={index} className="space-y-3">
            <p
              dir="auto"
              className="ms-auto max-w-[85%] rounded-3xl rounded-ee-md bg-accent px-5 py-3 text-sm text-accent-contrast"
            >
              {exchange.question}
            </p>
            <div className="max-w-[92%] rounded-3xl rounded-es-md border border-line bg-surface/70 px-6 py-5 backdrop-blur">
              {exchange.answer.split(/\n{2,}/).map((paragraph, i) => (
                <p key={i} dir="auto" className="leading-relaxed [&:not(:first-child)]:mt-3">
                  {paragraph}
                </p>
              ))}
              {exchange.sources.length > 0 ? (
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">{a.readMore}</span>
                  {exchange.sources.map((source) => (
                    <Link
                      key={source.href}
                      href={path(source.href)}
                      className="rounded-full border border-line px-3 py-1 text-xs text-muted transition hover:border-accent/60 hover:text-fg"
                    >
                      {sourceLabel(source, messages.nav)}
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        ))}
        {status === 'loading' ? (
          <p className="max-w-[92%] rounded-3xl rounded-es-md border border-line px-6 py-4 text-sm text-muted">
            {a.thinking}
          </p>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="mt-4 rounded-2xl border border-danger/60 px-4 py-3 text-sm text-danger">
          {error}
        </p>
      ) : null}

      <div className="mt-6 rounded-3xl border border-line bg-surface/60 p-4 backdrop-blur">
        <label htmlFor="ask-input" className="sr-only">
          {a.yourQuestion}
        </label>
        <textarea
          id="ask-input"
          ref={inputRef}
          rows={2}
          dir="auto"
          maxLength={ASK_LIMITS.maxLength}
          value={question}
          onChange={(event: ChangeEvent<HTMLTextAreaElement>) => setQuestion(event.target.value)}
          onKeyDown={onKeyDown}
          placeholder={a.placeholder}
          className="w-full resize-none bg-transparent px-2 py-1 text-sm text-fg placeholder:text-muted focus:outline-none"
        />
        <div className="mt-2 flex items-center justify-between gap-4">
          <span className="text-xs text-muted">
            {fill(a.charsLeft, { count: ASK_LIMITS.maxLength - question.length }, rtl)}
          </span>
          <button
            type="button"
            onClick={() => void ask(question)}
            disabled={status === 'loading'}
            className="rounded-full bg-accent px-5 py-2 text-sm font-semibold text-accent-contrast transition hover:-translate-y-0.5 disabled:opacity-50"
          >
            {a.send}
          </button>
        </div>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-muted">{a.disclaimer}</p>
    </div>
  );
}
