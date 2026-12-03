import {
  Amiri,
  Cormorant_Garamond,
  JetBrains_Mono,
  Noto_Sans_Arabic,
  Noto_Sans_Ethiopic,
  Noto_Serif_Ethiopic,
  Plus_Jakarta_Sans,
} from 'next/font/google';

/* English (Latin). These three are preloaded, as before. */
export const display = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

export const sans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const mono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

/*
 * Extra letters for Turkish and Afaan Oromo (ğ, ş, ı, İ and the like). They are not preloaded,
 * so English pages do not pay for them. The browser fetches one only when a page needs its letters.
 */
const displayExt = Cormorant_Garamond({
  subsets: ['latin-ext'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant-ext',
  display: 'swap',
  preload: false,
});

const sansExt = Plus_Jakarta_Sans({
  subsets: ['latin-ext'],
  variable: '--font-jakarta-ext',
  display: 'swap',
  preload: false,
});

const monoExt = JetBrains_Mono({
  subsets: ['latin-ext'],
  variable: '--font-jetbrains-ext',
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
