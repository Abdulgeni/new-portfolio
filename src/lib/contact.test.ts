import test from 'node:test';
import assert from 'node:assert/strict';
import { CONTACT_LIMITS, TOPIC_LABELS, buildEmail, buildMailto, isBot, parseContact, sanitizeHeaderText } from './contact';
import { validateFields } from './contact-rules';

const valid = {
  name: '  Ada Lovelace ',
  email: ' ada@example.com ',
  topic: 'project',
  message: 'I would like help building a retrieval assistant for our support team.',
  website: '',
  elapsedMs: 12_000,
};

test('a good message parses and is trimmed', () => {
  const result = parseContact(valid);
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.data.name, 'Ada Lovelace');
    assert.equal(result.data.email, 'ada@example.com');
    assert.equal(result.data.topic, 'project');
  }
});

test('every bad field gets its own clear message', () => {
  const cases: Array<[Record<string, unknown>, string]> = [
    [{ ...valid, name: '   ' }, 'name'],
    [{ ...valid, email: 'not-an-email' }, 'email'],
    [{ ...valid, email: 'a@b' }, 'email'],
    [{ ...valid, message: 'too short' }, 'message'],
    [{ ...valid, message: 'x'.repeat(CONTACT_LIMITS.messageMax + 1) }, 'message'],
    [{ ...valid, name: 'n'.repeat(CONTACT_LIMITS.nameMax + 1) }, 'name'],
    [{ ...valid, topic: 'free money' }, 'topic'],
    [{ ...valid, elapsedMs: -1 }, 'elapsedMs'],
  ];
  for (const [input, field] of cases) {
    const result = parseContact(input);
    assert.equal(result.ok, false, field);
    if (!result.ok) assert.ok(result.errors[field], `${field}: ${JSON.stringify(result.errors)}`);
  }
});

test('missing or non-object input is rejected, not crashed on', () => {
  for (const input of [null, undefined, 'x', 42, [], {}]) {
    const result = parseContact(input);
    assert.equal(result.ok, false);
  }
});

test('control characters are stripped but line breaks stay', () => {
  const result = parseContact({ ...valid, message: 'Line one\r\nLine two with a bell\u0007 and enough text to pass.' });
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.data.message.includes('\u0007'), false);
    assert.equal(result.data.message.includes('\r'), false);
    assert.ok(result.data.message.includes('\n'));
  }
});

test('bots are caught by the hidden field or by being too fast', () => {
  const ok = parseContact(valid);
  assert.ok(ok.ok);
  if (!ok.ok) return;
  assert.equal(isBot(ok.data), false);
  assert.equal(isBot({ ...ok.data, website: 'http://spam.example' }), true);
  assert.equal(isBot({ ...ok.data, elapsedMs: 400 }), true);
  assert.equal(isBot({ ...ok.data, elapsedMs: CONTACT_LIMITS.minElapsedMs }), false);
});

test('header text can never carry a line break', () => {
  assert.equal(sanitizeHeaderText('Hello\r\nBcc: evil@example.com'), 'Hello Bcc: evil@example.com');
  const parsed = parseContact({ ...valid, name: 'Eve\r\nBcc: x@y.z' });
  assert.ok(parsed.ok);
  if (parsed.ok) assert.equal(/[\r\n]/.test(buildEmail(parsed.data).subject), false);
});

test('the email has the sender, topic and message, and a bounded subject', () => {
  const parsed = parseContact(valid);
  assert.ok(parsed.ok);
  if (!parsed.ok) return;
  const email = buildEmail(parsed.data);
  assert.ok(email.subject.startsWith('[Portfolio] A freelance or contract project from Ada Lovelace'));
  assert.ok(email.text.includes('ada@example.com') && email.text.includes('retrieval assistant'));
  assert.ok(email.subject.length <= 150);
  assert.equal(Object.keys(TOPIC_LABELS).length, 4);
});

test('the fallback mailto link is encoded and keeps what the visitor wrote', () => {
  const link = buildMailto('me@example.com', { name: 'Ada & Co', topic: 'role', message: 'Hello there?\nSecond line & more' });
  assert.ok(link.startsWith('mailto:me@example.com?subject='));
  assert.ok(link.includes(encodeURIComponent('Hello there?\nSecond line & more')));
  assert.equal(link.includes(' '), false);
  assert.ok(decodeURIComponent(link).includes('A full-time remote role from Ada & Co'));
  assert.ok(buildMailto('me@example.com', {}).includes('subject='));
  assert.ok(decodeURIComponent(buildMailto('m@e.c', { message: 'x'.repeat(5000) })).length < 2200);
});

test('the browser form and the server give the same message for the same mistake', () => {
  const samples: Array<Record<string, unknown>> = [
    { ...valid, name: '   ' },
    { ...valid, name: 'n'.repeat(CONTACT_LIMITS.nameMax + 1) },
    { ...valid, email: 'not-an-email' },
    { ...valid, email: 'a@b' },
    { ...valid, email: 'x'.repeat(250) + '@e.com' },
    { ...valid, topic: 'free money' },
    { ...valid, message: 'too short' },
    { ...valid, message: 'x'.repeat(CONTACT_LIMITS.messageMax + 1) },
    { ...valid, name: '', email: 'bad', message: '' },
  ];
  for (const sample of samples) {
    const server = parseContact(sample);
    const browser = validateFields({
      name: String(sample.name),
      email: String(sample.email),
      topic: String(sample.topic),
      message: String(sample.message),
    });
    assert.equal(server.ok, false);
    if (!server.ok) {
      const serverFields = Object.fromEntries(Object.entries(server.errors).filter(([k]) => k !== 'elapsedMs'));
      assert.deepEqual(browser, serverFields, JSON.stringify(sample).slice(0, 80));
    }
  }
  assert.deepEqual(validateFields({ name: 'Ada', email: 'ada@example.com', topic: 'role', message: 'x'.repeat(30) }), {});
});
