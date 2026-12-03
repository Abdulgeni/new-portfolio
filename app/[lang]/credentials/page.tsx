import type { Metadata } from 'next';
import { getMessages } from '@/i18n/messages';
import { resolveLang, type LangParams } from '@/i18n/page';
import { pageMetadata } from '@/lib/seo';
import { CredentialsView } from '@/components/credentials/CredentialsView';
import { getSiteData } from '@/lib/site-data';

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await resolveLang(params);
  const m = getMessages(lang);
  return pageMetadata(
    getSiteData(),
    {
      title: m.nav.credentials,
      description: m.meta.credentials,
      path: '/credentials',
    },
    lang,
  );
}

export default async function CredentialsPage({ params }: LangParams) {
  const lang = await resolveLang(params);
  return (
    <CredentialsView site={getSiteData()} lang={lang} />
  );
}
