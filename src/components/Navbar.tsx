'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { stripLocale } from '@/i18n/config';
import { useI18n } from '@/i18n/I18nProvider';
import { fill } from '@/i18n/messages/shared';
import { PALETTE_EVENT } from '@/lib/commands';
import { CTA_LINK, PRIMARY_NAV, SECONDARY_NAV } from '@/lib/nav';
import { IconClose, IconMenu, IconSearch, IconSparkle } from './icons';
import { LanguageSwitcher } from './LanguageSwitcher';
import { PaletteControl } from './PaletteControl';

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar({ name }: { name: string }) {
  const { lang, messages, path } = useI18n();
  // Words in the other languages run longer, so the full menu appears on a wider screen than in English,
  // and the Ask AI link there is an icon instead of a labelled pill.
  const wide = lang !== 'en';
  const t = messages.common;
  const rawPathname = usePathname();
  // The address may carry a language prefix such as /ar. The page checks below ignore it.
  const pathname = stripLocale(rawPathname);
  // The menu remembers which page it was opened on, so moving to another page closes it.
  const [openFor, setOpenFor] = useState<string | null>(null);
  const open = openFor === pathname;
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // While the mobile menu is open: stop the page behind it from scrolling, and close on Escape.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenFor(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <>
      <header
        data-chrome=""
        className={`sticky top-0 z-50 border-b transition-colors duration-300 ${
          scrolled || open ? 'border-line bg-bg/80 backdrop-blur-xl' : 'border-transparent'
        }`}
      >
        <nav
          aria-label={t.primaryNav}
          className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-5 sm:h-20 sm:px-8"
        >
          <Link
            href={path('/')}
            aria-label={fill(t.homeAria, { name })}
            className="font-display text-xl font-semibold tracking-wide sm:shrink-0 sm:whitespace-nowrap sm:text-2xl"
          >
            {name}
          </Link>

          <ul className={`hidden items-center gap-1 ${wide ? 'xl:flex' : 'lg:flex'}`}>
            {PRIMARY_NAV.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={path(item.href)}
                    aria-current={active ? 'page' : undefined}
                    className={`relative whitespace-nowrap rounded-full py-2 text-sm font-medium transition ${
                      wide ? 'px-3' : 'px-4'
                    } ${
                      active ? 'text-fg' : 'text-muted hover:text-fg'
                    }`}
                  >
                    {messages.nav[item.key]}
                    {active ? (
                      <span
                        aria-hidden="true"
                        className={`absolute -bottom-0.5 h-px bg-accent ${wide ? 'inset-x-3' : 'inset-x-4'}`}
                      />
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href={path('/ask')}
              aria-label={t.askAi}
              title={t.askAi}
              className={`hidden items-center whitespace-nowrap rounded-full border border-line text-sm font-medium text-muted transition hover:border-accent/60 hover:text-fg xl:inline-flex ${
                wide ? 'h-10 w-10 justify-center' : 'gap-2 px-4 py-2'
              }`}
            >
              <IconSparkle className="h-4 w-4 text-accent" />
              {wide ? null : t.askAi}
            </Link>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event(PALETTE_EVENT))}
              aria-label={messages.fx.openMenu}
              title={messages.fx.openMenu}
              className="hidden h-10 w-10 items-center justify-center rounded-full border border-line text-muted transition hover:border-accent/60 hover:text-fg sm:inline-flex"
            >
              <IconSearch className="h-4 w-4 text-accent" />
            </button>
            <PaletteControl />
            <div className="hidden sm:block">
              <LanguageSwitcher variant="menu" />
            </div>
            <Link
              href={path(CTA_LINK.href)}
              className={`hidden whitespace-nowrap rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-contrast transition hover:-translate-y-0.5 ${
                wide ? 'md:inline-flex' : 'sm:inline-flex'
              }`}
            >
              {t.hireMe}
            </Link>
            <button
              type="button"
              onClick={() => setOpenFor(open ? null : pathname)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? t.closeMenu : t.openMenu}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full border border-line ${
                wide ? 'xl:hidden' : 'lg:hidden'
              }`}
            >
              {open ? <IconClose /> : <IconMenu />}
            </button>
          </div>
        </nav>
      </header>

      {open ? (
        <div
          id="mobile-menu"
          data-chrome=""
          className={`fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto bg-bg/95 px-5 pb-12 pt-6 backdrop-blur-xl sm:top-20 ${
            wide ? 'xl:hidden' : 'lg:hidden'
          }`}
        >
          <ul className="space-y-1">
            {[...PRIMARY_NAV, ...SECONDARY_NAV].map((item) => (
              <li key={item.href}>
                <Link
                  href={path(item.href)}
                  aria-current={isActive(pathname, item.href) ? 'page' : undefined}
                  className={`block rounded-2xl px-4 py-3.5 font-display text-3xl font-medium transition ${
                    isActive(pathname, item.href) ? 'bg-surface text-accent' : 'text-fg hover:bg-surface'
                  }`}
                >
                  {messages.nav[item.key]}
                </Link>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => {
              setOpenFor(null);
              window.dispatchEvent(new Event(PALETTE_EVENT));
            }}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full border border-line px-6 py-4 text-sm font-medium text-fg"
          >
            <IconSearch className="h-4 w-4 text-accent" />
            {messages.fx.title}
          </button>
          <Link
            href={path(CTA_LINK.href)}
            className="mt-4 flex w-full items-center justify-center rounded-full bg-accent px-6 py-4 text-sm font-semibold text-accent-contrast"
          >
            {t.hireMe}
          </Link>
          <div className="mt-6">
            <LanguageSwitcher variant="inline" />
          </div>
        </div>
      ) : null}
    </>
  );
}
