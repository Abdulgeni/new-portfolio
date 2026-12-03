import { notFound } from 'next/navigation';
import { hasLocale, type Locale } from './config';

export type LangParams = { params: Promise<{ lang: string }> };

/** Reads the language from the page address. Anything that is not a supported language is a 404. */
export async function resolveLang(params: Promise<{ lang: string }>): Promise<Locale> {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return lang;
}
