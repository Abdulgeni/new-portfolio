import { PALETTE_IDS, type PaletteId, type ResolvedMode } from './themes';

export const STORAGE_KEY = 'abdulgeni-portfolio-theme';

/** How often the palette changes while automatic change is running. */
export const CYCLE_MS = 30_000;

export const MODES = ['night', 'day', 'system'] as const;
export type Mode = (typeof MODES)[number];

export interface Settings {
  palette: PaletteId;
  mode: Mode;
  auto: boolean;
}

/** A visitor who has not switched automatic change off always starts on the first palette (emerald). */
export const DEFAULT_SETTINGS: Settings = { palette: 'emerald', mode: 'system', auto: true };

export function isPaletteId(value: unknown): value is PaletteId {
  return typeof value === 'string' && (PALETTE_IDS as readonly string[]).includes(value);
}

export function isMode(value: unknown): value is Mode {
  return typeof value === 'string' && (MODES as readonly string[]).includes(value);
}

/** The palette that follows `current`, wrapping around. An unknown id starts from the first. */
export function nextPalette(
  current: PaletteId,
  ids: readonly PaletteId[] = PALETTE_IDS,
): PaletteId {
  const index = ids.indexOf(current);
  return ids[(index + 1) % ids.length] ?? ids[0];
}

export function resolveMode(mode: Mode, systemPrefersLight: boolean): ResolvedMode {
  if (mode === 'system') return systemPrefersLight ? 'day' : 'night';
  return mode;
}

/** Reads saved settings defensively: anything missing or invalid falls back to the defaults. */
export function parseSettings(raw: string | null | undefined): Settings {
  if (!raw) return DEFAULT_SETTINGS;
  try {
    const value = JSON.parse(raw) as Record<string, unknown> | null;
    if (!value || typeof value !== 'object') return DEFAULT_SETTINGS;
    const auto = typeof value.auto === 'boolean' ? value.auto : DEFAULT_SETTINGS.auto;
    return {
      // While colors change on their own, every visit starts from the default palette.
      // A saved palette only counts when the visitor turned automatic change off.
      palette: !auto && isPaletteId(value.palette) ? value.palette : DEFAULT_SETTINGS.palette,
      mode: isMode(value.mode) ? value.mode : DEFAULT_SETTINGS.mode,
      auto,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function serializeSettings(settings: Settings): string {
  return JSON.stringify({
    palette: settings.palette,
    mode: settings.mode,
    auto: settings.auto,
  });
}
