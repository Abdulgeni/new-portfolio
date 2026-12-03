export const PALETTE_IDS = ['emerald', 'obsidian', 'sapphire', 'amethyst', 'copper'] as const;
export type PaletteId = (typeof PALETTE_IDS)[number];

export const THEME_MODES = ['night', 'day'] as const;
export type ResolvedMode = (typeof THEME_MODES)[number];

export interface ThemeColors {
  bg: string;
  surface: string;
  surfaceStrong: string;
  fg: string;
  muted: string;
  accent: string;
  accentContrast: string;
  line: string;
  glowA: string;
  glowB: string;
  /** Error and warning text. Dark red on light backgrounds, light red on dark ones. */
  danger: string;
}

export interface Palette {
  id: PaletteId;
  name: string;
  tagline: string;
  night: ThemeColors;
  day: ThemeColors;
}

const NIGHT_LINE = 'rgba(255, 255, 255, 0.10)';
const DAY_LINE = 'rgba(20, 20, 40, 0.12)';
const NIGHT_DANGER = '#FCA5A5';
const DAY_DANGER = '#B91C1C';

/**
 * Every text and background pair below is checked against WCAG AA in themes.test.ts.
 * The first palette is the one a visitor sees when the site opens.
 */
export const PALETTES: readonly Palette[] = [
  {
    id: 'emerald',
    name: 'Emerald Reserve',
    tagline: 'Forest black and mint',
    night: {
      bg: '#06130F',
      surface: '#0C201A',
      surfaceStrong: '#12302A',
      fg: '#EAF5EE',
      muted: '#9DB8AB',
      accent: '#4FD6A0',
      accentContrast: '#04140D',
      line: NIGHT_LINE,
      danger: NIGHT_DANGER,
      glowA: '#4FD6A0',
      glowB: '#2F7DD1',
    },
    day: {
      bg: '#F3FAF6',
      surface: '#FFFFFF',
      surfaceStrong: '#E3F2EA',
      fg: '#0E2019',
      muted: '#4A6358',
      accent: '#0B7A55',
      accentContrast: '#FFFFFF',
      line: DAY_LINE,
      danger: DAY_DANGER,
      glowA: '#4FD6A0',
      glowB: '#5AA9F0',
    },
  },
  {
    id: 'obsidian',
    name: 'Obsidian Gold',
    tagline: 'Deep navy and burnished gold',
    night: {
      bg: '#0A1020',
      surface: '#111A30',
      surfaceStrong: '#172342',
      fg: '#F3EFE6',
      muted: '#A3ACC2',
      accent: '#E0B25A',
      accentContrast: '#1A1305',
      line: NIGHT_LINE,
      danger: NIGHT_DANGER,
      glowA: '#E0B25A',
      glowB: '#4F5BD5',
    },
    day: {
      bg: '#FBF8F1',
      surface: '#FFFFFF',
      surfaceStrong: '#F2ECDD',
      fg: '#1A1A24',
      muted: '#5B6074',
      accent: '#8A6414',
      accentContrast: '#FFFFFF',
      line: DAY_LINE,
      danger: DAY_DANGER,
      glowA: '#E8B54A',
      glowB: '#7C8BFF',
    },
  },
  {
    id: 'sapphire',
    name: 'Sapphire Night',
    tagline: 'Midnight blue and sky',
    night: {
      bg: '#060D1F',
      surface: '#0D1A38',
      surfaceStrong: '#142650',
      fg: '#EAF0FF',
      muted: '#9CABCB',
      accent: '#6AA8FF',
      accentContrast: '#04122B',
      line: NIGHT_LINE,
      danger: NIGHT_DANGER,
      glowA: '#6AA8FF',
      glowB: '#8B5CF6',
    },
    day: {
      bg: '#F2F6FF',
      surface: '#FFFFFF',
      surfaceStrong: '#E1EAFB',
      fg: '#0B1631',
      muted: '#4A5878',
      accent: '#1D5FD6',
      accentContrast: '#FFFFFF',
      line: DAY_LINE,
      danger: DAY_DANGER,
      glowA: '#6AA8FF',
      glowB: '#A78BFA',
    },
  },
  {
    id: 'amethyst',
    name: 'Amethyst Court',
    tagline: 'Violet dusk and lilac',
    night: {
      bg: '#0F0A1F',
      surface: '#1A1236',
      surfaceStrong: '#261A4D',
      fg: '#F2ECFF',
      muted: '#B0A4D0',
      accent: '#B794F6',
      accentContrast: '#1A0B33',
      line: NIGHT_LINE,
      danger: NIGHT_DANGER,
      glowA: '#B794F6',
      glowB: '#F472B6',
    },
    day: {
      bg: '#F7F3FF',
      surface: '#FFFFFF',
      surfaceStrong: '#EAE1FB',
      fg: '#1B1233',
      muted: '#5F5380',
      accent: '#6D3FC8',
      accentContrast: '#FFFFFF',
      line: DAY_LINE,
      danger: DAY_DANGER,
      glowA: '#B794F6',
      glowB: '#F9A8D4',
    },
  },
  {
    id: 'copper',
    name: 'Copper Rose',
    tagline: 'Ember brown and copper',
    night: {
      bg: '#160B0B',
      surface: '#241313',
      surfaceStrong: '#351C1B',
      fg: '#FAEFE9',
      muted: '#C4A69C',
      accent: '#F0A07A',
      accentContrast: '#2A0F08',
      line: NIGHT_LINE,
      danger: NIGHT_DANGER,
      glowA: '#F0A07A',
      glowB: '#E879A8',
    },
    day: {
      bg: '#FFF6F1',
      surface: '#FFFFFF',
      surfaceStrong: '#FBE6DC',
      fg: '#2A1410',
      muted: '#7A5A50',
      accent: '#A84420',
      accentContrast: '#FFFFFF',
      line: DAY_LINE,
      danger: DAY_DANGER,
      glowA: '#F0A07A',
      glowB: '#F0A3C4',
    },
  },
];

export function getPalette(id: PaletteId): Palette {
  return PALETTES.find((palette) => palette.id === id) ?? PALETTES[0];
}
