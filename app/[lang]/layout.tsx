import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '../globals.css';
import { BackgroundFX } from '@/components/BackgroundFX';
import { CommandPalette } from '@/components/CommandPalette';
import { CursorFX } from '@/components/CursorFX';
import { EasterEggs } from '@/components/EasterEggs';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { ScrollProgress } from '@/components/ScrollProgress';
import { DEFAULT_LOCALE, LOCALES, LOCALE_INFO, dirOf, hasLocale } from '@/i18n/config';
import { translateData } from '@/i18n/glossary';
import { I18nProvider } from '@/i18n/I18nProvider';
import { clientMessages, getMessages } from '@/i18n/messages';
import { fontClassNames } from '@/lib/fonts';
import { siteTitle } from '@/lib/seo';
import { getSiteData } from '@/lib/site-data';
import { sortProjects } from '@/lib/work';
import { buildThemeCss, buildThemeInitScript } from '@/theme/css';
import { ThemeProvider } from '@/theme/ThemeProvider';

const site = getSiteData();
const paletteProjects = sortProjects(site.projects).map(({ id, name }) => ({ id, name }));
const themeCss = buildThemeCss();
const themeInitScript = buildThemeInitScript();

type LayoutProps = { children: ReactNode; params: Promise<{ lang: string }> };

/** One copy of the site per language, all built ahead of time. */
export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: Pick<LayoutProps, 'params'>): Promise<Metadata> {
  const { lang: raw } = await params;
  const lang = hasLocale(raw) ? raw : DEFAULT_LOCALE;
  const title = siteTitle(site, lang);
  const description = translateData(lang, site.seo.description).text;
  return {
    metadataBase: new URL(site.links.portfolio),
    title: { default: title, template: `%s | ${site.personalInfo.name}` },
    description,
    keywords: site.seo.keywords,
    authors: [{ name: site.personalInfo.name }],
    openGraph: {
      type: 'website',
      title,
      description,
      siteName: site.personalInfo.name,
      locale: LOCALE_INFO[lang].og,
    },
    twitter: { card: 'summary_large_image' },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#0A1020' },
    { media: '(prefers-color-scheme: light)', color: '#FBF8F1' },
  ],
  colorScheme: 'dark light',
};

export default async function RootLayout({ children, params }: LayoutProps) {
  const { lang: raw } = await params;
  const lang = hasLocale(raw) ? raw : DEFAULT_LOCALE;
  const messages = getMessages(lang);

  return (
    <html
      lang={lang}
      dir={dirOf(lang)}
      className={fontClassNames}
      data-palette="obsidian"
      data-mode="night"
      suppressHydrationWarning
    >
      <head>
        <style id="theme-css" dangerouslySetInnerHTML={{ __html: themeCss }} />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body id="top">
        <ThemeProvider>
          <I18nProvider lang={lang} messages={clientMessages(messages)}>
            <a href="#main" className="skip-link">
              {messages.common.skipToContent}
            </a>
            <ScrollProgress />
            <BackgroundFX />
            <CursorFX />
            <Navbar name={site.personalInfo.name} />
            <main id="main" tabIndex={-1}>
              {children}
            </main>
            <Footer lang={lang} />
            <EasterEggs />
            <CommandPalette
              projects={paletteProjects}
              email={site.contact.email}
              githubUrl={site.links.github}
              linkedinUrl={site.links.linkedin}
            />
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
