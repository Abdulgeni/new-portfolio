import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import meRaw from '../data/me.json';
import { LOCALES } from '../i18n/config';
import {
  absoluteUrl,
  languageAlternates,
  manifestConfig,
  pageMetadata,
  personJsonLd,
  robotsConfig,
  siteTitle,
  sitemapEntries,
  staticPaths,
  websiteJsonLd,
} from './seo';
import { sanitizeSiteData } from './sanitize';
import type { SiteDataRaw } from './schema';
import { serializeJsonLd } from './work';

const site = () => sanitizeSiteData(structuredClone(meRaw) as unknown as SiteDataRaw);
const NOW = new Date('2026-12-01T00:00:00Z');

test('addresses are absolute and use the real domain', () => {
  const s = site();
  assert.equal(absoluteUrl(s, '/work'), 'https://abdulgeni-abdulaziz.vercel.app/work');
  assert.equal(absoluteUrl(s, '/'), 'https://abdulgeni-abdulaziz.vercel.app/');
});

test('page metadata has a canonical link, a share title and a card for every page', () => {
  const s = site();
  const m = pageMetadata(s, { title: 'Work', description: 'All the projects.', path: '/work' });
  assert.equal(m.title, 'Work');
  assert.deepEqual(m.alternates, { canonical: '/work' });
  assert.equal((m.openGraph as { title: string }).title, 'Work | Abdulgeni Abdulaziz');
  assert.equal((m.openGraph as { url: string }).url, '/work');
  assert.equal((m.twitter as { card: string }).card, 'summary_large_image');
  const home = pageMetadata(s, { description: s.seo.description, path: '/' });
  assert.equal('title' in home, false, 'the home page keeps the site title');
  assert.equal((home.openGraph as { title: string }).title, s.seo.title);
});

test('the sitemap lists every page in the menu and every case study, once, on the real domain', () => {
  const s = site();
  const entries = sitemapEntries(s, NOW);
  const urls = entries.map((e) => e.url);
  assert.equal(new Set(urls).size, urls.length, 'no duplicates');
  assert.equal(entries.length, staticPaths().length + s.projects.length);
  for (const url of urls) assert.ok(url.startsWith('https://abdulgeni-abdulaziz.vercel.app/'), url);
  for (const p of s.projects) assert.ok(urls.includes(`https://abdulgeni-abdulaziz.vercel.app/work/${p.id}`), p.id);
  for (const e of entries) assert.ok(e.priority! > 0 && e.priority! <= 1);
  assert.equal(entries[0].priority, 1, 'the home page comes first');
  assert.ok(!urls.some((u) => /\/api\/|opengraph-image/.test(u)));
});

test('every real page in the app folder is in the sitemap, so a new page cannot be forgotten', () => {
  const appDir = path.join(process.cwd(), 'app', '[lang]');
  const pages = readdirSync(appDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('['))
    .filter((d) => readdirSync(path.join(appDir, d.name)).some((f) => /^page\.tsx?$/.test(f)))
    .map((d) => `/${d.name}`);
  assert.ok(pages.length >= 8, `found ${pages.length} pages`);
  const listed = new Set(staticPaths());
  for (const page of pages) assert.ok(listed.has(page), `${page} is missing from the sitemap`);
});

test('robots lets everyone in, keeps the API out and points at the sitemap', () => {
  const r = robotsConfig(site());
  assert.equal(r.sitemap, 'https://abdulgeni-abdulaziz.vercel.app/sitemap.xml');
  const rule = (r.rules as Array<{ userAgent: string; allow: string; disallow: string[] }>)[0];
  assert.equal(rule.userAgent, '*');
  assert.equal(rule.allow, '/');
  assert.deepEqual(rule.disallow, ['/api/']);
});

