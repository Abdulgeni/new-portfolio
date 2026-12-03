import { ImageResponse } from 'next/og';
import { ogProjectElement, ogSiteElement } from '@/lib/og';
import { getSiteData } from '@/lib/site-data';
import { findProject, projectSlugs } from '@/lib/work';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export function generateStaticParams() {
  return projectSlugs(getSiteData()).map((slug) => ({ slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const site = getSiteData();
  const project = findProject(site, slug);
  return new ImageResponse(project ? ogProjectElement(project, site) : ogSiteElement(site), {
    ...size,
  });
}
