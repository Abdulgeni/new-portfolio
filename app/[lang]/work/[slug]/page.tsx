import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { translateData } from '@/i18n/glossary';
import { LOCALE_INFO, localePath } from '@/i18n/config';
import { resolveLang } from '@/i18n/page';
import { JsonLd } from '@/components/JsonLd';
import { CaseStudyView } from '@/components/work/CaseStudyView';
import { getSiteData } from '@/lib/site-data';
import {
  findProject,
  projectJsonLd,
  projectNeighbors,
  projectSlugs,
} from '@/lib/work';

type Params = { params: Promise<{ lang: string; slug: string }> };

/** Only the projects in me.json exist. Any other address is a 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return projectSlugs(getSiteData()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const lang = await resolveLang(params);
  const site = getSiteData();
  const project = findProject(site, slug);
  if (!project) return {};
  const tagline = translateData(lang, project.tagline).text;

  return {
    title: project.name,
    description: tagline,
    alternates: { canonical: localePath(lang, `/work/${project.id}`) },
    openGraph: {
      type: 'article',
      title: `${project.name} | ${site.personalInfo.name}`,
      description: tagline,
      url: localePath(lang, `/work/${project.id}`),
      siteName: site.personalInfo.name,
      locale: LOCALE_INFO[lang].og,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${project.name} | ${site.personalInfo.name}`,
      description: tagline,
    },
  };
}

export default async function CaseStudyPage({ params }: Params) {
  const { slug } = await params;
  const lang = await resolveLang(params);
  const site = getSiteData();
  const project = findProject(site, slug);
  if (!project) notFound();

  const { prev, next } = projectNeighbors(site.projects, project.id);

  return (
    <>
      <JsonLd data={projectJsonLd(project, site)} />
      <CaseStudyView project={project} prev={prev} next={next} lang={lang} />
    </>
  );
}
