import test from 'node:test';
import assert from 'node:assert/strict';
import meRaw from '../data/me.json';
import { findUnresolved, resolveTokens, sanitizeSiteData } from './sanitize';
import type { SiteDataRaw } from './schema';

const clone = () => structuredClone(meRaw) as unknown as SiteDataRaw;

test('resolveTokens fills the verified counts', () => {
  const out = resolveTokens('{{publicRepos}} repos, {{liveDeployments}} live', {
    publicRepos: 44,
    liveDeployments: 20,
  });
  assert.equal(out, '44 repos, 20 live');
});

test('sanitize resolves every token and removes internal metadata', () => {
  const site = sanitizeSiteData(clone());
  assert.equal('_meta' in site, false);
  assert.equal(JSON.stringify(site).includes('{{'), false);
  const counts = clone().verifiedCounts;
  assert.match(site.summary.long, new RegExp(`${counts.publicRepos} public repositories`));
  assert.match(site.summary.long, new RegExp(`${counts.liveDeployments} live deployments`));
});

test('sanitize hides the phone unless phoneShowOnSite is true', () => {
  const hidden = clone();
  hidden.contact.phone = '+251 000 000 000';
  hidden.contact.phoneShowOnSite = false;
  assert.equal(sanitizeSiteData(hidden).contact.phone, null);

  const shown = clone();
  shown.contact.phone = '+251 000 000 000';
  shown.contact.phoneShowOnSite = true;
  assert.equal(sanitizeSiteData(shown).contact.phone, '+251 000 000 000');
});

test('sanitize does not mutate its input', () => {
  const raw = clone();
  const before = JSON.stringify(raw);
  sanitizeSiteData(raw);
  assert.equal(JSON.stringify(raw), before);
});

test('sanitize fails loudly on an unresolved marker or token', () => {
  const marked = clone();
  marked.tagline = '[VERIFY] something';
  assert.throws(() => sanitizeSiteData(marked), /Unresolved/);

  const unknownToken = clone();
  unknownToken.headline = 'Hello {{nope}}';
  assert.throws(() => sanitizeSiteData(unknownToken), /Unresolved/);

  const placeholder = clone();
  placeholder.certifications[0].credentialUrl = 'https://x.test/PASTE_URL_HERE';
  assert.throws(() => sanitizeSiteData(placeholder), /Unresolved/);
});

test('findUnresolved reports paths', () => {
  assert.deepEqual(findUnresolved({ a: ['ok', '[VERIFY] x'], b: { c: '{{z}}' } }), ['a[1]', 'b.c']);
});
