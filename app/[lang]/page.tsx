import type { Metadata } from 'next';
import { HomeView } from '@/components/home/HomeView';
import { JsonLd } from '@/components/JsonLd';
import { translateData } from '@/i18n/glossary';
import { resolveLang, type LangParams } from '@/i18n/page';
import { pageMetadata, personJsonLd, websiteJsonLd } from '@/lib/seo';
import { getLiveGitHub, getLiveSiteData, getSiteData } from '@/lib/site-data';

/** Rebuilt in the background at most once an hour, which also refreshes the GitHub count. */
export const revalidate = 3600;

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await resolveLang(params);
  const site = getSiteData();
  return pageMetadata(site, { description: translateData(lang, site.seo.description).text, path: '/' }, lang);
}

export default async function HomePage({ params }: LangParams) {
  const lang = await resolveLang(params);
  const [{ site, stats }, live] = await Promise.all([getLiveSiteData(), getLiveGitHub()]);
  return (
    <>
      <JsonLd data={[websiteJsonLd(site), personJsonLd(site)]} />
      <HomeView site={site} stats={stats} lang={lang} live={live} />
    </>
  );
}
