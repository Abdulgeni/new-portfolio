import test from 'node:test';
import assert from 'node:assert/strict';
import meRaw from '../data/me.json';
import { buildResume } from './resume';
import { sanitizeSiteData } from './sanitize';
import type { SiteDataRaw } from './schema';

const site = () => sanitizeSiteData(structuredClone(meRaw) as unknown as SiteDataRaw);

test('the resume carries the verified content and nothing private', () => {
  const resume = buildResume(site());
  assert.equal(resume.name, 'Abdulgeni Abdulaziz');
  assert.equal(resume.title, 'Full Stack AI Engineer');
  assert.equal(resume.email, 'abdulgeniabdulaziz@gmail.com');
  assert.match(resume.summary, new RegExp(`${site().verifiedCounts.publicRepos} public repositories`));
  assert.equal(resume.experience.length, 3);
  assert.equal(resume.skills.length, 9);
  assert.equal(resume.languages.length, 5);
  assert.equal(JSON.stringify(resume).includes('+251'), false, 'no phone number');
  assert.equal(/\[VERIFY\]|\{\{/.test(JSON.stringify(resume)), false);
});

test('roles are formatted with their real dates, newest role first inside an entry', () => {
  const resume = buildResume(site());
  const golden = resume.experience.find((e) => e.company.startsWith('GoldenAge'))!;
  assert.deepEqual(golden.roles, [
    { title: 'Internship Coordinator', range: 'Jun 2026 – Aug 2026' },
    { title: 'Front-end Developer Intern', range: 'Aug 2025 – Oct 2025' },
  ]);
  const postwork = resume.experience.find((e) => e.company === 'Postwork AI')!;
  assert.equal(postwork.roles[0].range, 'Apr 2025 – Jan 2026');
  const own = resume.experience.find((e) => e.company === 'Independent')!;
  assert.equal(own.roles[0].range, '2023 – Present');
});

test('featured projects keep their honest status label', () => {
  const resume = buildResume(site());
  assert.equal(resume.projects.length, 7);
  const lumen = resume.projects.find((p) => p.id === 'lumen')!;
  assert.equal(lumen.status, 'Pre-launch');
  assert.ok(lumen.repo.startsWith('github.com/'));
  assert.ok(resume.projects.every((p) => !p.repo.startsWith('http')));
});

test('certificates and courses are kept apart on the resume', () => {
  const resume = buildResume(site());
  assert.equal(resume.certificates.length + resume.courseCount, 21);
  assert.ok(!resume.certificates.some((c) => /ethical hacker|security\+/i.test(c.name)));
  assert.equal(resume.courseNotes.length, 2);
  assert.ok(resume.courseNotes.every((n) => /Not the/.test(n)));
  assert.equal(resume.education[0].expected, 'Expected Jul 2027');
});