test('structured data states only facts that are already public on the site', () => {
  const s = site();
  const person = personJsonLd(s) as {
    '@type': string;
    name: string;
    jobTitle: string;
    address: { addressLocality: string; addressCountry: string };
    knowsLanguage: string[];
    sameAs: string[];
  };
  assert.equal(person['@type'], 'Person');
  assert.equal(person.name, 'Abdulgeni Abdulaziz');
  assert.equal(person.jobTitle, 'Full Stack AI Engineer');
  assert.equal(person.address.addressLocality, 'Addis Ababa');
  assert.equal(person.address.addressCountry, 'Ethiopia');
  assert.deepEqual(person.knowsLanguage, ['English', 'Arabic', 'Turkish', 'Amharic', 'Afaan Oromo']);
  assert.deepEqual(person.sameAs, [s.links.github, s.links.linkedin]);
  const text = JSON.stringify([person, websiteJsonLd(s)]);
  assert.ok(!/\+251|910 963|@gmail|alumniOf|worksFor|aggregateRating|review/i.test(text), 'no phone, email, employer or rating claims');
  assert.ok(!/\[VERIFY\]|\{\{/.test(text));
  assert.ok(!serializeJsonLd({ x: '</script><script>alert(1)</script>' }).includes('</script>'));
});

test('the icon file is a valid, small SVG', () => {
  const svg = readFileSync(path.join(process.cwd(), 'app', 'icon.svg'), 'utf8');
  assert.ok(svg.startsWith('<svg') && svg.includes('viewBox="0 0 64 64"') && svg.trim().endsWith('</svg>'));
  assert.ok(svg.length < 1000);
});

test('another language gets its own canonical address, locale and a noindex until it is public', () => {
  const s = site();
  const before = process.env.NEXT_PUBLIC_LOCALES;
  try {
    delete process.env.NEXT_PUBLIC_LOCALES;
    const hidden = pageMetadata(s, { title: 'Work', description: 'x', path: '/work' }, 'ar');
    assert.deepEqual(hidden.alternates, { canonical: '/ar/work' });
    assert.equal((hidden.openGraph as { locale: string }).locale, 'ar_AR');
    assert.deepEqual(hidden.robots, { index: false, follow: false });
    const english = pageMetadata(s, { title: 'Work', description: 'x', path: '/work' });
    assert.equal('robots' in english, false, 'English is always indexable');
    assert.equal((english.openGraph as { locale: string }).locale, 'en_US');

    process.env.NEXT_PUBLIC_LOCALES = 'all';
    const open = pageMetadata(s, { title: 'Work', description: 'x', path: '/work' }, 'tr');
    assert.equal('robots' in open, false);
    const languages = (open.alternates as { languages: Record<string, string> }).languages;
    assert.deepEqual(Object.keys(languages), [...LOCALES, 'x-default']);
    assert.equal(languages.en, '/work');
    assert.equal(languages.am, '/am/work');
    assert.equal(languages['x-default'], '/work');
  } finally {
    if (before === undefined) delete process.env.NEXT_PUBLIC_LOCALES;
    else process.env.NEXT_PUBLIC_LOCALES = before;
  }
});

test('the site title is the stored English one, or the name with the translated job title', () => {
  const s = site();
  assert.equal(siteTitle(s, 'en'), s.seo.title);
  assert.equal(siteTitle(s, 'ar'), 'Abdulgeni Abdulaziz | مهندس الذكاء الاصطناعي Full Stack');
  assert.equal(languageAlternates('/work', ['en']), undefined);
});

test('with every language on, the sitemap lists each page once per language and links the versions', () => {
  const s = site();
  const entries = sitemapEntries(s, NOW, LOCALES);
  const urls = entries.map((e) => e.url);
  assert.equal(entries.length, LOCALES.length * (staticPaths().length + s.projects.length));
  assert.equal(new Set(urls).size, urls.length, 'no duplicates');
  assert.ok(urls.includes('https://abdulgeni-abdulaziz.vercel.app/'));
  assert.ok(urls.includes('https://abdulgeni-abdulaziz.vercel.app/ar'));
  assert.ok(urls.includes('https://abdulgeni-abdulaziz.vercel.app/om/work/lumen'));
  assert.ok(!urls.some((u) => /\/en(\/|$)/.test(u)), 'English has no /en address');
  const home = entries.find((e) => e.url === 'https://abdulgeni-abdulaziz.vercel.app/ar');
  const languages = (home!.alternates as { languages: Record<string, string> }).languages;
  assert.equal(languages.en, 'https://abdulgeni-abdulaziz.vercel.app/');
  assert.equal(languages.ar, 'https://abdulgeni-abdulaziz.vercel.app/ar');
  assert.equal(languages['x-default'], 'https://abdulgeni-abdulaziz.vercel.app/');
});

test('the web app manifest names the site and points at its icon', () => {
  const manifest = manifestConfig(site());
  assert.equal(manifest.name, 'Abdulgeni Abdulaziz | Full Stack AI Engineer');
  assert.equal(manifest.short_name, 'Abdulgeni');
  assert.equal(manifest.start_url, '/');
  assert.equal(manifest.icons?.[0]?.src, '/icon.svg');
});
