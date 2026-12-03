import type { Metadata, MetadataRoute } from 'next';
import { DEFAULT_LOCALE, LOCALE_INFO, localePath, publicLocales, type Locale } from '@/i18n/config';
import { translateData } from '@/i18n/glossary';
import { CTA_LINK, PRIMARY_NAV, SECONDARY_NAV } from './nav';
import type { SiteData } from './sanitize';

/** A full address on this site, for example absoluteUrl(site, '/work') for the Work page. */
export function absoluteUrl(site: SiteData, path: string): string {
  return new URL(path, site.links.portfolio).toString();
}

interface PageSeo {
  /** Left out for the home page, which uses the site's own title. */
  title?: string;
  description: string;
  /** The page's own address, such as "/work". It becomes the canonical link. */
  path: string;
}

/** The site title for a language: the stored English title, or the name with the translated job title. */
export function siteTitle(site: SiteData, lang: Locale): string {
  if (lang === DEFAULT_LOCALE) return site.seo.title;
  return `${site.personalInfo.name} | ${translateData(lang, site.positioning.primaryTitle).text}`;
}

/** The links between the language versions of one page, or nothing while only English is public. */
export function languageAlternates(path: string, locales: readonly Locale[] = publicLocales()) {
  if (locales.length < 2) return undefined;
  return {
    ...Object.fromEntries(locales.map((code) => [code, localePath(code, path)])),
    'x-default': localePath(DEFAULT_LOCALE, path),
  };
}

/** Title, description, canonical link and share-card text for one page in one language. */
export function pageMetadata(site: SiteData, page: PageSeo, lang: Locale = DEFAULT_LOCALE): Metadata {
  const name = site.personalInfo.name;
  const shareTitle = page.title ? `${page.title} | ${name}` : siteTitle(site, lang);
  const canonical = localePath(lang, page.path);
  const languages = languageAlternates(page.path);
  return {
    ...(page.title ? { title: page.title } : {}),
    description: page.description,
    alternates: { canonical, ...(languages ? { languages } : {}) },
    openGraph: {
      type: 'website',
      title: shareTitle,
      description: page.description,
      url: canonical,
      siteName: name,
      locale: LOCALE_INFO[lang].og,
    },
    twitter: { card: 'summary_large_image', title: shareTitle, description: page.description },
    // A language that is not public yet stays out of search results.
    ...(publicLocales().includes(lang) ? {} : { robots: { index: false, follow: false } }),
  };
}

/** Every fixed page, taken from the navigation so the sitemap cannot drift from the menu. */
export function staticPaths(): string[] {
  return ['/', ...PRIMARY_NAV.map((i) => i.href), ...SECONDARY_NAV.map((i) => i.href), CTA_LINK.href];
}

const PRIORITY: Record<string, number> = { '/': 1, '/work': 0.9, '/contact': 0.8 };

export function sitemapEntries(
  site: SiteData,
  now: Date,
  locales: readonly Locale[] = publicLocales(),
): MetadataRoute.Sitemap {
  const entry = (
    path: string,
    changeFrequency: 'weekly' | 'monthly',
    priority: number,
  ): MetadataRoute.Sitemap =>
    locales.map((code) => {
      const languages = languageAlternates(path, locales);
      return {
        url: absoluteUrl(site, localePath(code, path)),
        lastModified: now,
        changeFrequency,
        priority,
        ...(languages
          ? {
              alternates: {
                languages: Object.fromEntries(
                  Object.entries(languages).map(([key, value]) => [key, absoluteUrl(site, value)]),
                ),
              },
            }
          : {}),
      };
    });

  const pages = staticPaths().flatMap((path) =>
    entry(path, path === '/' || path === '/work' ? 'weekly' : 'monthly', PRIORITY[path] ?? 0.6),
  );
  const projects = site.projects.flatMap((project) =>
    entry(`/work/${project.id}`, 'monthly', project.featured ? 0.8 : 0.5),
  );
  return [...pages, ...projects];
}

export function robotsConfig(site: SiteData): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/api/'] }],
    sitemap: absoluteUrl(site, '/sitemap.xml'),
  };
}

/** Structured data for the home page: who this site is about. Only facts that are already public here. */
export function personJsonLd(site: SiteData): Record<string, unknown> {
  const [locality, ...rest] = site.personalInfo.location.split(',').map((part) => part.trim());
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.personalInfo.name,
    url: site.links.portfolio,
    jobTitle: site.positioning.primaryTitle,
    description: site.summary.short,
    address: {
      '@type': 'PostalAddress',
      addressLocality: locality,
      ...(rest.length > 0 ? { addressCountry: rest.join(', ') } : {}),
    },
    knowsLanguage: site.languages.map((language) => language.name),
    sameAs: [site.links.github, site.links.linkedin],
  };
}

export function websiteJsonLd(site: SiteData): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: site.personalInfo.name,
    url: site.links.portfolio,
  };
}

/** The web app manifest: the name and colors used when the site is added to a phone's home screen. */
export function manifestConfig(site: SiteData): MetadataRoute.Manifest {
  return {
    name: site.seo.title,
    short_name: site.personalInfo.name.split(' ')[0],
    description: site.seo.description,
    start_url: '/',
    display: 'standalone',
    background_color: '#0A1020',
    theme_color: '#0A1020',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }],
  };
}
