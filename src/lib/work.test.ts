import test from 'node:test';
import assert from 'node:assert/strict';
import meRaw from '../data/me.json';
import { sanitizeSiteData } from './sanitize';
import type { SiteDataRaw } from './schema';
import {
  ALL,
  actionLinks,
  categoriesOf,
  filterProjects,
  findProject,
  projectJsonLd,
  projectNeighbors,
  projectSlugs,
  serializeJsonLd,
  sortProjects,
  statusesOf,
  toCard,
} from './work';

const site = () => sanitizeSiteData(structuredClone(meRaw) as unknown as SiteDataRaw);
const cards = () => sortProjects(site().projects).map(toCard);
const none = { category: ALL, status: ALL, query: '' };

test('slugs are unique, URL-safe and cover every project', () => {
  const slugs = projectSlugs(site());
  assert.equal(slugs.length, 24);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const slug of slugs) assert.match(slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  assert.equal(findProject(site(), 'lumen')?.name, 'Lumen');
  assert.equal(findProject(site(), 'not-a-project'), undefined);
});

test('sortProjects puts featured first and keeps order inside each group', () => {
  const all = site().projects;
  const sorted = sortProjects(all);
  const featuredCount = all.filter((p) => p.featured).length;
  assert.ok(sorted.slice(0, featuredCount).every((p) => p.featured));
  assert.ok(sorted.slice(featuredCount).every((p) => !p.featured));
  assert.deepEqual(
    sorted.slice(0, featuredCount).map((p) => p.id),
    all.filter((p) => p.featured).map((p) => p.id),
  );
  assert.equal(sorted.length, all.length);
});

test('neighbours wrap around so every project has a previous and a next', () => {
  const all = site().projects;
  const order = sortProjects(all).map((p) => p.id);
  const first = projectNeighbors(all, order[0]);
  assert.equal(first.prev?.id, order[order.length - 1]);
  assert.equal(first.next?.id, order[1]);
  const last = projectNeighbors(all, order[order.length - 1]);
  assert.equal(last.next?.id, order[0]);
  assert.deepEqual(projectNeighbors(all, 'missing'), { prev: null, next: null });
  assert.deepEqual(projectNeighbors(all.slice(0, 1), all[0].id), { prev: null, next: null });
});

test('category and status filters combine with AND', () => {
  const all = cards();
  assert.deepEqual(
    filterProjects(all, { ...none, category: 'Security' }).map((p) => p.id).sort(),
    ['aegis', 'argus', 'bastion', 'kubeguard', 'phishguard'],
  );
  assert.deepEqual(
    filterProjects(all, { ...none, status: 'apk-build' }).map((p) => p.id).sort(),
    ['ai-assistant', 'field-app', 'halal-market', 'invoice-scanner'],
  );
  assert.deepEqual(filterProjects(all, { ...none, category: 'Mobile', status: 'dev-build' }).map((p) => p.id), [
    'opsflow-mobile',
  ]);
  assert.equal(filterProjects(all, { ...none, category: 'Security', status: 'live' }).length, 0);
  assert.equal(filterProjects(all, none).length, 24);
});

test('search matches names, stack and taglines, and every word must match', () => {
  const all = cards();
  assert.deepEqual(
    filterProjects(all, { ...none, query: 'langchain' }).map((p) => p.id).sort(),
    ['agentic-rag', 'support-bot'],
  );
  assert.deepEqual(filterProjects(all, { ...none, query: 'spiffe' }).map((p) => p.id), ['bastion']);
  assert.deepEqual(filterProjects(all, { ...none, query: '  BASTION   ' }).map((p) => p.id), ['bastion']);
  assert.deepEqual(filterProjects(all, { ...none, query: 'python chromadb agentic' }).map((p) => p.id), ['agentic-rag']);
  assert.equal(filterProjects(all, { ...none, query: 'zzzz-no-match' }).length, 0);
});

test('filter option lists only contain what exists', () => {
  const all = cards();
  assert.deepEqual(categoriesOf(all), [...new Set(all.map((p) => p.category))].sort((a, b) => a.localeCompare(b)));
  const statuses = statusesOf(all);
  assert.ok(statuses.includes('pre-launch') && statuses.includes('apk-build') && statuses.includes('cli'));
  assert.equal(new Set(statuses).size, statuses.length);
  assert.deepEqual(statusesOf([]), []);
});

test('buttons are honest: pre-launch never says live, APK gets its own link', () => {
  const lumen = actionLinks(findProject(site(), 'lumen')!);
  assert.deepEqual(lumen.map((l) => l.kind), ['live', 'repo']);
  assert.equal(lumen[0].label, 'Open test deployment');
  const widget = actionLinks(findProject(site(), 'chat-widget')!);
  assert.equal(widget[0].label, 'Open live site');
  const assistant = actionLinks(findProject(site(), 'ai-assistant')!);
  assert.deepEqual(assistant.map((l) => l.kind), ['repo', 'apk']);
  for (const project of site().projects) {
    const links = actionLinks(project);
    assert.ok(links.some((l) => l.kind === 'repo'));
    assert.ok(links.every((l) => l.href.startsWith('https://')));
    if (project.status === 'pre-launch') assert.ok(!links.some((l) => /live site/i.test(l.label)));
  }
});

test('structured data describes the project and cannot break out of its script tag', () => {
  const s = site();
  const data = projectJsonLd(findProject(s, 'bastion')!, s);
  assert.equal(data['@type'], 'SoftwareSourceCode');
  assert.equal(data.codeRepository, 'https://github.com/Abdulgeni/bastion');
  assert.equal(data.url, 'https://abdulgeni-abdulaziz.vercel.app/work/bastion');
  const hostile = serializeJsonLd({ name: '</script><script>alert(1)</script>' });
  assert.ok(!hostile.includes('</script>'));
  assert.deepEqual(JSON.parse(hostile), { name: '</script><script>alert(1)</script>' });
});
