import type { Locale } from '../config';
import { am } from './am';
import { ar } from './ar';
import { en, type Messages, type PartialMessages } from './en';
import { om } from './om';
import { tr } from './tr';

export type { Messages, PartialMessages };
export { clientMessages, fill, type ClientMessages } from './shared';

const CATALOGS: Record<Locale, PartialMessages> = { en, ar, tr, am, om };

/** English with the chosen language laid over it. A missing key shows the English text. */
export function getMessages(locale: Locale): Messages {
  const base = en as Messages;
  const over = CATALOGS[locale] as Record<string, Record<string, string> | undefined>;
  const merged: Record<string, Record<string, string>> = {};
  for (const section of Object.keys(base) as (keyof Messages)[]) {
    merged[section] = { ...(base[section] as Record<string, string>), ...(over[section] ?? {}) };
  }
  return merged as unknown as Messages;
}

/** The raw catalog of one language, before English fills the gaps. Used by the tests. */
export function rawCatalog(locale: Locale): PartialMessages {
  return CATALOGS[locale];
}
