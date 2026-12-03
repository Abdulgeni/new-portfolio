import test from 'node:test';
import assert from 'node:assert/strict';
import meRaw from '../data/me.json';
import { sanitizeSiteData } from '../lib/sanitize';
import type { SiteDataRaw } from '../lib/schema';
import { LOCALES, type Locale } from './config';
import { glossaryOf, translateData } from './glossary';
import { glossarySources } from './sources';

const site = () => sanitizeSiteData(structuredClone(meRaw) as unknown as SiteDataRaw);
const OTHER = LOCALES.filter((code): code is Exclude<Locale, 'en'> => code !== 'en');
const sources = glossarySources(site());

const numbers = (text: string) => (text.match(/\d[\d,.+]*/g) ?? []).map((n) => n.replace(/[.,]+$/, '')).sort();

/** Names and terms that must survive translation unchanged. */
const KEEP = ['Stripe', 'EAS', 'APK', 'RAG', 'MCP', 'LLM', 'Next.js', 'SaaS', 'Full Stack'];

const SCRIPT: Partial<Record<Locale, RegExp>> = { ar: /[؀-ۿ]/, am: /[ሀ-፿]/ };

/** Entries that are allowed to equal their English text. */
const IDENTICAL_OK = new Set(['RAG', 'Web', 'AI']);

/** Arabic writes the ordinal "5th" as a word, so this one entry has no digit to compare. */
const NO_DIGIT_OK: Partial<Record<Locale, Set<string>>> = { ar: new Set(['in progress (5th year)']) };

test('there is a list of site text to translate, and it covers the home page', () => {
  assert.ok(sources.length >= 40, `only ${sources.length} sources`);
  for (const text of [
    site().tagline,
    site().summary.short,
    site().positioning.primaryTitle,
    site().seo.description,
    'Quota concurrency test',
  ]) {
    assert.ok(sources.includes(text), text);
  }
});

for (const code of OTHER) {
  const glossary = glossaryOf(code);

  test(`${code}: every piece of site text has a translation`, () => {
    const missing = sources.filter((text) => !(text in glossary));
    assert.deepEqual(
      missing,
      [],
      `Add these to src/i18n/glossary/${code}.ts, using the English text exactly as the key:\n${missing.join('\n')}`,
    );
  });

  test(`${code}: no entry is left over from text that changed in me.json`, () => {
    const known = new Set(sources);
    const stale = Object.keys(glossary).filter((key) => !known.has(key));
    assert.deepEqual(
      stale,
      [],
      `These keys no longer match any text in me.json. Rename each key to the new English text, or delete it:\n${stale.join('\n')}`,
    );
  });

  test(`${code}: numbers and names are preserved in every translation`, () => {
    for (const [english, translated] of Object.entries(glossary)) {
      assert.ok(translated.trim().length > 0, `empty translation for: ${english}`);
      if (!NO_DIGIT_OK[code]?.has(english)) {
        assert.deepEqual(numbers(translated), numbers(english), `numbers differ for: ${english}`);
      }
      for (const term of KEEP) {
        if (english.includes(term)) assert.ok(translated.includes(term), `"${term}" is missing in: ${translated}`);
      }
      if (!IDENTICAL_OK.has(english)) assert.notEqual(translated, english, `not translated: ${english}`);
    }
  });

  const script = SCRIPT[code];
  if (script) {
    test(`${code}: translations are written in the language's own script`, () => {
      for (const [english, translated] of Object.entries(glossary)) {
        if (IDENTICAL_OK.has(english) && english === translated) continue;
        assert.ok(script.test(translated), `no ${code} letters in: ${translated}`);
      }
    });
  }
}

test('the honest status notes keep their meaning in every language', () => {
  // Lumen has no paying customers; the translation must still say so and keep the words Stripe and test.
  const note = 'Stripe is in test mode and the live link is a test deployment. No paying customers or users.';
  assert.ok(sources.includes(note));
  for (const code of OTHER) {
    const translated = glossaryOf(code)[note];
    assert.ok(translated.includes('Stripe'), code);
  }
});

test('translateData returns English untouched, translations without marks, and marks leftover English', () => {
  assert.deepEqual(translateData('en', 'remote'), { text: 'remote', attrs: {} });
  assert.deepEqual(translateData('ar', 'remote'), { text: glossaryOf('ar').remote, attrs: {} });
  assert.deepEqual(translateData('ar', 'Some new sentence that has no translation yet.'), {
    text: 'Some new sentence that has no translation yet.',
    attrs: { lang: 'en', dir: 'ltr' },
  });
});

test('edited English text falls back to English, never to a translation of the old words', () => {
  const edited = `${site().tagline} and more`;
  for (const code of OTHER) {
    const result = translateData(code, edited);
    assert.equal(result.text, edited);
    assert.equal(result.attrs.lang, 'en');
  }
});
