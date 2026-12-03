/**
 * The words on a "read more" chip. The server picks the page and sends an English label with its
 * address; this swaps the label for the page name in the visitor's language. A project keeps
 * its own name. It uses no glossary, so the chat box (a client component) can import it.
 */
const PAGE_NAMES: Record<string, 'work' | 'experience' | 'about' | 'credentials' | 'services' | 'contact'> = {
  '/work': 'work',
  '/experience': 'experience',
  '/about': 'about',
  '/credentials': 'credentials',
  '/services': 'services',
  '/contact': 'contact',
};

export function sourceLabel(
  source: { label: string; href: string },
  nav: Record<'work' | 'experience' | 'about' | 'credentials' | 'services' | 'contact', string>,
): string {
  const key = PAGE_NAMES[source.href];
  return key ? nav[key] : source.label;
}
