import test from 'node:test';
import assert from 'node:assert/strict';
import meRaw from '../data/me.json';
import { sanitizeSiteData } from '../lib/sanitize';
import type { SiteDataRaw } from '../lib/schema';
import { PRINCIPLES, PROCESS, SERVICES, resolvePrinciples } from './pages';

const site = () => sanitizeSiteData(structuredClone(meRaw) as unknown as SiteDataRaw);

test('every service points at projects and experience that exist', () => {
  const s = site();
  const projectIds = new Set(s.projects.map((p) => p.id));
  const experienceIds = new Set(s.experience.map((e) => e.id));
  assert.equal(SERVICES.length, 6);
  assert.equal(new Set(SERVICES.map((x) => x.id)).size, SERVICES.length);
  for (const service of SERVICES) {
    for (const id of service.evidence) assert.ok(projectIds.has(id), `${service.id}: unknown project ${id}`);
    if (service.experienceId) assert.ok(experienceIds.has(service.experienceId), `${service.id}: unknown experience`);
    assert.ok(service.evidence.length > 0 || service.experienceId, `${service.id} has no evidence`);
    assert.ok(service.summary.length > 40);
  }
});

test('the process steps each point at a real project', () => {
  const ids = new Set(site().projects.map((p) => p.id));
  assert.equal(PROCESS.length, 3);
  for (const step of PROCESS) assert.ok(ids.has(step.projectId), step.projectId);
});

test('every principle resolves to a real line from the verified data', () => {
  const resolved = resolvePrinciples(site());
  assert.equal(resolved.length, PRINCIPLES.length, 'a renamed project or metric would drop a principle');
  const lumen = resolved.find((p) => p.id === 'testable')!;
  assert.match(lumen.proof, /exactly 10/);
  assert.match(resolved.find((p) => p.id === 'security')!.proof, /two real incidents/);
  assert.match(resolved.find((p) => p.id === 'verify')!.proof, /re-verify applicability locally/);
  assert.match(resolved.find((p) => p.id === 'honest')!.proof, /not exercised against real invoices/);
});

test('resolvePrinciples skips anything it cannot back up', () => {
  const resolved = resolvePrinciples(site(), [
    { id: 'a', title: 'A', statement: 's', projectId: 'nope', proof: { source: 'outcome' } },
    { id: 'b', title: 'B', statement: 's', projectId: 'lumen', proof: { source: 'metric', metricLabel: 'No such metric' } },
    { id: 'c', title: 'C', statement: 's', projectId: 'bastion', proof: { source: 'statusNote' } },
  ]);
  assert.deepEqual(resolved, []);
});
