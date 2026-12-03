import test from 'node:test';
import assert from 'node:assert/strict';
import meRaw from '../data/me.json';
import { COVER_MOTIFS, coverMotif, isKnownCategory, seededRandom } from './cover';

const projects = (meRaw as { projects: Array<{ id: string; category: string }> }).projects;

test('every project category has its own artwork, not the fallback', () => {
  const unknown = [...new Set(projects.map((p) => p.category))].filter((c) => !isKnownCategory(c));
  assert.deepEqual(unknown, []);
  for (const project of projects) assert.ok(COVER_MOTIFS.includes(coverMotif(project.category)));
});

test('an unknown category still gets artwork', () => {
  assert.equal(coverMotif('Something New'), 'layers');
});

test('seededRandom is deterministic, bounded and seed-sensitive', () => {
  const a = seededRandom('lumen');
  const b = seededRandom('lumen');
  const first = Array.from({ length: 50 }, () => a());
  const second = Array.from({ length: 50 }, () => b());
  assert.deepEqual(first, second);
  assert.ok(first.every((n) => n >= 0 && n < 1));
  const other = seededRandom('bastion');
  assert.notDeepEqual(first.slice(0, 5), Array.from({ length: 5 }, () => other()));
  assert.ok(new Set(first).size > 45, 'values are well spread');
});
