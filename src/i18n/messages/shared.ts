import type { Messages } from './en';

/** Only the sections that client components need, so a page does not carry the whole catalog. */
export function clientMessages(messages: Messages) {
  return {
    common: messages.common,
    nav: messages.nav,
    language: messages.language,
    palette: messages.palette,
    fx: messages.fx,
    notFound: messages.notFound,
    error: messages.error,
    contact: messages.contact,
    work: messages.work,
    ask: messages.ask,
    status: messages.status,
  };
}
export type ClientMessages = ReturnType<typeof clientMessages>;

/** Replaces {name} markers. Numbers stay left to right inside right-to-left text. */
export function fill(template: string, values: Record<string, string | number>, rtl = false): string {
  return template.replace(/\{(\w+)\}/g, (marker, key: string) => {
    if (!(key in values)) return marker;
    const text = String(values[key]);
    return rtl && /\d/.test(text) ? `⁦${text}⁩` : text;
  });
}

/** Marks a piece of text typed by a visitor (a name, an email) so it keeps its own direction inside a sentence. */
export function isolate(text: string): string {
  return `⁨${text}⁩`;
}
