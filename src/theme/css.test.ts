import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { buildThemeCss, buildThemeInitScript } from './css';
import { PALETTES, PALETTE_IDS, THEME_MODES } from './themes';

const VARIABLES = [
  '--bg',
  '--surface',
  '--surface-strong',
  '--fg',
  '--muted',
  '--accent',
  '--accent-contrast',
  '--line',
  '--danger',
  '--glow-a',
  '--glow-b',
];

test('theme css has a fallback block and one block per palette and mode', () => {
  const css = buildThemeCss();
  const blocks = css.split('\n');
  assert.equal(blocks.length, 1 + PALETTES.length * THEME_MODES.length);
  assert.ok(blocks[0].startsWith(':root{'));

  for (const palette of PALETTES) {
    for (const mode of THEME_MODES) {
      const selector = `:root[data-palette="${palette.id}"][data-mode="${mode}"]{`;
      const block = blocks.find((b) => b.startsWith(selector));
      assert.ok(block, `missing ${selector}`);
      for (const variable of VARIABLES) {
        assert.ok(block.includes(`${variable}:`), `${palette.id}/${mode} lacks ${variable}`);
      }
      assert.ok(block.includes(mode === 'night' ? 'color-scheme:dark' : 'color-scheme:light'));
    }
  }
});

interface Run {
  palette: string | null;
  mode: string | null;
}

/** Executes the real init script against a fake browser. */
function run(options: { stored?: string | null; storageThrows?: boolean; prefersLight?: boolean }): Run {
  const attributes: Record<string, string> = {};
  const context = {
    document: {
      documentElement: {
        setAttribute(name: string, value: string) {
          attributes[name] = value;
        },
      },
    },
    localStorage: {
      getItem() {
        if (options.storageThrows) throw new Error('blocked');
        return options.stored ?? null;
      },
    },
    window: {
      matchMedia: () => ({ matches: Boolean(options.prefersLight) }),
    },
  };
  vm.runInNewContext(buildThemeInitScript(), context);
  return { palette: attributes['data-palette'] ?? null, mode: attributes['data-mode'] ?? null };
}

test('init script: first visit uses the default palette and follows the device', () => {
  assert.deepEqual(run({}), { palette: 'emerald', mode: 'night' });
  assert.deepEqual(run({ prefersLight: true }), { palette: 'emerald', mode: 'day' });
});

test('init script: applies saved palette and mode before first paint', () => {
  assert.deepEqual(run({ stored: '{"palette":"copper","mode":"day","auto":false}' }), {
    palette: 'copper',
    mode: 'day',
  });
  assert.deepEqual(run({ stored: '{"palette":"emerald","mode":"system"}', prefersLight: true }), {
    palette: 'emerald',
    mode: 'day',
  });
});

test('init script: ignores invalid saved values and blocked storage', () => {
  assert.deepEqual(run({ stored: '{"palette":"bogus","mode":"neon"}' }), {
    palette: 'emerald',
    mode: 'night',
  });
  assert.deepEqual(run({ stored: 'garbage' }), { palette: 'emerald', mode: 'night' });
  assert.deepEqual(run({ storageThrows: true }), { palette: 'emerald', mode: 'night' });
});

test('init script only knows palettes that exist in the theme data', () => {
  const script = buildThemeInitScript();
  for (const id of PALETTE_IDS) assert.ok(script.includes(`"${id}"`));
});

test('init script: a stored palette is ignored while automatic change is on, so every visit opens on emerald', () => {
  assert.deepEqual(run({ stored: '{"palette":"copper","mode":"night","auto":true}' }), { palette: 'emerald', mode: 'night' });
  assert.deepEqual(run({ stored: '{"palette":"obsidian","mode":"day"}' }), { palette: 'emerald', mode: 'day' });
  assert.deepEqual(run({ stored: '{"palette":"copper","mode":"night","auto":false}' }), { palette: 'copper', mode: 'night' });
});
