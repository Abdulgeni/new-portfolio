import type { ElementType } from 'react';
import type { Locale } from './config';
import { translateData } from './glossary';

/**
 * Shows a piece of site data in the page's language. Text that has no translation yet stays
 * English and is marked as English, so screen readers and text alignment stay correct.
 */
export function Data({
  lang,
  text,
  as,
  className,
  endIfEnglish = false,
}: {
  lang: Locale;
  text: string;
  as?: ElementType;
  className?: string;
  /** In a right-to-left page, line up leftover English text with the right edge (for short names and headings). */
  endIfEnglish?: boolean;
}) {
  const Tag: ElementType = as ?? 'span';
  const { text: shown, attrs } = translateData(lang, text);
  return (
    <Tag className={endIfEnglish && attrs.dir ? `${className ?? ''} rtl:text-end`.trim() : className} {...attrs}>
      {shown}
    </Tag>
  );
}
