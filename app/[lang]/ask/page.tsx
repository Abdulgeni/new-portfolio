import type { Metadata } from 'next';
import { getMessages } from '@/i18n/messages';
import { resolveLang, type LangParams } from '@/i18n/page';
import { pageMetadata } from '@/lib/seo';
import { AskView } from '@/components/ask/AskView';
import { isAskConfigured } from '@/lib/handlers/ask';
import { getSiteData } from '@/lib/site-data';

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await resolveLang(params);
  const m = getMessages(lang);
  return pageMetadata(
    getSiteData(),
    {
      title: m.nav.ask,
      description: m.meta.ask,
      path: '/ask',
    },
    lang,
  );
}

export default async function AskPage({ params }: LangParams) {
  const lang = await resolveLang(params);
  return <AskView site={getSiteData()} enabled={isAskConfigured(process.env)} lang={lang} />;
}
