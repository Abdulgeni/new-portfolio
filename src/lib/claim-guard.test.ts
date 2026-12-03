import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import meRaw from '../data/me.json';
import { sanitizeSiteData } from './sanitize';
import type { SiteDataRaw } from './schema';

/** Phrases that must never appear on the site: they are fake, unverified or off-brand. */
const FORBIDDEN: Array<[string, RegExp]> = [
  ['testimonial', /testimonial/i],
  ['"verified client"', /verified client/i],
  ['"clients across"', /clients? across/i],
  ['"three continents"', /three continents/i],
  ['"15+" claim', /\b15\+/],
  ['uptime or telemetry', /uptime/i],
  ['"people read this"', /people read this/i],
  ['"zero missed"', /zero missed/i],
  ['sub-500ms claim', /sub-?500\s?ms/i],
  ['"80% fewer/reduction"', /80%\+?\s*(fewer|reduction)/i],
  ['stock photos (picsum)', /picsum/i],
  ['"commercial clients"', /commercial clients/i],
  ['"Senior" job title', /senior\s+(ai|software|full)/i],
  ['lorem ipsum', /lorem ipsum/i],
];

interface Data {
  projects: Array<{
    id: string;
    status: string;
    statusNote?: string;
    links: { live?: string };
  }>;
  certifications: Array<{ name: string; type: string; credentialUrl: string | null }>;
  experience: Array<{ id: string; roles: Array<{ title: string; start: string; end: string }> }>;
  contact: { phone: string | null };
}

const data = meRaw as unknown as Data;

function sourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...sourceFiles(full));
    else if (/\.(ts|tsx)$/.test(entry.name) && !entry.name.endsWith('.test.ts')) out.push(full);
  }
  return out;
}

/** Exactly what the website can publish: sanitized, tokens resolved, internal metadata removed. */
function publishedDataText(): string {
  return JSON.stringify(sanitizeSiteData(meRaw as unknown as SiteDataRaw));
}

test('no forbidden claims in source code', () => {
  const violations: string[] = [];
  for (const file of [...sourceFiles('src'), ...sourceFiles('app')]) {
    const text = readFileSync(file, 'utf8');
    for (const [label, re] of FORBIDDEN) {
      if (re.test(text)) violations.push(`${file}: ${label}`);
    }
  }
  assert.deepEqual(violations, []);
});

test('published data has no unresolved markers and no forbidden claims', () => {
  // sanitizeSiteData throws on [VERIFY], PASTE_URL_HERE or an unresolved {{token}}.
  const text = publishedDataText();
  const violations = FORBIDDEN.filter(([, re]) => re.test(text)).map(([label]) => `me.json: ${label}`);
  assert.deepEqual(violations, []);
});

test('data invariants: statuses, credentials and privacy', () => {
  const problems: string[] = [];

  for (const p of data.projects) {
    if (p.status === 'live' && !p.links.live) problems.push(`${p.id}: live without a live link`);
    if (['pre-launch', 'apk-build', 'dev-build'].includes(p.status) && !p.statusNote) {
      problems.push(`${p.id}: ${p.status} needs a statusNote`);
    }
  }

  for (const c of data.certifications) {
    if (c.type === 'certificate' && /ethical hacker|security\+/i.test(c.name)) {
      problems.push(`${c.name}: must be labelled course or exam-prep`);
    }
    if (!c.credentialUrl) problems.push(`${c.name}: missing credential link`);
  }

  if (data.contact.phone) problems.push('contact.phone must be null in me.json');

  assert.deepEqual(problems, []);
});

test('experience dates are in order', () => {
  const norm = (v: string) => (v === 'present' ? '9999-12' : v.length === 4 ? `${v}-01` : v);
  const problems: string[] = [];
  for (const e of data.experience) {
    for (const r of e.roles) {
      if (norm(r.start) > norm(r.end)) problems.push(`${e.id} / ${r.title}: ends before it starts`);
    }
  }
  assert.deepEqual(problems, []);
});
