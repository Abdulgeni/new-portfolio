import test from 'node:test';
import assert from 'node:assert/strict';
import meRaw from '../data/me.json';
import { PROOF_PICKS, resolveProof } from './proof';
import { sanitizeSiteData } from './sanitize';
import type { SiteDataRaw } from './schema';
import { marqueeSkills } from './skills';
import { buildStats, statsCaption } from './stats';

const raw = () => structuredClone(meRaw) as unknown as SiteDataRaw;
const site = () => sanitizeSiteData(raw());

test('every proof pick resolves to a real verified metric', () => {
  const tiles = resolveProof(site());
  assert.equal(tiles.length, PROOF_PICKS.length, 'a renamed label or project id would drop a tile');
  for (const tile of tiles) {
    assert.ok(tile.value.length > 0 && tile.project.length > 0 && tile.label.length > 0);
  }
  assert.equal(new Set(tiles.map((t) => `${t.projectId}:${t.label}`)).size, tiles.length);
});

test('resolveProof skips a pick that does not exist', () => {
  const tiles = resolveProof(site(), [
    { projectId: 'lumen', label: 'Output languages' },
    { projectId: 'nope', label: 'Tests' },
    { projectId: 'bastion', label: 'Nope' },
  ]);
  assert.deepEqual(tiles.map((t) => t.projectId), ['lumen']);
});

test('marqueeSkills gives short, unique names from verified skills', () => {
  const skills = marqueeSkills(site());
  assert.ok(skills.length >= 30, `only ${skills.length} skills`);
  assert.equal(new Set(skills).size, skills.length);
  for (const skill of skills) {
    assert.ok(skill.length <= 28, skill);
    assert.ok(!skill.includes('('), skill);
  }
  assert.ok(skills.includes('Next.js') && skills.includes('Kubernetes') && skills.includes('Flutter'));
  assert.ok(!skills.includes('Git'), 'the Tools group is left out');
});

test('buildStats prefers the live GitHub count and says so', () => {
  const counts = { publicRepos: 44, liveDeployments: 20, asOf: '2026-11-16' };
  assert.deepEqual(buildStats(counts, { publicRepos: 47 }), {
    publicRepos: 47,
    liveDeployments: 20,
    repoSource: 'github',
    asOf: '2026-11-16',
  });
  assert.deepEqual(buildStats(counts, null), {
    publicRepos: 44,
    liveDeployments: 20,
    repoSource: 'owner-confirmed',
    asOf: '2026-11-16',
  });
});

test('statsCaption names the source of each number', () => {
  const counts = { publicRepos: 44, liveDeployments: 20, asOf: '2026-11-16' };
  const live = statsCaption(buildStats(counts, { publicRepos: 47 }));
  assert.match(live, /live from GitHub/);
  assert.match(live, /owner-confirmed as of 2026-11-16/);
  const fallback = statsCaption(buildStats(counts, null));
  assert.match(fallback, /Owner-confirmed counts as of 2026-11-16/);
  assert.match(fallback, /unavailable/);
});

test('a live repository count flows into the text, while the verified record stays untouched', () => {
  const live = sanitizeSiteData(raw(), { publicRepos: 47 });
  assert.match(live.summary.long, /47 public repositories/);
  assert.match(live.experience[0].highlights[0], /Built 47 public repositories/);
  assert.equal(live.verifiedCounts.publicRepos, raw().verifiedCounts.publicRepos);
  assert.match(sanitizeSiteData(raw()).summary.long, new RegExp(`${raw().verifiedCounts.publicRepos} public repositories`));
});
