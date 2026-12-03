import type { Metadata } from 'next';
import { getMessages } from '@/i18n/messages';
import { resolveLang, type LangParams } from '@/i18n/page';
import { pageMetadata } from '@/lib/seo';
import { ResumeView } from '@/components/resume/ResumeView';
import { CV_PDF_PATH, hasCvPdf } from '@/lib/files';
import { dateLabels } from '@/lib/format';
import { buildResume } from '@/lib/resume';
import { getSiteData } from '@/lib/site-data';

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await resolveLang(params);
  const m = getMessages(lang);
  return pageMetadata(
    getSiteData(),
    {
      title: m.nav.resume,
      description: m.meta.resume,
      path: '/resume',
    },
    lang,
  );
}

export default async function ResumePage({ params }: LangParams) {
  const lang = await resolveLang(params);
  const m = getMessages(lang);
  const resume = buildResume(getSiteData(), {
    dates: dateLabels(m.date),
    expected: m.resume.expected,
    statuses: m.status,
  });
  return <ResumeView resume={resume} pdfPath={hasCvPdf() ? CV_PDF_PATH : null} lang={lang} />;
}
