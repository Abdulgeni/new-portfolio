import test from 'node:test';
import assert from 'node:assert/strict';
import meRaw from '../data/me.json';
import { dateLabels } from '../lib/format';
import { buildResume } from '../lib/resume';
import { sanitizeSiteData } from '../lib/sanitize';
import type { SiteDataRaw } from '../lib/schema';
import { actionLinks } from '../lib/work';
import { LOCALES, type Locale } from './config';
import { translateData } from './glossary';
import { getMessages } from './messages';

const site = () => sanitizeSiteData(structuredClone(meRaw) as unknown as SiteDataRaw);
const OTHER = LOCALES.filter((code): code is Exclude<Locale, 'en'> => code !== 'en');
const en = getMessages('en');

test('English case-study and resume words are exactly what the pages said before translation', () => {
  assert.deepEqual(
    [en.case.allWork, en.case.previous, en.case.next, en.case.problem, en.case.approach, en.case.outcome, en.case.glance, en.case.role, en.case.builtWith],
    ['All work', '← Previous project', 'Next project →', 'The problem', 'The approach', 'The outcome', 'At a glance', 'My role', 'Built with'],
  );
  assert.equal(en.case.numbers, 'Numbers you can check');
  assert.equal(en.case.numbersNote, "These figures come from this project's own repository and test output.");
  assert.deepEqual(
    [en.resume.print, en.resume.download, en.resume.skills, en.resume.education, en.resume.certificates, en.resume.courses, en.resume.languages, en.resume.summary, en.resume.experience, en.resume.projects],
    ['Print or save as PDF', 'Download PDF', 'Skills', 'Education', 'Certificates', 'Courses', 'Spoken languages', 'Summary', 'Experience', 'Selected projects'],
  );
  assert.equal(en.resume.courseCount, '{count} LinkedIn Learning courses, including:');
  assert.equal(en.nav.resume, 'Resume');
  assert.equal(en.ask.eyebrow, 'Ask');
});

test('every project button has a catalog key that holds the English label', () => {
  const s = site();
  for (const project of s.projects) {
    for (const link of actionLinks(project)) {
      assert.equal(en.case[link.labelKey], link.label, `${project.id}/${link.kind}`);
      for (const code of OTHER) {
        assert.notEqual(getMessages(code).case[link.labelKey], link.label, `${code}/${link.labelKey}`);
      }
    }
  }
});

for (const code of OTHER) {
  test(`${code}: every project story, role and figure label on a case-study page is translated`, () => {
    const untranslated: string[] = [];
    const check = (where: string, text: string | undefined) => {
      if (text && translateData(code, text).attrs.lang === 'en') untranslated.push(`${where}: ${text.slice(0, 50)}`);
    };
    for (const project of site().projects) {
      check(`${project.id}.tagline`, project.tagline);
      check(`${project.id}.category`, project.category);
      check(`${project.id}.statusNote`, project.statusNote);
      check(`${project.id}.problem`, project.problem);
      check(`${project.id}.approach`, project.approach);
      check(`${project.id}.outcome`, project.outcome);
      check(`${project.id}.role`, project.role);
      for (const metric of project.verifiedMetrics) {
        check(`${project.id}.metric label`, metric.label);
        if (/[A-Za-z]/.test(metric.value)) check(`${project.id}.metric value`, metric.value);
      }
    }
    assert.deepEqual(untranslated, []);
  });

  test(`${code}: the resume shows dates, statuses and the graduation line in the page language`, () => {
    const m = getMessages(code);
    const resume = buildResume(site(), { dates: dateLabels(m.date), expected: m.resume.expected, statuses: m.status });
    const englishMonths = /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|Present)\b/;
    for (const entry of resume.experience) {
      for (const role of entry.roles) assert.ok(!englishMonths.test(role.range), `${code}: ${role.range}`);
    }
    const golden = resume.experience.find((e) => e.company.startsWith('GoldenAge'))!;
    assert.match(golden.roles[0].range, /2026/);
    assert.ok(!englishMonths.test(resume.education[0].expected), resume.education[0].expected);
    assert.ok(resume.education[0].expected.includes('2027'));
    assert.ok(!resume.education[0].expected.includes('{'));
    const lumen = resume.projects.find((p) => p.id === 'lumen')!;
    assert.equal(lumen.status, m.status['pre-launch']);
    assert.notEqual(lumen.status, 'Pre-launch');
    const english = buildResume(site());
    assert.equal(resume.certificates.length, english.certificates.length);
    assert.equal(resume.courseCount, english.courseCount);
    assert.deepEqual(resume.noted, english.noted);
    assert.equal(resume.summary, english.summary, 'the model keeps the English text; the page translates it');
  });
}

test('the resume model keeps its English output when no options are given', () => {
  const resume = buildResume(site());
  assert.equal(resume.education[0].expected, 'Expected Jul 2027');
  assert.equal(resume.education[0].degree, `${resume.education[0].degreeName} ${resume.education[0].field}`);
  assert.equal(resume.noted.length, 2);
  assert.ok(resume.noted.every((n) => resume.courseNotes.includes(`${n.name}. ${n.disclaimer}`)));
});
