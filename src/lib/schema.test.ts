import test from 'node:test';
import assert from 'node:assert/strict';
import meRaw from '../data/me.json';
import { siteDataSchema } from './schema';

type MutableSite = typeof meRaw & { testimonialsBlock?: unknown };
const clone = (): MutableSite => structuredClone(meRaw);

test('me.json satisfies the schema', () => {
  const result = siteDataSchema.safeParse(meRaw);
  if (!result.success) {
    assert.fail(result.error.issues.map((i) => `${i.path.map(String).join('.')}: ${i.message}`).join('\n'));
  }
});

test('schema rejects an unknown project status', () => {
  const data = clone();
  data.projects[0].status = 'production';
  assert.equal(siteDataSchema.safeParse(data).success, false);
});

test('schema rejects a non-https link', () => {
  const data = clone();
  data.links.github = 'http://github.com/Abdulgeni';
  assert.equal(siteDataSchema.safeParse(data).success, false);
});

test('schema rejects unknown top-level keys (no silent extras)', () => {
  const data = clone();
  data.testimonialsBlock = [];
  assert.equal(siteDataSchema.safeParse(data).success, false);
});

test('schema rejects malformed dates', () => {
  const data = clone();
  data.experience[0].roles[0].start = 'June 2023';
  assert.equal(siteDataSchema.safeParse(data).success, false);
});
