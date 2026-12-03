import type { Metadata } from 'next';
import { getMessages } from '@/i18n/messages';
import { resolveLang, type LangParams } from '@/i18n/page';
import { pageMetadata } from '@/lib/seo';
import { AboutView } from '@/components/about/AboutView';
import { resolvePrinciples } from '@/content/pages';
import { PORTRAIT_PATH, hasPortrait } from '@/lib/files';
import { getSiteData } from '@/lib/site-data';

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await resolveLang(params);
  const m = getMessages(lang);
  return pageMetadata(
    getSiteData(),
    {
      title: m.nav.about,
      description: m.meta.about,
      path: '/about',
    },
    lang,
  );
}

export default async function AboutPage({ params }: LangParams) {
  const lang = await resolveLang(params);
  const site = getSiteData();
  return (
    <AboutView
      site={site}
      principles={resolvePrinciples(site)}
      portraitSrc={hasPortrait() ? PORTRAIT_PATH : null}
      lang={lang}
    />
  );
}
