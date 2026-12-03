export type NavKey =
  | 'work'
  | 'experience'
  | 'about'
  | 'credentials'
  | 'services'
  | 'ask'
  | 'resume'
  | 'contact';

export interface NavItem {
  href: string;
  /** English label. The shown text comes from the language catalog by key. */
  label: string;
  key: NavKey;
}

export const PRIMARY_NAV: readonly NavItem[] = [
  { href: '/work', label: 'Work', key: 'work' },
  { href: '/experience', label: 'Experience', key: 'experience' },
  { href: '/about', label: 'About', key: 'about' },
  { href: '/credentials', label: 'Credentials', key: 'credentials' },
  { href: '/services', label: 'Services', key: 'services' },
];

export const SECONDARY_NAV: readonly NavItem[] = [
  { href: '/ask', label: 'Ask AI', key: 'ask' },
  { href: '/resume', label: 'Resume', key: 'resume' },
];

export const CTA_LINK: NavItem = { href: '/contact', label: 'Hire me', key: 'contact' };
