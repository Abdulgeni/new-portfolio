import test from 'node:test';
import assert from 'node:assert/strict';
import { PALETTES, PALETTE_IDS, THEME_MODES, getPalette, type ThemeColors } from './themes';

function luminance(hex: string): number {
  const value = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16) / 255);
  const channel = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

const HEX = /^#[0-9A-Fa-f]{6}$/;

test('palette ids are unique and match the declared list', () => {
  assert.deepEqual(
    PALETTES.map((p) => p.id),
    [...PALETTE_IDS],
  );
  assert.equal(new Set(PALETTES.map((p) => p.name)).size, PALETTES.length);
});

test('every color that is text or fill is a 6-digit hex value', () => {
  for (const palette of PALETTES) {
    for (const mode of THEME_MODES) {
      const colors = palette[mode];
      for (const key of ['bg', 'surface', 'surfaceStrong', 'fg', 'muted', 'accent', 'accentContrast', 'glowA', 'glowB', 'danger'] as const) {
        assert.match(colors[key], HEX, `${palette.id}/${mode}/${key}`);
      }
    }
  }
});

test('all palettes meet WCAG AA contrast in night and day', () => {
  const problems: string[] = [];
  const check = (label: string, a: string, b: string, min: number) => {
    const ratio = contrast(a, b);
    if (ratio < min) problems.push(`${label}: ${ratio.toFixed(2)} < ${min}`);
  };

  for (const palette of PALETTES) {
    for (const mode of THEME_MODES) {
      const c: ThemeColors = palette[mode];
      const id = `${palette.id}/${mode}`;
      check(`${id} fg on bg`, c.fg, c.bg, 7);
      check(`${id} fg on surface`, c.fg, c.surface, 7);
      check(`${id} muted on bg`, c.muted, c.bg, 4.5);
      check(`${id} muted on surface`, c.muted, c.surface, 4.5);
      check(`${id} muted on surfaceStrong`, c.muted, c.surfaceStrong, 4.5);
      check(`${id} accent on bg`, c.accent, c.bg, 4.5);
      check(`${id} accent on surface`, c.accent, c.surface, 4.5);
      check(`${id} accent on surfaceStrong`, c.accent, c.surfaceStrong, 4.5);
      check(`${id} text on accent buttons`, c.accentContrast, c.accent, 4.5);
      check(`${id} danger on bg`, c.danger, c.bg, 4.5);
      check(`${id} danger on surface`, c.danger, c.surface, 4.5);
      check(`${id} danger on surfaceStrong`, c.danger, c.surfaceStrong, 4.5);
    }
  }
  assert.deepEqual(problems, []);
});

test('getPalette falls back to the first palette', () => {
  assert.equal(getPalette('copper').id, 'copper');
  assert.equal(getPalette('nope' as never).id, PALETTES[0].id);
});
