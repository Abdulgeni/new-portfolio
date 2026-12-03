'use client';

import { useRouter, usePathname } from 'next/navigation';
import { useCallback, useEffect, useId, useMemo, useRef, useState, type ChangeEvent, type KeyboardEvent } from 'react';
import { LOCALE_INFO, localePath, publicLocales, stripLocale } from '@/i18n/config';
import { useI18n } from '@/i18n/I18nProvider';
import {
  PALETTE_EVENT,
  buildCommands,
  filterCommands,
  type Command,
  type CommandGroup,
} from '@/lib/commands';
import { CTA_LINK, PRIMARY_NAV, SECONDARY_NAV } from '@/lib/nav';
import { nextPalette } from '@/theme/engine';
import { useTheme } from '@/theme/ThemeProvider';
import { CELEBRATE_EVENT } from './EasterEggs';
import { IconSearch } from './icons';

function isTyping(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && target.matches('input, textarea, select, [contenteditable="true"]');
}

export interface PaletteProject {
  id: string;
  name: string;
}

/**
 * The quick menu. Ctrl+K (or ⌘K, or "/") opens a search box that jumps to any page or project
 * and runs a few commands: switch day and night, try the next palette, write an email, throw confetti.
 */
export function CommandPalette({
  projects,
  email,
  githubUrl,
  linkedinUrl,
}: {
  projects: readonly PaletteProject[];
  email: string;
  githubUrl: string;
  linkedinUrl: string;
}) {
  const { lang, messages } = useI18n();
  const fx = messages.fx;
  const router = useRouter();
  const pathname = usePathname();
  const { resolvedMode, setMode, choosePalette, activePalette, palettes } = useTheme();
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  const commands = useMemo(
    () =>
      buildCommands({
        labels: fx,
        pages: [...PRIMARY_NAV, ...SECONDARY_NAV, CTA_LINK].map((item) => ({
          href: item.href,
          label: messages.nav[item.key],
          english: item.label,
        })),
        projects,
        email,
        githubUrl,
        linkedinUrl,
        mode: resolvedMode,
        languages: publicLocales().map((code) => ({ code, native: LOCALE_INFO[code].native })),
        current: lang,
      }),
    [fx, messages.nav, projects, email, githubUrl, linkedinUrl, resolvedMode, lang],
  );
  const results = useMemo(() => filterCommands(commands, query), [commands, query]);
  const current = Math.min(active, Math.max(0, results.length - 1));

  const show = useCallback(() => {
    returnTo.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setQuery('');
    setActive(0);
    setOpen(true);
  }, []);
  const hide = useCallback(() => {
    setOpen(false);
    returnTo.current?.focus?.();
  }, []);

  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      const combo = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k';
      if (combo) {
        event.preventDefault();
        if (open) hide();
        else show();
        return;
      }
      if (event.key === '/' && !open && !event.ctrlKey && !event.metaKey && !event.altKey && !isTyping(event.target)) {
        event.preventDefault();
        show();
      }
    };
    const onOpen = () => show();
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener(PALETTE_EVENT, onOpen);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener(PALETTE_EVENT, onOpen);
    };
  }, [open, show, hide]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    inputRef.current?.focus();
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    document.getElementById(`${listId}-${current}`)?.scrollIntoView({ block: 'nearest' });
  }, [open, current, listId]);

  const run = (command: Command) => {
    hide();
    const action = command.action;
    switch (action.kind) {
      case 'go':
        router.push(localePath(lang, action.href));
        break;
      case 'external':
        if (action.url.startsWith('mailto:')) window.location.href = action.url;
        else window.open(action.url, '_blank', 'noopener,noreferrer');
        break;
      case 'mode':
        setMode(resolvedMode === 'day' ? 'night' : 'day');
        break;
      case 'palette':
        choosePalette(nextPalette(activePalette, palettes.map((palette) => palette.id)));
        break;
      case 'top': {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
        break;
      }
      case 'confetti':
        // Wait a moment so the menu has left the screen before the confetti flies.
        window.setTimeout(() => window.dispatchEvent(new Event(CELEBRATE_EVENT)), 120);
        break;
      case 'language':
        window.location.assign(localePath(action.lang, stripLocale(pathname)));
        break;
    }
  };

  const onInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive(results.length === 0 ? 0 : (current + 1) % results.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive(results.length === 0 ? 0 : (current - 1 + results.length) % results.length);
    } else if (event.key === 'Home') {
      event.preventDefault();
      setActive(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      setActive(Math.max(0, results.length - 1));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const command = results[current];
      if (command) run(command);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      hide();
    } else if (event.key === 'Tab') {
      // The search box is the only thing to reach, so focus stays in it.
      event.preventDefault();
    }
  };

  if (!open) return null;

  const groupLabel: Record<CommandGroup, string> = {
    pages: fx.pages,
    projects: fx.projects,
    actions: fx.actions,
    languages: fx.languages,
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-start justify-center px-4 pt-[12vh] sm:pt-[16vh]">
      <button
        type="button"
        tabIndex={-1}
        aria-label={fx.title}
        onClick={hide}
        className="pal-backdrop absolute inset-0 cursor-default bg-bg/70 backdrop-blur-md"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={fx.title}
        className="pal-panel relative w-full max-w-xl overflow-hidden rounded-3xl border border-line bg-surface-strong/95 shadow-[0_30px_120px_-30px_var(--accent)] backdrop-blur-xl"
      >
        <div className="flex items-center gap-3 border-b border-line px-5 py-4">
          <IconSearch className="h-5 w-5 shrink-0 text-accent" />
          <input
            ref={inputRef}
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={results.length > 0 ? `${listId}-${current}` : undefined}
            aria-label={fx.placeholder}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            value={query}
            placeholder={fx.placeholder}
            onChange={(event: ChangeEvent<HTMLInputElement>) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onInputKeyDown}
            className="min-w-0 flex-1 bg-transparent text-base text-fg outline-none placeholder:text-muted"
          />
          <kbd className="hidden rounded-md border border-line px-1.5 py-0.5 font-mono text-[10px] text-muted sm:block">
            Esc
          </kbd>
        </div>

        <ul id={listId} role="listbox" aria-label={fx.title} className="max-h-[50vh] overflow-y-auto overscroll-contain p-2">
          {results.length === 0 ? (
            <li role="presentation" className="px-4 py-10 text-center text-sm text-muted">
              {fx.empty.replace('{query}', query.trim())}
            </li>
          ) : (
            results.map((command, index) => {
              const first = index === 0 || results[index - 1].group !== command.group;
              return (
                <li key={command.id} role="presentation">
                  {first ? (
                    <p className="px-3 pb-1 pt-3 font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
                      {groupLabel[command.group]}
                    </p>
                  ) : null}
                  <div
                    id={`${listId}-${index}`}
                    role="option"
                    aria-selected={index === current}
                    onPointerMove={() => setActive(index)}
                    onClick={() => run(command)}
                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                      index === current ? 'bg-accent/15 text-fg' : 'text-muted'
                    }`}
                  >
                    <span className="truncate" lang={command.group === 'projects' ? 'en' : undefined}>
                      {command.label}
                    </span>
                    {index === current ? (
                      <span aria-hidden="true" className="font-mono text-[10px] text-accent">
                        ↵
                      </span>
                    ) : null}
                  </div>
                </li>
              );
            })
          )}
        </ul>

        <p className="border-t border-line px-5 py-3 text-xs text-muted">{fx.hint}</p>
      </div>
    </div>
  );
}
