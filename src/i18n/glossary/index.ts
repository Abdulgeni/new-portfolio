import type { Locale } from '../config';
import { am } from './am';
import { ar } from './ar';
import { om } from './om';
import { tr } from './tr';
import type { Glossary } from './types';

export type { Glossary };

const GLOSSARIES: Record<Locale, Glossary> = { en: {}, ar, tr, am, om };

export function glossaryOf(locale: Locale): Glossary {
  return GLOSSARIES[locale];
}

export interface DataText {
  text: string;
  /** Set when the text is still English inside a page of another language, so the browser reads and aligns it correctly. */
  attrs: { lang?: string; dir?: 'ltr' };
}

/**
 * The translation of one piece of site data. The lookup uses the exact English text, so if that
 * text is edited in me.json the page shows the new English instead of a translation of the old words.
 */
export function translateData(locale: Locale, text: string): DataText {
  if (locale === 'en') return { text, attrs: {} };
  const found = GLOSSARIES[locale][text];
  return found === undefined ? { text, attrs: { lang: 'en', dir: 'ltr' } } : { text: found, attrs: {} };
}
