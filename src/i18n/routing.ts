import { DEFAULT_LOCALE, localeFromPath, stripLocale } from './config';

export type Route =
  | { action: 'next' }
  | { action: 'redirect'; pathname: string }
  | { action: 'rewrite'; pathname: string };

/**
 * What the proxy does with an address.
 * English has no prefix (/work); the other languages do (/ar/work). Every page lives under
 * app/[lang], so an unprefixed address is rewritten to the English copy, and /en/... is
 * redirected to the unprefixed address so each page has one address.
 */
export function routeFor(pathname: string): Route {
  const prefix = localeFromPath(pathname);

  if (prefix === DEFAULT_LOCALE) {
    // Share images are linked by their full path, so those addresses are left as they are.
    if (/\/(opengraph|twitter)-image$/.test(pathname)) return { action: 'next' };
    return { action: 'redirect', pathname: stripLocale(pathname) };
  }

  if (prefix) return { action: 'next' };

  return { action: 'rewrite', pathname: `/${DEFAULT_LOCALE}${pathname === '/' ? '' : pathname}` };
}
