import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { LOCALES } from '../i18n/config';
import { glossaryOf } from '../i18n/glossary';
import {
  digitShape,
  editGlossary,
  escapeLiteral,
  glossaryKeys,
  numbersOf,
  planGlossary,
  remapNumbers,
  setCounts,
  similarity,
  unescapeLiteral,
} from './content-tools';

test('numbersOf and digitShape look at digits only', () => {
  assert.deepEqual(numbersOf('50 repos since 2023'), ['50', '2023']);
  assert.equal(digitShape('50 repos since 2023'), '# repos since #');
});

test('remapNumbers moves a translation to new numbers, and refuses when it cannot be sure', () => {
  assert.equal(remapNumbers('50 repos and 10 sites', '52 repos and 11 sites', '50 depo ve 10 site'), '52 depo ve 11 site');
  assert.equal(remapNumbers('10 repos and 20 sites', '20 repos and 10 sites', '10 depo ve 20 site'), '20 depo ve 10 site');
  assert.equal(remapNumbers('50 repos', '52 repos', 'no number here'), null);
  assert.equal(remapNumbers('5 repos and 5 sites', '6 repos and 7 sites', '5 depo ve 5 site'), null);
  assert.equal(remapNumbers('50 repos', '50 repos and 3 more', '50 depo'), null);
});

test('similarity is high for a reworded sentence and low for an unrelated one', () => {
  assert.ok(similarity('Built a RAG system for contracts.', 'Built a RAG system for legal contracts.') > 0.7);
  assert.ok(similarity('Built a RAG system for contracts.', 'Wrote the mobile app in Kotlin.') < 0.2);
  assert.equal(similarity('', 'x'), 0);
});

test('planGlossary renames number-only changes and hints at reworded sentences', () => {
  const glossary = {
    'I have 50 repos and 10 sites.': 'Ben 50 depo ve 10 site',
    'Built a RAG system for contracts.': 'Sozlesmeler icin bir RAG sistemi kurdum.',
    'Gone text.': 'Gitti.',
    Web: 'Web',
  };
  const sources = ['I have 52 repos and 11 sites.', 'Built a RAG system for legal contracts.', 'Web'];
  const plan = planGlossary(sources, glossary);
  assert.deepEqual(plan.renames, [{ from: 'I have 50 repos and 10 sites.', to: 'I have 52 repos and 11 sites.', value: 'Ben 52 depo ve 11 site' }]);
  assert.deepEqual(plan.missing, ['Built a RAG system for legal contracts.']);
  assert.deepEqual(plan.stale.sort(), ['Built a RAG system for contracts.', 'Gone text.']);
  assert.equal(plan.hints['Built a RAG system for legal contracts.']?.previousEnglish, 'Built a RAG system for contracts.');
});

test('planGlossary has nothing to do when the glossary is complete', () => {
  const plan = planGlossary(['A', 'B'], { A: 'a', B: 'b' });
  assert.deepEqual(plan, { renames: [], missing: [], stale: [], hints: {} });
});

test('escapeLiteral and unescapeLiteral round-trip quotes, backslashes and new lines', () => {
  const text = "It's a \\ test\nwith a line";
  assert.equal(unescapeLiteral(escapeLiteral(text)), text);
  assert.equal(unescapeLiteral('It\\u2019s \\x41'), 'It\u2019s A');
});

const SAMPLE = [
  "import type { Glossary } from './types';",
  '',
  'export const tr: Glossary = {',
  "  'One': 'Bir',",
  "  'Two':",
  "    'Iki',",
  "  'It\\'s three':",
  "    'Uc',",
  "  Web: 'Web',",
  '};',
  '',
].join('\n');

test('glossaryKeys reads one-line, two-line, escaped and unquoted entries', () => {
  assert.deepEqual(glossaryKeys(SAMPLE), ['One', 'Two', "It's three", 'Web']);
});

test('editGlossary renames, removes and adds entries and leaves the rest alone', () => {
  const out = editGlossary(SAMPLE, {
    rename: [{ from: 'Two', to: 'Twenty', value: "Yirmi'dir" }],
    remove: ["It's three"],
    add: { Four: 'Dort' },
  });
  assert.deepEqual(out.notFound, []);
  assert.deepEqual(glossaryKeys(out.source), ['One', 'Twenty', 'Web', 'Four']);
  assert.ok(out.source.includes("    'Yirmi\\'dir',"));
  assert.ok(out.source.includes("  'One': 'Bir',"));
  assert.ok(out.source.endsWith('};\n'));
});

test('editGlossary reports a key it cannot find and keeps CRLF line endings', () => {
  const crlf = SAMPLE.replace(/\n/g, '\r\n');
  const out = editGlossary(crlf, { remove: ['Nope', 'One'] });
  assert.deepEqual(out.notFound, ['Nope']);
  assert.ok(out.source.includes('\r\n'));
  assert.equal(out.source.replace(/\r\n/g, '\n').includes('\r'), false);
  assert.deepEqual(glossaryKeys(out.source), ['Two', "It's three", 'Web']);
});

for (const code of LOCALES.filter((c) => c !== 'en')) {
  test(`${code}: the glossary file can be edited as text, and every entry is found`, () => {
    const source = readFileSync(join(process.cwd(), 'src', 'i18n', 'glossary', `${code}.ts`), 'utf8');
    const keys = glossaryKeys(source);
    const real = Object.keys(glossaryOf(code));
    assert.equal(keys.length, real.length);
    assert.deepEqual([...keys].sort(), [...real].sort());
    assert.equal(editGlossary(source, {}).source, source);
  });
}

const ME = [
  '{',
  '  "name": "x",',
  '  "verifiedCounts": {',
  '    "publicRepos": 50,',
  '    "liveDeployments": 10,',
  '    "asOf": "2026-12-03",',
  '    "source": "old",',
  '    "note": "old note"',
  '  },',
  '  "other": 1',
  '}',
  '',
].join('\n');

test('setCounts changes only the counts block and keeps what it is not told to change', () => {
  const both = setCounts(ME, { repos: 52, live: 11, today: '2027-01-05' });
  const parsed = JSON.parse(both) as { verifiedCounts: Record<string, unknown>; other: number };
  assert.equal(parsed.verifiedCounts.publicRepos, 52);
  assert.equal(parsed.verifiedCounts.liveDeployments, 11);
  assert.equal(parsed.verifiedCounts.asOf, '2027-01-05');
  assert.match(String(parsed.verifiedCounts.source), /2027-01-05/);
  assert.equal(parsed.other, 1);
  const onlyLive = JSON.parse(setCounts(ME, { live: 12, today: '2027-01-05' })) as { verifiedCounts: Record<string, unknown> };
  assert.equal(onlyLive.verifiedCounts.publicRepos, 50);
  assert.equal(onlyLive.verifiedCounts.liveDeployments, 12);
  assert.throws(() => setCounts('{}', { live: 1, today: '2027-01-05' }));
});

test('glossaryKeys still finds an entry whose key line is not indented', () => {
  const crooked = SAMPLE.replace("  'One': 'Bir',", "'One': 'Bir',");
  assert.deepEqual(glossaryKeys(crooked), ['One', 'Two', "It's three", 'Web']);
});
