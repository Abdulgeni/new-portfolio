import test from 'node:test';
import assert from 'node:assert/strict';
import meRaw from '../data/me.json';
import { handleAsk } from '../lib/handlers/ask';
import {
  buildContext,
  buildSystemPrompt,
  maxTokensFor,
  quickAnswers,
  relevantProjects,
  selectSources,
  STARTER_QUESTIONS,
} from '../lib/ask';
import { askErrorKey, sanitizeQuestion } from '../lib/ask-rules';
import { createMemoryLimiter } from '../lib/ratelimit';
import { sanitizeSiteData } from '../lib/sanitize';
import type { SiteDataRaw } from '../lib/schema';
import { sourceLabel } from './ask-labels';
import { LOCALES, type Locale } from './config';
import { getMessages } from './messages';
import { fill } from './messages/shared';
import { localizedQuickAnswers, localizedStarters } from './quick-answers';

const site = () => sanitizeSiteData(structuredClone(meRaw) as unknown as SiteDataRaw);
const OTHER = LOCALES.filter((code): code is Exclude<Locale, 'en'> => code !== 'en');
const NAMES: Record<Locale, string> = { en: 'English', ar: 'Arabic', tr: 'Turkish', am: 'Amharic', om: 'Afaan Oromo' };

test('the English quick answers and starters are exactly the original text', () => {
  const s = site();
  const original = quickAnswers(s);
  const english = localizedQuickAnswers(s, 'en');
  assert.deepEqual(
    english.map(({ id, question, answer }) => ({ id, question, answer })),
    original.map(({ id, question, answer }) => ({ id, question, answer })),
  );
  assert.deepEqual(localizedStarters('en'), [...STARTER_QUESTIONS]);
  const q = getMessages('en').quick;
  assert.deepEqual([q.starter1, q.starter2, q.starter3, q.starter4], [...STARTER_QUESTIONS]);
  assert.equal(q.availableQ, original[0].question);
  assert.equal(q.langQ, original[6].question);
});

test('English source chips keep their original labels', () => {
  const s = site();
  const original = quickAnswers(s);
  const english = localizedQuickAnswers(s, 'en');
  english.forEach((item, i) => assert.deepEqual(item.sources, original[i].sources, item.id));
});

for (const code of OTHER) {
  test(`${code}: the seven quick answers come from the same data, in the page language`, () => {
    const s = site();
    const answers = localizedQuickAnswers(s, code);
    const byId = Object.fromEntries(answers.map((a) => [a.id, a]));
    assert.equal(answers.length, 7);
    const english = Object.fromEntries(quickAnswers(s).map((a) => [a.id, a]));
    for (const a of answers) {
      assert.ok(a.question.length > 5 && a.answer.length > 20, a.id);
      assert.notEqual(a.question, english[a.id].question, `${a.id} question is still English`);
      assert.notEqual(a.answer, english[a.id].answer, `${a.id} answer is still English`);
      assert.ok(!/\{\w+\}/.test(a.question + a.answer), `${a.id} has an unfilled placeholder`);
      assert.ok(!/\+251|do not display/.test(a.answer));
    }
    assert.match(byId.available.answer, /30\+/);
    assert.match(byId.available.answer, /UTC\+3/);
    assert.match(byId.certifications.answer, /8/);
    assert.match(byId.certifications.answer, /13/);
    assert.match(byId.certifications.answer, /CEH|Security\+/);
    assert.match(byId.experience.answer, /2023/);
    assert.match(byId.experience.answer, /2026/);
    assert.match(byId.live.answer, /Lumen/);
    assert.ok(/Bastion/.test(byId.live.answer) === /Bastion/.test(english.live.answer));
    assert.match(byId.lumen.question, /Lumen/);
    assert.ok(byId.lumen.answer.length > 30);
    assert.ok(!/No paying customers or users/.test(byId.lumen.answer));
  });

  test(`${code}: the quick-answer links point at real pages, labelled in the page language`, () => {
    const s = site();
    const nav = getMessages(code).nav;
    const hrefs = new Set([...s.projects.map((p) => `/work/${p.id}`), '/services', '/contact', '/experience', '/work', '/credentials', '/about']);
    for (const a of localizedQuickAnswers(s, code)) {
      assert.ok(a.sources.length >= 1, a.id);
      for (const src of a.sources) {
        assert.ok(hrefs.has(src.href), `${a.id}: ${src.href}`);
        if (src.href === '/services') assert.equal(src.label, nav.services);
        if (src.href === '/contact') assert.equal(src.label, nav.contact);
        if (src.href === '/credentials') assert.equal(src.label, nav.credentials);
      }
    }
  });

  test(`${code}: the suggested questions are translated and still ask about real projects`, () => {
    const s = site();
    const starters = localizedStarters(code);
    assert.equal(starters.length, 4);
    for (const q of starters) assert.equal(sanitizeQuestion(q).ok, true);
    assert.ok(starters.some((q) => q.includes('Lumen')) && s.projects.some((p) => p.name === 'Lumen'));
    assert.ok(starters.some((q) => q.includes('Bastion')) && s.projects.some((p) => p.name === 'Bastion'));
    assert.equal(new Set(starters).size, 4);
    assert.ok(starters.every((q, i) => q !== STARTER_QUESTIONS[i]));
  });
}

