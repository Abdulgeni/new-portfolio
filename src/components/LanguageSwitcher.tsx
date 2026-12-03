'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { LOCALE_INFO, localePath, publicLocales, stripLocale } from '@/i18n/config';
import { useI18n } from '@/i18n/I18nProvider';
import { IconGlobe } from './icons';

/**
 * Lists the available languages as plain links to the same page in each language.
 * They are ordinary links, not client-side navigation, so the page reloads and the
 * document language and reading direction are set again from scratch.
 */
export function LanguageSwitcher({ variant }: { variant: 'menu' | 'inline' }) {
  const { lang, messages } = useI18n();
  const pathname = usePathname();
  const locales = publicLocales();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  if (locales.length < 2) return null;

  const rest = stripLocale(pathname);
  const links = locales.map((code) => {
    const current = code === lang;
    return (
      <a
        key={code}
        href={localePath(code, rest)}
        lang={code}
        hrefLang={code}
        aria-current={current ? 'true' : undefined}
        className={
          variant === 'inline'
            ? `rounded-full border px-4 py-2 text-sm transition ${
                current ? 'border-accent bg-accent/10 text-fg' : 'border-line text-muted hover:text-fg'
              }`
            : `block rounded-xl px-3 py-2 text-sm transition ${
                current ? 'bg-accent/10 text-fg' : 'text-muted hover:bg-surface-strong hover:text-fg'
              }`
        }
      >
        {LOCALE_INFO[code].native}
      </a>
    );
  });

  if (variant === 'inline') {
    return (
      <div role="group" aria-label={messages.language.label} className="flex flex-wrap gap-2">
        {links}
      </div>
    );
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="language-menu"
        aria-label={`${messages.language.label}: ${LOCALE_INFO[lang].native}`}
        className="inline-flex h-10 items-center gap-1.5 rounded-full border border-line px-3 text-xs font-semibold uppercase tracking-wider text-fg transition hover:border-accent/60"
      >
        <IconGlobe className="h-4 w-4" />
        {lang}
      </button>
      {open ? (
        <div
          id="language-menu"
          role="group"
          aria-label={messages.language.menu}
          className="absolute end-0 top-full z-50 mt-3 w-48 space-y-0.5 rounded-2xl border border-line bg-surface p-2 shadow-2xl"
        >
          {links}
        </div>
      ) : null}
    </div>
  );
}
