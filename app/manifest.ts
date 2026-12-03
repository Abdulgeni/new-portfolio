import type { MetadataRoute } from 'next';
import { manifestConfig } from '@/lib/seo';
import { getSiteData } from '@/lib/site-data';

export default function manifest(): MetadataRoute.Manifest {
  return manifestConfig(getSiteData());
}
