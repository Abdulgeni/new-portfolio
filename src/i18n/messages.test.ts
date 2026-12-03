import test from 'node:test';
import assert from 'node:assert/strict';
import { LOCALES, type Locale } from './config';
import { getMessages, rawCatalog } from './messages';
import { en } from './messages/en';
import { fill } from './messages/shared';
import { PALETTES } from '../theme/themes';

const OTHER = LOCALES.filter((code): code is Exclude<Locale, 'en'> => code !== 'en');

type Flat = Record<string, string>;

function flatten(source: Record<string, unknown>, prefix = ''): Flat {
  const out: Flat = {};
  for (const [key, value] of Object.entries(source)) {
    const name = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') out[name] = value;
    else if (value && typeof value === 'object') Object.assign(out, flatten(value as Record<string, unknown>, name));
  }
  return out;
}

const english = flatten(en);
const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
const numbers = (text: string) => (text.match(/\d[\d,.+]*/g) ?? []).map((n) => n.replace(/[.,]+$/, '')).sort();
const stars = (text: string) => (text.match(/\*/g) ?? []).length;

/** The script each right-to-left or non-Latin language must be written in. */
const SCRIPT: Partial<Record<Locale, RegExp>> = {
  ar: /[؀-ۿ]/,
  am: /[ሀ-፿]/,
};

/** Keys whose text is allowed to be identical to English (nothing but a pattern or a proper name). */
const SAME_AS_ENGLISH = new Set(['footer.copyright', 'common.comma']);

/** Afaan Oromo keeps "AI" as people say it, so its title accent equals the English one. */
const LOANWORD = new Set(['om:home.titleAccent', 'om:about.degreeLine']);

for (const code of OTHER) {
  const catalog = flatten(rawCatalog(code) as Record<string, unknown>);

  test(`${code}: has no key that English does not have`, () => {
    const extra = Object.keys(catalog).filter((key) => !(key in english));
    assert.deepEqual(extra, [], `unknown keys: ${extra.join(', ')}`);
  });

  test(`${code}: translates every English key, so no page falls back to English by accident`, () => {
    const missing = Object.keys(english).filter((key) => !(key in catalog) && !SAME_AS_ENGLISH.has(key));
    assert.deepEqual(missing, [], `missing in ${code}: ${missing.join(', ')}`);
  });

  test(`${code}: no empty text and no text copied unchanged from English`, () => {
    for (const [key, text] of Object.entries(catalog)) {
      assert.ok(text.trim().length > 0, `${key} is empty`);
      if (!SAME_AS_ENGLISH.has(key) && !LOANWORD.has(`${code}:${key}`)) {
        assert.notEqual(text, english[key], `${key} is still the English text`);
      }
    }
  });

  test(`${code}: placeholders, stars and numbers match the English text`, () => {
    for (const [key, text] of Object.entries(catalog)) {
      assert.deepEqual(placeholders(text), placeholders(english[key]), `${key}: placeholders differ`);
      assert.equal(stars(text), stars(english[key]), `${key}: *accent* markers differ`);
      assert.deepEqual(numbers(text), numbers(english[key]), `${key}: numbers differ`);
    }
  });

  const script = SCRIPT[code];
  if (script) {
    test(`${code}: every sentence is written in its own script`, () => {
      for (const [key, text] of Object.entries(catalog)) {
        if (SAME_AS_ENGLISH.has(key)) continue;
        // A line made only of {placeholders} and spaces has no letters to check.
        if (!/\p{L}/u.test(text.replace(/\{\w+\}/g, ''))) continue;
        assert.ok(script.test(text), `${key} has no ${code} letters: ${text}`);
      }
    });
  }

  test(`${code}: the month list has twelve names`, () => {
    assert.equal(getMessages(code).date.months.split('|').length, 12);
  });
}

test('English keeps its own text in every section', () => {
  assert.deepEqual(getMessages('en'), en);
});

test('a language that skips a key shows the English text for it', () => {
  const merged = getMessages('ar');
  assert.equal(merged.footer.copyright, en.footer.copyright);
  assert.notEqual(merged.common.hireMe, en.common.hireMe);
});

test('the status labels cover every project status', () => {
  assert.deepEqual(
    Object.keys(en.status).sort(),
    ['apk-build', 'cli', 'dev-build', 'live', 'open-source', 'pre-launch'],
  );
});

test('the English palette names match the theme files, so the two cannot drift apart', () => {
  for (const palette of PALETTES) {
    const key = palette.id as 'obsidian' | 'emerald' | 'sapphire' | 'amethyst' | 'copper';
    assert.equal(en.palette[`${key}Name`], palette.name, key);
    assert.equal(en.palette[`${key}Tagline`], palette.tagline, key);
  }
});

test('fill replaces markers and keeps numbers left to right in right-to-left text', () => {
  assert.equal(fill('{a} and {b}', { a: 'x', b: 2 }), 'x and 2');
  assert.equal(fill('{missing}', {}), '{missing}');
  assert.equal(fill('{n} hrs', { n: '30+' }, true), '⁦30+⁩ hrs');
  assert.equal(fill('{n} hrs', { n: 'text' }, true), 'text hrs');
  assert.equal(fill('{n} hrs', { n: '30+' }, false), '30+ hrs');
});