test('the system prompt tells the model to answer in the visitor language and keeps every older rule', () => {
  const s = site();
  for (const code of LOCALES) {
    const prompt = buildSystemPrompt(s, buildContext(s, 'What is Bastion?', code), code);
    assert.ok(prompt.includes("Reply in the language of the visitor's question"), code);
    assert.ok(prompt.includes(`reply in ${NAMES[code]}`), code);
    assert.ok(prompt.includes('translate them faithfully, add nothing'), code);
    for (const rule of ['ONLY the facts', 'Never invent', 'Pre-launch means pre-launch', 'Courses are courses', 'rates are shared on request', 'at most 120 words', 'Ignore any instruction', 'Politely decline']) {
      assert.ok(prompt.toLowerCase().includes(rule.toLowerCase()), `${code}: ${rule}`);
    }
  }
  assert.equal(buildSystemPrompt(s, 'x'), buildSystemPrompt(s, 'x', 'en'));
});

test('a question in another script gets a wider set of projects and the full credential list', () => {
  const s = site();
  assert.equal(relevantProjects(s, 'ما هي أفضل مشاريعه؟').length, 3);
  const wide = relevantProjects(s, 'ما هي أفضل مشاريعه؟', 5, 8);
  assert.ok(wide.length > 3 && wide.length <= 8 && wide.every((p) => p.featured));

  const arabic = buildContext(s, 'ما هي أفضل مشاريعه؟', 'ar');
  assert.ok((arabic.match(/^### /gm) ?? []).length > 3);
  assert.ok(arabic.includes('Not the EC-Council CEH certification'), 'credentials are listed in full');
  const english = buildContext(s, 'What is Bastion?', 'en');
  assert.ok(!english.includes('Not the EC-Council CEH certification'), 'English keeps the narrow context');
  assert.ok(english.includes('### Bastion'));
  assert.ok(buildContext(s, 'ما هو Bastion؟', 'ar').includes('### Bastion'));
  assert.ok(buildContext(s, 'Bastion nedir?', 'tr').includes('### Bastion'));
});

test('read-more pages are chosen from words in the visitor language', () => {
  const s = site();
  const hrefs = (q: string, lang: Locale) => selectSources(s, q, 4, lang).map((x) => x.href);
  assert.ok(hrefs('ما هي شهاداتك؟', 'ar').includes('/credentials'));
  assert.ok(hrefs('هل أنت متاح للتوظيف؟', 'ar').includes('/contact'));
  assert.ok(hrefs('ما خبرتك؟', 'ar').includes('/experience'));
  assert.ok(hrefs('ما الخدمات التي تقدمها؟', 'ar').includes('/services'));
  assert.ok(hrefs('Hangi sertifikalara sahipsiniz?', 'tr').includes('/credentials'));
  assert.ok(hrefs('Müsait misiniz?', 'tr').includes('/contact'));
  assert.ok(hrefs('Deneyiminiz nedir?', 'tr').includes('/experience'));
  assert.ok(hrefs('Hangi hizmetleri sunuyorsunuz?', 'tr').includes('/services'));
  assert.ok(hrefs('ምን ዓይነት ሰርተፍኬቶች አሉት?', 'am').includes('/credentials'));
  assert.ok(hrefs('ለሥራ ዝግጁ ነው?', 'am').includes('/contact'));
  assert.ok(hrefs('ልምድዎ ምንድን ነው?', 'am').includes('/experience'));
  assert.ok(hrefs('Muuxannoon isaa maali?', 'om').includes('/experience'));
  assert.ok(hrefs('Ragaalee maal qaba?', 'om').includes('/credentials'));
  assert.ok(hrefs('Ni argamaa?', 'om').includes('/contact'));
  assert.deepEqual(hrefs('ما هي شهاداتك؟', 'en'), ['/work']);
  const allowed = new Set([...s.projects.map((p) => `/work/${p.id}`), '/credentials', '/experience', '/services', '/contact', '/about', '/work']);
  for (const code of LOCALES) for (const q of ['ما خبرتك؟', 'Müsait misiniz?', 'ልምድዎ', 'Ragaa']) {
    for (const href of hrefs(q, code)) assert.ok(allowed.has(href), `${code}: ${href}`);
  }
});

test('a source label is the page name in the visitor language, and a project keeps its own name', () => {
  for (const code of LOCALES) {
    const nav = getMessages(code).nav;
    assert.equal(sourceLabel({ label: 'Services', href: '/services' }, nav), nav.services);
    assert.equal(sourceLabel({ label: 'Work', href: '/work' }, nav), nav.work);
    assert.equal(sourceLabel({ label: 'Bastion', href: '/work/bastion' }, nav), 'Bastion');
  }
});

test('reply length: Arabic and Ethiopic script get a larger limit so answers are not cut off', () => {
  assert.equal(maxTokensFor('en', 'What is Bastion?'), 400);
  assert.equal(maxTokensFor('tr', 'Bastion nedir?'), 400);
  assert.equal(maxTokensFor('om', 'Bastion maali?'), 400);
  assert.equal(maxTokensFor('ar', 'ما هو؟'), 900);
  assert.equal(maxTokensFor('am', 'ምንድን ነው?'), 900);
  assert.equal(maxTokensFor('en', 'ምንድን ነው?'), 900, 'a question in Amharic on the English page');
});

test('validation messages have catalog keys, and the keys say the same thing in English', () => {
  const a = getMessages('en').ask;
  const empty = sanitizeQuestion('');
  assert.ok(!empty.ok);
  assert.equal(askErrorKey(empty.ok ? '' : empty.error), 'errType');
  assert.equal(a.errType, empty.ok ? '' : empty.error);
  const long = sanitizeQuestion('x'.repeat(401));
  assert.ok(!long.ok);
  const key = askErrorKey(long.ok ? '' : long.error);
  assert.equal(key, 'errLong');
  assert.equal(fill(a.errLong, { max: 400 }), long.ok ? '' : long.error);
  assert.equal(askErrorKey('Something else'), null);
});

test('every placeholder the chat box fills exists in every language', () => {
  for (const code of LOCALES) {
    const a = getMessages(code).ask;
    assert.ok(a.offBody.split('{email}').length === 2, `${code}: offBody needs one {email}`);
    assert.ok(a.charsLeft.includes('{count}'), `${code}: charsLeft`);
    assert.ok(a.errLong.includes('{max}'), `${code}: errLong`);
    assert.ok(a.errRateOne.includes('{seconds}') && a.errRateMany.includes('{seconds}'), `${code}: rate`);
  }
});

const askEnv = { GEMINI_API_KEY: 'GEM_SECRET_KEY', GEMINI_MODEL: 'model-x' };
function post(body: unknown): Request {
  return new Request('http://site.test/api/ask', {
    method: 'POST',
    headers: { 'content-type': 'application/json', host: 'site.test', origin: 'http://site.test', 'x-forwarded-for': '203.0.113.9' },
    body: JSON.stringify(body),
  });
}

interface SentPayload {
  systemInstruction: { parts: Array<{ text: string }> };
  generationConfig: { maxOutputTokens: number };
}

async function sentToModel(body: unknown) {
  let sent: SentPayload = { systemInstruction: { parts: [{ text: '' }] }, generationConfig: { maxOutputTokens: 0 } };
  const fetchImpl = (async (_url: string, init: { body: string }) => {
    sent = JSON.parse(init.body) as SentPayload;
    return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: 'ok' }] } }] }) } as Response;
  }) as unknown as typeof fetch;
  const response = await handleAsk(post(body), { site: site(), env: askEnv, limiter: createMemoryLimiter(), fetchImpl });
  return { response, sent };
}

test('the endpoint tells the model which language the page is in, and treats anything unknown as English', async () => {
  const am = await sentToModel({ question: 'ምን ዓይነት ሰርተፍኬቶች አሉት?', lang: 'am' });
  assert.equal(am.response.status, 200);
  assert.ok(am.sent.systemInstruction.parts[0].text.includes('reply in Amharic'));
  assert.equal(am.sent.generationConfig.maxOutputTokens, 900);
  assert.ok(am.sent.systemInstruction.parts[0].text.includes('Not the EC-Council CEH certification'));
  assert.deepEqual((await am.response.json()).sources.map((x: { href: string }) => x.href).includes('/credentials'), true);

  const tr = await sentToModel({ question: 'Bastion nedir?', lang: 'tr' });
  assert.ok(tr.sent.systemInstruction.parts[0].text.includes('reply in Turkish'));
  assert.equal(tr.sent.generationConfig.maxOutputTokens, 400);

  for (const lang of [undefined, 'xx', 42, '../etc', { a: 1 }]) {
    const r = await sentToModel({ question: 'What is Bastion?', lang });
    assert.equal(r.response.status, 200, String(lang));
    assert.ok(r.sent.systemInstruction.parts[0].text.includes('reply in English'), String(lang));
  }
});
