import { serializeJsonLd } from '@/lib/work';

/** Structured data for search engines. The "<" character is escaped so the data can never close the tag. */
export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
}
