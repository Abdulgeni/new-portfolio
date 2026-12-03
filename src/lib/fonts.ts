import {
  Amiri,
  Fraunces,
  Geist_Mono,
  Manrope,
  Noto_Sans_Arabic,
  Noto_Sans_Ethiopic,
  Noto_Serif_Ethiopic,
} from 'next/font/google';

/*
 * The type of the site: Fraunces for headings (a warm, high-contrast serif with a lovely italic),
 * Manrope for reading, and Geist Mono for small labels and code. All three are variable fonts.
 * English (Latin) is preloaded.
 */
export const display = Fraunces({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['opsz'],
  variable: '--font-fraunces',
  display: 'swap',
});

export const sans = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  display: 'swap',
});

export const mono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
  display: 'swap',
});

/*
 * Extra letters for Turkish and Afaan Oromo. They are not preloaded,
 * so English pages do not pay for them. The browser fetches one only when a page needs its letters.
 */
const displayExt = Fraunces({
  subsets: ['latin-ext'],
  style: ['normal', 'italic'],
  axes: ['opsz'],
  variable: '--font-fraunces-ext',
  display: 'swap',
  preload: false,
});

const sansExt = Manrope({
  subsets: ['latin-ext'],
  variable: '--font-manrope-ext',
  display: 'swap',
  preload: false,
});

const monoExt = Geist_Mono({
  subsets: ['latin-ext'],
  variable: '--font-geist-mono-ext',
  display: 'swap',
  preload: false,
});

/* Arabic and Amharic (Ethiopic script), also fetched only when a page needs them. */
const arabicDisplay = Amiri({
  subsets: ['arabic'],
  weight: ['400', '700'],
  variable: '--font-amiri',
  display: 'swap',
  preload: false,
});

const arabicSans = Noto_Sans_Arabic({
  subsets: ['arabic'],
  variable: '--font-noto-arabic',
  display: 'swap',
  preload: false,
});

const ethiopicDisplay = Noto_Serif_Ethiopic({
  subsets: ['ethiopic'],
  variable: '--font-noto-serif-ethiopic',
  display: 'swap',
  preload: false,
});

const ethiopicSans = Noto_Sans_Ethiopic({
  subsets: ['ethiopic'],
  variable: '--font-noto-ethiopic',
  display: 'swap',
  preload: false,
});

/** Every font variable, as the class names the root element needs. */
export const fontClassNames = [
  display,
  sans,
  mono,
  displayExt,
  sansExt,
  monoExt,
  arabicDisplay,
  arabicSans,
  ethiopicDisplay,
  ethiopicSans,
]
  .map((font) => font.variable)
  .join(' ');
