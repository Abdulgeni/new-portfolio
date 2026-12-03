import type { MetadataRoute } from 'next';
import { getSiteData } from '@/lib/site-data';
import { sitemapEntries } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapEntries(getSiteData(), new Date());
}
