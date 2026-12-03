import { NextResponse, type NextRequest } from 'next/server';
import { routeFor } from '@/i18n/routing';

/** Points unprefixed (English) addresses at app/[lang] and keeps /en/... from duplicating them. */
export function proxy(request: NextRequest) {
  const route = routeFor(request.nextUrl.pathname);
  if (route.action === 'next') return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = route.pathname;
  return route.action === 'redirect' ? NextResponse.redirect(url, 308) : NextResponse.rewrite(url);
}

export const config = {
  // Skip the API, Next.js internals and any file with an extension (icons, sitemap, images).
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
