import test from 'node:test';
import assert from 'node:assert/strict';
import meRaw from '../data/me.json';
import { groupCredentials, linkMatchesName, slugify, typeLabel, verifiableLink, type Credential } from './credentials';
import { sanitizeSiteData } from './sanitize';
import type { SiteDataRaw } from './schema';

const site = () => sanitizeSiteData(structuredClone(meRaw) as unknown as SiteDataRaw);

const make = (over: Partial<Credential>): Credential => ({
  name: 'Python',
  type: 'certificate',
  issuer: 'Kaggle',
  issued: null,
  credentialUrl: 'https://www.kaggle.com/learn/certification/someone/python',
  ...over,
});

test('slugify turns credential names into address-style slugs', () => {
  assert.equal(slugify('Machine Learning with Python (300 hours)'), 'machine-learning-with-python');
  assert.equal(slugify('JavaScript Algorithms and Data Structures'), 'javascript-algorithms-and-data-structures');
  assert.equal(slugify('Intro to AI Ethics'), 'intro-to-ai-ethics');
  assert.equal(slugify('Docker: Your First Project'), 'docker-your-first-project');
  assert.equal(slugify('R&D basics'), 'r-and-d-basics');
});

test('a link must match the name for issuers that put the name in the address', () => {
  assert.equal(linkMatchesName(make({})), true);
  assert.equal(linkMatchesName(make({ credentialUrl: null })), false);
  const wrong = make({
    name: 'Machine Learning with Python (300 hours)',
    issuer: 'freeCodeCamp',
    credentialUrl: 'https://freecodecamp.org/certification/someone/data-visualization',
  });
  assert.equal(linkMatchesName(wrong), false);
  assert.equal(verifiableLink(wrong), null, 'a wrong link is never shown');
  const right = { ...wrong, credentialUrl: 'https://www.freecodecamp.org/certification/someone/machine-learning-with-python-v7' };
  assert.equal(verifiableLink(right), right.credentialUrl);
  const hashed = make({ issuer: 'LinkedIn Learning', credentialUrl: 'https://www.linkedin.com/learning/certificates/abc123' });
  assert.equal(linkMatchesName(hashed), true, 'hashed addresses cannot be name-checked');
});

test('credentials split into certificates and courses, and every type has a label', () => {
  const groups = groupCredentials(site().certifications);
  assert.equal(groups.certificates.length + groups.courses.length, 21);
  assert.ok(groups.certificates.every((c) => c.type === 'certificate'));
  assert.ok(groups.courses.every((c) => c.type === 'course' || c.type === 'exam-prep'));
  assert.deepEqual(['certificate', 'course', 'exam-prep'].map((t) => typeLabel(t as never)), ['Certificate', 'Course', 'Exam preparation']);
});

test('the CEH and Security+ items are courses with a clear disclaimer, never certificates', () => {
  const all = site().certifications;
  const ceh = all.find((c) => /ethical hacker/i.test(c.name))!;
  const sec = all.find((c) => /security\+/i.test(c.name))!;
  assert.equal(ceh.type, 'course');
  assert.equal(sec.type, 'exam-prep');
  assert.match(ceh.disclaimer ?? '', /Not the EC-Council CEH certification/);
  assert.match(sec.disclaimer ?? '', /Not the CompTIA Security\+ certification/);
});

test('every Kaggle and freeCodeCamp credential link matches its name', () => {
  const offenders = site()
    .certifications.filter((c) => !linkMatchesName(c))
    .map(
      (c) =>
        `"${c.name}" (${c.issuer}) points to ${c.credentialUrl}. Open src/data/me.json, find this name and replace its credentialUrl with the real link, or remove the entry if you cannot verify it.`,
    );
  assert.deepEqual(offenders, []);
});
