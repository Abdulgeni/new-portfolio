import test from 'node:test';
import assert from 'node:assert/strict';
import { fetchGitHubStats, parseGitHubUser } from './github';

const ENDPOINT = 'https://api.github.com/users/Abdulgeni';

function response(body: unknown, ok = true): Response {
  return { ok, json: async () => body } as unknown as Response;
}

test('parseGitHubUser accepts a normal response and ignores everything else in it', () => {
  assert.deepEqual(parseGitHubUser({ public_repos: 44, followers: 9, login: 'x' }), { publicRepos: 44 });
  assert.deepEqual(parseGitHubUser({ public_repos: 0 }), { publicRepos: 0 });
});

test('parseGitHubUser rejects anything unexpected', () => {
  for (const bad of [null, undefined, 'x', 42, [], {}, { public_repos: '44' }, { public_repos: -1 }, { public_repos: 1.5 }, { public_repos: 1e9 }, { public_repos: NaN }]) {
    assert.equal(parseGitHubUser(bad), null, JSON.stringify(bad));
  }
});

test('fetchGitHubStats returns the live count and sends the right request', async () => {
  let seenUrl = '';
  let seenInit: RequestInit & { next?: { revalidate?: number }; headers?: Record<string, string> } = {};
  const stats = await fetchGitHubStats({
    endpoint: ENDPOINT,
    fetchImpl: (async (url: string, init: RequestInit & { next?: { revalidate?: number }; headers?: Record<string, string> }) => {
      seenUrl = url;
      seenInit = init;
      return response({ public_repos: 46 });
    }) as unknown as typeof fetch,
  });
  assert.deepEqual(stats, { publicRepos: 46 });
  assert.equal(seenUrl, ENDPOINT);
  assert.equal(seenInit.headers?.Accept, 'application/vnd.github+json');
  assert.equal(seenInit.headers?.Authorization, undefined);
  assert.equal(seenInit.next?.revalidate, 3600);
  assert.ok(seenInit.signal, 'a timeout signal is attached');
});

test('fetchGitHubStats adds the token only when one is given', async () => {
  let auth: string | undefined;
  await fetchGitHubStats({
    endpoint: ENDPOINT,
    token: 'secret',
    fetchImpl: (async (_u: string, init: { headers?: Record<string, string> }) => {
      auth = init.headers?.Authorization;
      return response({ public_repos: 1 });
    }) as unknown as typeof fetch,
  });
  assert.equal(auth, 'Bearer secret');
});

test('fetchGitHubStats returns null instead of throwing on any failure', async () => {
  const failing: Array<typeof fetch> = [
    (async () => response({}, false)) as unknown as typeof fetch,
    (async () => response({ message: 'rate limited' })) as unknown as typeof fetch,
    (async () => {
      throw new Error('network down');
    }) as unknown as typeof fetch,
    (async () => ({ ok: true, json: async () => { throw new Error('bad json'); } })) as unknown as typeof fetch,
  ];
  for (const fetchImpl of failing) {
    assert.equal(await fetchGitHubStats({ endpoint: ENDPOINT, fetchImpl }), null);
  }
});

test('fetchGitHubStats only talks to the GitHub API over https', async () => {
  let called = false;
  const fetchImpl = (async () => {
    called = true;
    return response({ public_repos: 5 });
  }) as unknown as typeof fetch;
  for (const endpoint of ['http://api.github.com/users/x', 'https://evil.example/users/x', 'not a url']) {
    assert.equal(await fetchGitHubStats({ endpoint, fetchImpl }), null, endpoint);
  }
  assert.equal(called, false);
});
