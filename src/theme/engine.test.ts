import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CYCLE_MS,
  DEFAULT_SETTINGS,
  isMode,
  isPaletteId,
  nextPalette,
  parseSettings,
  resolveMode,
  serializeSettings,
} from './engine';
import { PALETTE_IDS, type PaletteId } from './themes';

test('the default settings start on the first palette with automatic change on', () => {
  assert.equal(DEFAULT_SETTINGS.palette, PALETTE_IDS[0]);
  assert.equal(DEFAULT_SETTINGS.auto, true);
  assert.equal(DEFAULT_SETTINGS.mode, 'system');
});

test('automatic change runs every 30 seconds', () => {
  assert.equal(CYCLE_MS, 30_000);
});

test('nextPalette visits every palette once and wraps around', () => {
  const seen: string[] = [];
  let current: PaletteId = PALETTE_IDS[0];
  for (let i = 0; i < PALETTE_IDS.length; i++) {
    seen.push(current);
    current = nextPalette(current);
  }
  assert.deepEqual(seen, [...PALETTE_IDS]);
  assert.equal(current, PALETTE_IDS[0]);
});

test('nextPalette recovers from an unknown palette', () => {
  assert.equal(nextPalette('unknown' as never), PALETTE_IDS[0]);
});

test('resolveMode follows the device only in system mode', () => {
  assert.equal(resolveMode('system', true), 'day');
  assert.equal(resolveMode('system', false), 'night');
  assert.equal(resolveMode('night', true), 'night');
  assert.equal(resolveMode('day', false), 'day');
});

test('parseSettings reads valid values and repairs invalid ones', () => {
  assert.deepEqual(parseSettings(null), DEFAULT_SETTINGS);
  assert.deepEqual(parseSettings(''), DEFAULT_SETTINGS);
  assert.deepEqual(parseSettings('not json'), DEFAULT_SETTINGS);
  assert.deepEqual(parseSettings('42'), DEFAULT_SETTINGS);
  assert.deepEqual(parseSettings('null'), DEFAULT_SETTINGS);
  assert.deepEqual(parseSettings('{"palette":"copper","mode":"day","auto":false}'), {
    palette: 'copper',
    mode: 'day',
    auto: false,
  });
  assert.deepEqual(parseSettings('{"palette":"nope","mode":"purple","auto":"yes"}'), DEFAULT_SETTINGS);
  assert.deepEqual(parseSettings('{"palette":"emerald"}'), { ...DEFAULT_SETTINGS, palette: 'emerald' });
});

test('serializeSettings round-trips through parseSettings', () => {
  const settings = { palette: 'amethyst', mode: 'night', auto: false } as const;
  assert.deepEqual(parseSettings(serializeSettings(settings)), settings);
});

test('type guards', () => {
  assert.equal(isPaletteId('obsidian'), true);
  assert.equal(isPaletteId('gold'), false);
  assert.equal(isPaletteId(3), false);
  assert.equal(isMode('system'), true);
  assert.equal(isMode('auto'), false);
});

test('the first palette is emerald, and a saved palette only counts when automatic change is off', () => {
  assert.equal(DEFAULT_SETTINGS.palette, 'emerald');
  assert.equal(PALETTE_IDS[0], 'emerald');
  assert.equal(parseSettings('{"palette":"copper","auto":true}').palette, 'emerald');
  assert.equal(parseSettings('{"palette":"copper"}').palette, 'emerald');
  assert.equal(parseSettings('{"palette":"copper","auto":false}').palette, 'copper');
});
