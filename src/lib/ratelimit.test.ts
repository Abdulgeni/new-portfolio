import test from 'node:test';
import assert from 'node:assert/strict';
import { clientIp, createLimiter, createMemoryLimiter, createUpstashLimiter, hashId } from './ratelimit';

test('memory limiter allows up to the limit, then blocks until the window ends', async () => {
  let now = 1_000_000;
  const limiter = createMemoryLimiter(() => now);
  const results = [];
  for (let i = 0; i < 4; i++) results.push(await limiter.consume('k', 3, 60));
  assert.deepEqual(results.map((r) => r.allowed), [true, true, true, false]);
  assert.deepEqual(results.map((r) => r.remaining), [2, 1, 0, 0]);
  assert.ok(results[3].retryAfterSeconds >= 1 && results[3].retryAfterSeconds <= 60);
  now += 61_000;
  assert.equal((await limiter.consume('k', 3, 60)).allowed, true, 'a new window starts fresh');
});

test('memory limiter keeps keys independent', async () => {
  const limiter = createMemoryLimiter(() => 5);
  await limiter.consume('a', 1, 60);
  assert.equal((await limiter.consume('a', 1, 60)).allowed, false);
  assert.equal((await limiter.consume('b', 1, 60)).allowed, true);
});

test('upstash limiter sends one authenticated pipeline and reads the count', async () => {
  let seen: { url: string; init: { headers: Record<string, string>; body: string } } | null = null;
  const limiter = createUpstashLimiter({
    url: 'https://example.upstash.io/',
    token: 'tok',
    now: () => 1_000_000_000,
    fetchImpl: (async (url: string, init: { headers: Record<string, string>; body: string }) => {
      seen = { url, init };
      return { ok: true, json: async () => [{ result: 2 }, { result: 1 }] } as Response;
    }) as unknown as typeof fetch,
  });
  const result = await limiter.consume('contact:abc', 3, 600);
  assert.equal(seen!.url, 'https://example.upstash.io/pipeline');
  assert.equal(seen!.init.headers.Authorization, 'Bearer tok');
  const commands = JSON.parse(seen!.init.body);
  assert.equal(commands[0][0], 'INCR');
  assert.match(commands[0][1], /^rl:contact:abc:\d+$/);
  assert.deepEqual(commands[1].slice(0, 1), ['EXPIRE']);
  assert.equal(commands[1][2], '600');
  assert.deepEqual({ allowed: result.allowed, remaining: result.remaining }, { allowed: true, remaining: 1 });
  const over = createUpstashLimiter({
    url: 'https://x.upstash.io', token: 't',
    fetchImpl: (async () => ({ ok: true, json: async () => [{ result: 4 }, { result: 1 }] }) as Response) as unknown as typeof fetch,
  });
  assert.equal((await over.consume('k', 3, 60)).allowed, false);
});

test('upstash limiter throws on a bad answer so the caller can fall back', async () => {
  for (const reply of [
    { ok: false, json: async () => ({}) },
    { ok: true, json: async () => [] },
    { ok: true, json: async () => [{ result: 'nope' }] },
  ]) {
    const limiter = createUpstashLimiter({ url: 'https://x.upstash.io', token: 't', fetchImpl: (async () => reply) as unknown as typeof fetch });
    await assert.rejects(() => limiter.consume('k', 1, 60));
  }
});

test('createLimiter uses memory without keys, and falls back to memory if Upstash fails', async () => {
  const noKeys = createLimiter({});
  assert.equal((await noKeys.consume('unique-a', 1, 60)).allowed, true);
  assert.equal((await noKeys.consume('unique-a', 1, 60)).allowed, false);

  const broken = createLimiter(
    { UPSTASH_REDIS_REST_URL: 'https://x.upstash.io', UPSTASH_REDIS_REST_TOKEN: 't' },
    (async () => { throw new Error('down'); }) as unknown as typeof fetch,
  );
  assert.equal((await broken.consume('unique-b', 1, 60)).allowed, true);
  assert.equal((await broken.consume('unique-b', 1, 60)).allowed, false, 'still limited while Upstash is down');
});

test('clientIp reads the platform headers and hashId never exposes the address', () => {
  assert.equal(clientIp(new Headers({ 'x-forwarded-for': '203.0.113.7, 10.0.0.1' })), '203.0.113.7');
  assert.equal(clientIp(new Headers({ 'x-real-ip': '198.51.100.2' })), '198.51.100.2');
  assert.equal(clientIp(new Headers()), 'unknown');
  const id = hashId('203.0.113.7');
  assert.match(id, /^[0-9a-f]{16}$/);
  assert.ok(!id.includes('203'));
  assert.equal(hashId('203.0.113.7'), id);
  assert.notEqual(hashId('203.0.113.8'), id);
});
