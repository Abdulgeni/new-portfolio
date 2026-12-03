import test from 'node:test';
import assert from 'node:assert/strict';
import { sendEmail } from './email';
import { askGemini } from './gemini';

function fake(reply: unknown, capture?: { url?: string; init?: { headers: Record<string, string>; body: string } }): typeof fetch {
  return (async (url: string, init: { headers: Record<string, string>; body: string }) => {
    if (capture) { capture.url = url; capture.init = init; }
    if (reply instanceof Error) throw reply;
    return reply as Response;
  }) as unknown as typeof fetch;
}

test('sendEmail posts the right JSON to Resend with the key in the header only', async () => {
  const seen: { url?: string; init?: { headers: Record<string, string>; body: string } } = {};
  const result = await sendEmail({
    apiKey: 'RESEND_SECRET', from: 'Portfolio <a@b.c>', to: 'me@x.y', replyTo: 'visitor@x.y',
    subject: 'Hi', text: 'Body', fetchImpl: fake({ ok: true } as Response, seen),
  });
  assert.deepEqual(result, { ok: true });
  assert.equal(seen.url, 'https://api.resend.com/emails');
  assert.equal(seen.init!.headers.Authorization, 'Bearer RESEND_SECRET');
  assert.deepEqual(JSON.parse(seen.init!.body), { from: 'Portfolio <a@b.c>', to: ['me@x.y'], reply_to: 'visitor@x.y', subject: 'Hi', text: 'Body' });
  assert.ok(!seen.init!.body.includes('RESEND_SECRET'));
});

test('sendEmail reports failures instead of throwing', async () => {
  const base = { apiKey: 'k', from: 'f', to: 't', replyTo: 'r', subject: 's', text: 'x' };
  assert.deepEqual(await sendEmail({ ...base, fetchImpl: fake({ ok: false, status: 422 } as Response) }), { ok: false, status: 422 });
  assert.deepEqual(await sendEmail({ ...base, fetchImpl: fake(new Error('offline')) }), { ok: false, status: 0 });
});

const gem = { apiKey: 'GEM_SECRET', model: 'some-model-1.0', system: 'RULES', question: 'Q?' };

test('askGemini keeps the rules and the visitor text in separate places', async () => {
  const seen: { url?: string; init?: { headers: Record<string, string>; body: string } } = {};
  const result = await askGemini({
    ...gem,
    fetchImpl: fake({ ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: 'Hello ' }, { text: 'world' }] } }] }) } as Response, seen),
  });
  assert.deepEqual(result, { ok: true, text: 'Hello world' });
  assert.equal(seen.url, 'https://generativelanguage.googleapis.com/v1beta/models/some-model-1.0:generateContent');
  assert.equal(seen.init!.headers['x-goog-api-key'], 'GEM_SECRET');
  assert.ok(!seen.url!.includes('GEM_SECRET'), 'the key is never in the address');
  const body = JSON.parse(seen.init!.body);
  assert.equal(body.systemInstruction.parts[0].text, 'RULES');
  assert.equal(body.contents[0].parts[0].text, 'Q?');
  assert.ok(!JSON.stringify(body.contents).includes('RULES'));
  assert.ok(body.generationConfig.maxOutputTokens <= 400);
});

test('askGemini rejects an unsafe model name before any request is made', async () => {
  let called = false;
  const fetchImpl = (async () => { called = true; return { ok: true } as Response; }) as unknown as typeof fetch;
  for (const model of ['', '../admin', 'a b', 'x?alpha=1', 'm:generateContent/../x']) {
    assert.deepEqual(await askGemini({ ...gem, model, fetchImpl }), { ok: false, reason: 'bad_model' }, model);
  }
  assert.equal(called, false);
});

test('askGemini maps every failure to a plain reason', async () => {
  assert.deepEqual(await askGemini({ ...gem, fetchImpl: fake({ ok: false, status: 429 } as Response) }), { ok: false, reason: 'http' });
  assert.deepEqual(await askGemini({ ...gem, fetchImpl: fake({ ok: true, json: async () => ({ promptFeedback: { blockReason: 'SAFETY' } }) } as Response) }), { ok: false, reason: 'blocked' });
  assert.deepEqual(await askGemini({ ...gem, fetchImpl: fake({ ok: true, json: async () => ({ candidates: [] }) } as Response) }), { ok: false, reason: 'empty' });
  assert.deepEqual(await askGemini({ ...gem, fetchImpl: fake({ ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: '   ' }] } }] }) } as Response) }), { ok: false, reason: 'empty' });
  assert.deepEqual(await askGemini({ ...gem, fetchImpl: fake(new Error('offline')) }), { ok: false, reason: 'network' });
  assert.deepEqual(await askGemini({ ...gem, fetchImpl: fake({ ok: true, json: async () => { throw new Error('bad json'); } } as unknown as Response) }), { ok: false, reason: 'network' });
});
