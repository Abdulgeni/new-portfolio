import { DEFAULT_SETTINGS, STORAGE_KEY } from './engine';
import { PALETTES, PALETTE_IDS, THEME_MODES, type ResolvedMode, type ThemeColors } from './themes';

function declarations(colors: ThemeColors, mode: ResolvedMode): string {
  return [
    `color-scheme:${mode === 'night' ? 'dark' : 'light'}`,
    `--bg:${colors.bg}`,
    `--surface:${colors.surface}`,
    `--surface-strong:${colors.surfaceStrong}`,
    `--fg:${colors.fg}`,
    `--muted:${colors.muted}`,
    `--accent:${colors.accent}`,
    `--accent-contrast:${colors.accentContrast}`,
    `--line:${colors.line}`,
    `--danger:${colors.danger}`,
    `--glow-a:${colors.glowA}`,
    `--glow-b:${colors.glowB}`,
  ].join(';');
}

/**
 * One CSS block per palette and mode, generated from the same data the contrast tests check.
 * The plain :root block is the no-JavaScript fallback (the default palette at night).
 */
export function buildThemeCss(): string {
  const fallback = PALETTES[0];
  const rules = [`:root{${declarations(fallback.night, 'night')}}`];
  for (const palette of PALETTES) {
    for (const mode of THEME_MODES) {
      rules.push(
        `:root[data-palette="${palette.id}"][data-mode="${mode}"]{${declarations(palette[mode], mode)}}`,
      );
    }
  }
  return rules.join('\n');
}

/**
 * Tiny blocking script for <head>. It sets data-palette and data-mode before the first paint,
 * so a returning visitor never sees a flash of the wrong theme.
 */
export function buildThemeInitScript(): string {
  const ids = JSON.stringify(PALETTE_IDS);
  const key = JSON.stringify(STORAGE_KEY);
  const defaultPalette = JSON.stringify(DEFAULT_SETTINGS.palette);
  const defaultMode = JSON.stringify(DEFAULT_SETTINGS.mode);
  return (
    '(function(){try{' +
    'var d=document.documentElement;' +
    `var ids=${ids};var s={};` +
    `try{s=JSON.parse(localStorage.getItem(${key})||"{}")||{}}catch(e){}` +
    `var p=(s.auto===false&&ids.indexOf(s.palette)>-1)?s.palette:${defaultPalette};` +
    `var m=(s.mode==="night"||s.mode==="day"||s.mode==="system")?s.mode:${defaultMode};` +
    'if(m==="system"){m=(window.matchMedia&&window.matchMedia("(prefers-color-scheme: light)").matches)?"day":"night"}' +
    'd.setAttribute("data-palette",p);d.setAttribute("data-mode",m)' +
    '}catch(e){}})();'
  );
}
