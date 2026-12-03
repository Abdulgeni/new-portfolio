import type { Metadata } from 'next';
import { getMessages } from '@/i18n/messages';
import { resolveLang, type LangParams } from '@/i18n/page';
import { pageMetadata } from '@/lib/seo';
import { ContactView } from '@/components/contact/ContactView';
import { getSiteData } from '@/lib/site-data';

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await resolveLang(params);
  const m = getMessages(lang);
  return pageMetadata(
    getSiteData(),
    {
      title: m.nav.contact,
      description: m.meta.contact,
      path: '/contact',
    },
    lang,
  );
}

export default async function ContactPage({ params }: LangParams) {
  const lang = await resolveLang(params);
  return (
    <ContactView site={getSiteData()} lang={lang} />
  );
}
