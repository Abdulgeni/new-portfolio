import type { Metadata } from 'next';
import { Container, Eyebrow } from '@/components/ui';
import { WorkExplorer } from '@/components/work/WorkExplorer';
import { categoryLabels, localizeCard } from '@/i18n/cards';
import { dirOf } from '@/i18n/config';
import { getMessages } from '@/i18n/messages';
import { fill } from '@/i18n/messages/shared';
import { resolveLang, type LangParams } from '@/i18n/page';
import { pageMetadata } from '@/lib/seo';
import { getSiteData } from '@/lib/site-data';
import { sortProjects, toCard } from '@/lib/work';

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await resolveLang(params);
  const m = getMessages(lang);
  return pageMetadata(
    getSiteData(),
    {
      title: m.nav.work,
      description: m.meta.work,
      path: '/work',
    },
    lang,
  );
}

export default async function WorkPage({ params }: LangParams) {
  const lang = await resolveLang(params);
  const m = getMessages(lang);
  const site = getSiteData();
  const cards = sortProjects(site.projects)
    .map(toCard)
    .map((card) => localizeCard(card, lang));

  return (
    <Container className="py-16 sm:py-24">
      <Eyebrow>{m.work.eyebrow}</Eyebrow>
      <h1 className="page-title mt-4 break-words font-display text-6xl font-medium tracking-tight sm:text-8xl">
        {m.nav.work}
      </h1>
      <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">
        {fill(m.work.intro, { count: cards.length }, dirOf(lang) === 'rtl')}
      </p>
      <div className="mt-12">
        <h2 className="sr-only">{m.work.projects}</h2>
        <WorkExplorer projects={cards} categoryLabels={categoryLabels(cards, lang)} />
      </div>
    </Container>
  );
}
