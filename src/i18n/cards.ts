import type { Locale } from './config';
import { translateData, type DataText } from './glossary';
import type { ProjectCardData } from '@/lib/work';

/** Adds the page-language text to a project card. English cards are returned as they are. */
export function localizeCard(card: ProjectCardData, lang: Locale): ProjectCardData {
  if (lang === 'en') return card;
  const category = translateData(lang, card.category);
  const tagline = translateData(lang, card.tagline);
  const statusNote = card.statusNote ? translateData(lang, card.statusNote) : undefined;
  return {
    ...card,
    shown: { category, tagline, ...(statusNote ? { statusNote } : {}) },
    extra: [category.text, tagline.text, statusNote?.text ?? ''].join(' '),
  };
}

/** Every category as the page shows it, keyed by its English name (the English name is what filters use). */
export function categoryLabels(cards: readonly ProjectCardData[], lang: Locale): Record<string, DataText> {
  const labels: Record<string, DataText> = {};
  for (const card of cards) labels[card.category] ??= translateData(lang, card.category);
  return labels;
}
