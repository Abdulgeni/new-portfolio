import type { MetadataRoute } from 'next';
import { getSiteData } from '@/lib/site-data';
import { robotsConfig } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
  return robotsConfig(getSiteData());
}
