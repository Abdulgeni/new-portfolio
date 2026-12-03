import { ImageResponse } from 'next/og';
import { ogSiteElement } from '@/lib/og';
import { getSiteData } from '@/lib/site-data';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'Abdulgeni Abdulaziz, Full Stack AI Engineer';

/** The share image is English in every language for now. */
export default function Image() {
  return new ImageResponse(ogSiteElement(getSiteData()), { ...size });
}
