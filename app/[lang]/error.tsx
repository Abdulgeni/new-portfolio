'use client';

import { useEffect } from 'react';
import { useI18n } from '@/i18n/I18nProvider';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { messages } = useI18n();
  const t = messages.error;

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-6xl flex-col items-start justify-center px-5 py-24 sm:px-8">
      <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-accent">{t.eyebrow}</p>
      <h1 className="mt-4 font-display text-5xl font-medium tracking-tight sm:text-7xl">{t.title}</h1>
      <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">{t.body}</p>
      <button
        type="button"
        onClick={reset}
        className="mt-10 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-contrast transition hover:-translate-y-0.5"
      >
        {t.retry}
      </button>
    </div>
  );
}
