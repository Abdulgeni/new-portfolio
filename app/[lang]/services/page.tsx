import type { Metadata } from 'next';
import { getMessages } from '@/i18n/messages';
import { resolveLang, type LangParams } from '@/i18n/page';
import { pageMetadata } from '@/lib/seo';
import { ServicesView } from '@/components/services/ServicesView';
import { getSiteData } from '@/lib/site-data';

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await resolveLang(params);
  const m = getMessages(lang);
  return pageMetadata(
    getSiteData(),
    {
      title: m.nav.services,
      description: m.meta.services,
      path: '/services',
    },
    lang,
  );
}

export default async function ServicesPage({ params }: LangParams) {
  const lang = await resolveLang(params);
  return (
    <ServicesView site={getSiteData()} lang={lang} />
  );
}
