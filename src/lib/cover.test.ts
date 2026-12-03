import test from 'node:test';
import assert from 'node:assert/strict';
import meRaw from '../data/me.json';
import { COVER_MOTIFS, COVER_SCENES, coverMotif, coverScene, hasOwnScene, isKnownCategory, seededRandom } from './cover';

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

test('every project has its own scene, and no two projects share one', () => {
  const missing = projects.filter((p) => !hasOwnScene(p.id)).map((p) => p.id);
  assert.deepEqual(missing, []);
  const scenes = projects.map((p) => coverScene(p.id, p.category));
  assert.equal(new Set(scenes).size, projects.length);
  for (const scene of scenes) assert.ok(COVER_SCENES.includes(scene));
});

test('every scene is used by a project', () => {
  const used = new Set(projects.map((p) => coverScene(p.id, p.category)));
  assert.deepEqual(COVER_SCENES.filter((s) => !used.has(s)), []);
});

test('a new project still gets a scene from its category', () => {
  assert.equal(coverScene('brand-new', 'Security'), 'rings');
  assert.equal(coverScene('brand-new', 'RAG'), 'docs');
  assert.equal(coverScene('brand-new', 'Something Else'), 'distill');
});

test('scene lookup ignores built-in object names', () => {
  assert.equal(hasOwnScene('constructor'), false);
  assert.equal(coverScene('toString', 'hasOwnProperty'), 'distill');
});
