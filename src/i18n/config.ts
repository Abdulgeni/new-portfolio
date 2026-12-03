/** Languages the site can be shown in. English is the default and has no prefix in its web addresses. */
export const LOCALES = ['en', 'ar', 'tr', 'am', 'om'] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'en';

/** Languages written right to left. */
const RTL_LOCALES: readonly Locale[] = ['ar'];

export interface LocaleInfo {
  /** The language's name in its own script, shown in the language switcher. */
  native: string;
  english: string;
  /** Value for the Open Graph locale tag. */
  og: string;
}

export const LOCALE_INFO: Record<Locale, LocaleInfo> = {
  en: { native: 'English', english: 'English', og: 'en_US' },
  ar: { native: 'العربية', english: 'Arabic', og: 'ar_AR' },
  tr: { native: 'Türkçe', english: 'Turkish', og: 'tr_TR' },
  am: { native: 'አማርኛ', english: 'Amharic', og: 'am_ET' },
  om: { native: 'Afaan Oromoo', english: 'Afaan Oromo', og: 'om_ET' },
};

export function hasLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value);
}

export function dirOf(locale: Locale): 'ltr' | 'rtl' {
  return RTL_LOCALES.includes(locale) ? 'rtl' : 'ltr';
}

/**
 * The languages shown to visitors and listed for search engines.
 * Until every page is translated, production shows English only. Set NEXT_PUBLIC_LOCALES=all
 * (for example in .env.local or a Vercel preview) to switch all languages on.
 */
export function publicLocales(flag: string | undefined = process.env.NEXT_PUBLIC_LOCALES): readonly Locale[] {
  return flag === 'all' ? LOCALES : [DEFAULT_LOCALE];
}

function splitSuffix(href: string): [string, string] {
  const cut = href.search(/[?#]/);
  return cut === -1 ? [href, ''] : [href.slice(0, cut), href.slice(cut)];
}

/** True for addresses that must not get a language prefix: other sites, mail links and same-page anchors. */
function isForeign(href: string): boolean {
  return !href.startsWith('/') || href.startsWith('//');
}

/** '/work' becomes '/work' for English and '/ar/work' for Arabic. Foreign links pass through untouched. */
export function localePath(locale: Locale, href: string): string {
  if (isForeign(href)) return href;
  if (locale === DEFAULT_LOCALE) return href;
  const [path, suffix] = splitSuffix(href);
  return `/${locale}${path === '/' ? '' : path}${suffix}`;
}

/** The language named by the first segment of a path, or null when there is none. */
export function localeFromPath(pathname: string): Locale | null {
  const first = pathname.split('/')[1];
  return hasLocale(first) ? first : null;
}

/** '/ar/work' becomes '/work'. A path with no language prefix is returned unchanged. */
export function stripLocale(pathname: string): string {
  if (!localeFromPath(pathname)) return pathname || '/';
  const rest = pathname.slice(pathname.indexOf('/', 1) === -1 ? pathname.length : pathname.indexOf('/', 1));
  return rest === '' ? '/' : rest;
}
