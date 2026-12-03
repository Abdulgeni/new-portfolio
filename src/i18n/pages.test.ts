import test from 'node:test';
import assert from 'node:assert/strict';
import meRaw from '../data/me.json';
import { CONTACT_MESSAGES, TOPIC_LABELS, contactErrorKey, validateFields } from '../lib/contact-rules';
import { typeLabel } from '../lib/credentials';
import { STATUS_LABELS } from '../lib/format';
import { sanitizeSiteData } from '../lib/sanitize';
import type { SiteDataRaw } from '../lib/schema';
import { ALL, filterProjects, sortProjects, toCard } from '../lib/work';
import { categoryLabels, localizeCard } from './cards';
import { LOCALES, type Locale } from './config';
import { glossaryOf } from './glossary';
import { getMessages } from './messages';
import { clientMessages, fill, isolate } from './messages/shared';

const site = () => sanitizeSiteData(structuredClone(meRaw) as unknown as SiteDataRaw);
const OTHER = LOCALES.filter((code): code is Exclude<Locale, 'en'> => code !== 'en');
const en = getMessages('en');

test('the English catalog says exactly what the forms and labels said before they were translated', () => {
  assert.equal(en.credentials.typeCertificate, typeLabel('certificate'));
  assert.equal(en.credentials.typeCourse, typeLabel('course'));
  assert.equal(en.credentials.typeExamPrep, typeLabel('exam-prep'));
  assert.equal(en.contact.topicProject, TOPIC_LABELS.project);
  assert.equal(en.contact.topicRole, TOPIC_LABELS.role);
  assert.equal(en.contact.topicEvaluation, TOPIC_LABELS.evaluation);
  assert.equal(en.contact.topicOther, TOPIC_LABELS.other);
  for (const [status, label] of Object.entries(STATUS_LABELS)) {
    assert.equal((en.status as Record<string, string>)[status], label, status);
  }
});

test('every contact validation message has a catalog key, and the key holds the same English text', () => {
  const keyed = (en.contact as Record<string, string>);
  for (const message of Object.values(CONTACT_MESSAGES)) {
    const key = contactErrorKey(message);
    assert.ok(key, `no catalog key for: ${message}`);
    assert.equal(fill(keyed[key], { min: 20 }), message);
  }
  assert.equal(contactErrorKey('Something the server made up'), undefined);
});

test('the real validator only ever produces messages the form can translate', () => {
  const found = validateFields({ name: '', email: 'nope', topic: 'x', message: 'short' });
  assert.equal(Object.keys(found).length, 4);
  for (const message of Object.values(found)) assert.ok(contactErrorKey(message), message);
});

test('the client catalog carries the contact form, the work list and the status names', () => {
  for (const code of LOCALES) {
    const client = clientMessages(getMessages(code));
    assert.ok(client.contact.send.length > 0 && client.work.showing.includes('{shown}') && client.status.live.length > 0, code);
  }
});

test('the plural forms of the rate-limit notice and the sent message keep their placeholders in every language', () => {
  for (const code of LOCALES) {
    const c = getMessages(code).contact;
    assert.ok(c.rateLimitedOne.includes('{minutes}') && c.rateLimitedMany.includes('{minutes}'), code);
    assert.ok(c.sentBody.includes('{name}') && c.sentBody.includes('{email}'), code);
    assert.ok(c.errMessageTooShort.includes('{min}'), code);
  }
});

test('isolate wraps visitor text so it keeps its own direction, and fill keeps numbers left to right', () => {
  assert.equal(isolate('Ali'), '⁨Ali⁩');
  assert.equal(fill('{count} left', { count: 12 }, true), '⁦12⁩ left');
  assert.equal(fill('{count} left', { count: 12 }), '12 left');
});

test('localizeCard leaves English cards alone and gives other languages their own words', () => {
  const cards = sortProjects(site().projects).map(toCard);
  const first = cards[0];
  assert.equal(localizeCard(first, 'en'), first);
  for (const code of OTHER) {
    const card = localizeCard(first, code);
    assert.equal(card.shown?.category.text, glossaryOf(code)[first.category], code);
    assert.equal(card.shown?.tagline.text, glossaryOf(code)[first.tagline], code);
    assert.ok(card.extra && card.extra.includes(card.shown!.category.text), code);
  }
});

test('search finds a project by the words the page shows, and still by its English name and stack', () => {
  const cards = sortProjects(site().projects).map(toCard);
  for (const code of OTHER) {
    const localized = cards.map((card) => localizeCard(card, code));
    const none = { category: ALL, status: ALL, query: '' };
    assert.equal(filterProjects(localized, none).length, 24);
    const word = localized[0].shown!.category.text.split(/\s+/)[0];
    assert.ok(filterProjects(localized, { ...none, query: word }).length >= 1, `${code}: ${word}`);
    assert.ok(filterProjects(localized, { ...none, query: 'Stripe' }).length >= 1, code);
    assert.ok(filterProjects(localized, { ...none, query: 'lumen' }).some((card) => card.id === 'lumen'), code);
    // The category filter still uses the English name, so it works in every language.
    const english = localized[0].category;
    assert.ok(filterProjects(localized, { ...none, category: english }).length >= 1, code);
  }
});

test('every category has a label in every other language', () => {
  const cards = sortProjects(site().projects).map(toCard);
  for (const code of OTHER) {
    const labels = categoryLabels(cards, code);
    assert.equal(Object.keys(labels).length, new Set(cards.map((c) => c.category)).size, code);
    for (const label of Object.values(labels)) assert.deepEqual(label.attrs, {}, `${code}: ${label.text}`);
  }
});
