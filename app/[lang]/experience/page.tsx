import type { Metadata } from 'next';
import { getMessages } from '@/i18n/messages';
import { resolveLang, type LangParams } from '@/i18n/page';
import { pageMetadata } from '@/lib/seo';
import { ExperienceView } from '@/components/experience/ExperienceView';
import { getSiteData } from '@/lib/site-data';

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await resolveLang(params);
  const m = getMessages(lang);
  return pageMetadata(
    getSiteData(),
    {
      title: m.nav.experience,
      description: m.meta.experience,
      path: '/experience',
    },
    lang,
  );
}

export default async function ExperiencePage({ params }: LangParams) {
  const lang = await resolveLang(params);
  return (
    <ExperienceView site={getSiteData()} lang={lang} />
  );
}
