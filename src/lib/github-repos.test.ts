import test from 'node:test';
import assert from 'node:assert/strict';
import { buildLive, fetchGitHubLive, parseProfile, parseRepos } from './github-repos';

function repo(name: string, extra: Record<string, unknown> = {}) {
  return {
    name,
    fork: false,
    archived: false,
    private: false,
    description: `${name} description`,
    language: 'TypeScript',
    stargazers_count: 1,
    pushed_at: '2026-05-01T10:00:00Z',
    ...extra,
  };
}

interface FetchInit {
  headers: Record<string, string>;
  next: { revalidate: number };
}

function response(body: unknown, ok = true): Response {
  return { ok, json: async () => body } as unknown as Response;
}

test('parseProfile reads followers and repository count, and rejects anything else', () => {
  assert.deepEqual(parseProfile({ followers: 9, public_repos: 44, login: 'x' }), { followers: 9, publicRepos: 44 });
  for (const bad of [null, 'x', 42, [], {}, { followers: 1 }, { public_repos: 1 }, { followers: -1, public_repos: 1 }, { followers: 1.5, public_repos: 1 }, { followers: '1', public_repos: 1 }]) {
    assert.equal(parseProfile(bad), null, JSON.stringify(bad));
  }
});

test('parseRepos keeps own, public, active repositories and builds the address itself', () => {
  const parsed = parseRepos(
    [
      repo('lumen', { html_url: 'https://evil.example/x' }),
      repo('forked', { fork: true }),
      repo('old', { archived: true }),
      repo('hidden', { private: true }),
      repo('Abdulgeni'),
      repo('bad name!'),
      repo('no-date', { pushed_at: 'yesterday' }),
      repo('bad-stars', { stargazers_count: -2 }),
      null,
      'text',
    ],
    'Abdulgeni',
  );
  assert.deepEqual(parsed.map((r) => r.name), ['lumen']);
  assert.equal(parsed[0].url, 'https://github.com/Abdulgeni/lumen');
  assert.equal(parsed[0].pushedAt, '2026-05-01');
  assert.deepEqual(parseRepos({ not: 'a list' }, 'Abdulgeni'), []);
});

test('descriptions and languages are cleaned and bounded', () => {
  const [one] = parseRepos(
    [repo('x', { description: `  Line one\n\u202Eevil\u202C   ${'a'.repeat(300)}  `, language: null })],
    'Abdulgeni',
  );
  assert.ok(one.description);
  assert.ok(!/[\u202A-\u202E\n]/.test(one.description));
  assert.ok(one.description.length <= 160);
  assert.equal(one.language, null);
  const [two] = parseRepos([repo('y', { description: '   ' })], 'Abdulgeni');
  assert.equal(two.description, null);
});

test('buildLive sums stars, ranks languages and orders the newest push first', () => {
  const repos = parseRepos(
    [
      repo('a', { language: 'Python', stargazers_count: 3, pushed_at: '2026-01-01T00:00:00Z' }),
      repo('b', { language: 'TypeScript', stargazers_count: 2, pushed_at: '2026-03-01T00:00:00Z' }),
      repo('c', { language: 'Python', stargazers_count: 0, pushed_at: '2026-02-01T00:00:00Z' }),
      repo('d', { language: null, stargazers_count: 1, pushed_at: '2026-03-01T00:00:00Z' }),
    ],
    'Abdulgeni',
  );
  const live = buildLive('Abdulgeni', { followers: 7, publicRepos: 44 }, repos, 3);
  assert.equal(live.stars, 6);
  assert.equal(live.followers, 7);
  assert.equal(live.profileUrl, 'https://github.com/Abdulgeni');
  assert.deepEqual(live.languages, [
    { name: 'Python', count: 2 },
    { name: 'TypeScript', count: 1 },
  ]);
  assert.deepEqual(live.recent.map((r) => r.name), ['b', 'd', 'c']);
  assert.equal(live.complete, true);
});

test('buildLive says when one page of repositories is not the whole account', () => {
  const repos = parseRepos([repo('a')], 'Abdulgeni');
  assert.equal(buildLive('Abdulgeni', { followers: 1, publicRepos: 101 }, repos).complete, false);
  assert.equal(buildLive('Abdulgeni', { followers: 1, publicRepos: 100 }, repos).complete, true);
});

test('fetchGitHubLive asks only api.github.com, with the token in the header only', async () => {
  const seen: Array<{ url: string; init: FetchInit }> = [];
  const live = await fetchGitHubLive({
    username: 'Abdulgeni',
    token: 'secret-token',
    fetchImpl: (async (url: string, init: FetchInit) => {
      seen.push({ url, init });
      return url.includes('/repos') ? response([repo('lumen'), repo('kubeguard')]) : response({ followers: 5, public_repos: 44 });
    }) as unknown as typeof fetch,
  });
  assert.equal(live?.recent.length, 2);
  assert.equal(live?.publicRepos, 44);
  assert.equal(seen.length, 2);
  for (const { url, init } of seen) {
    assert.ok(url.startsWith('https://api.github.com/users/Abdulgeni'));
    assert.equal(init.headers.Authorization, 'Bearer secret-token');
    assert.equal(init.next.revalidate, 3600);
    assert.ok(!url.includes('secret-token'));
  }
  assert.ok(seen.some((s) => s.url.includes('per_page=100&sort=pushed')));
});

test('fetchGitHubLive sends no token header when none is given', async () => {
  let header: unknown = 'unset';
  await fetchGitHubLive({
    username: 'Abdulgeni',
    fetchImpl: (async (url: string, init: FetchInit) => {
      header = init.headers.Authorization;
      return url.includes('/repos') ? response([repo('a')]) : response({ followers: 1, public_repos: 1 });
    }) as unknown as typeof fetch,
  });
  assert.equal(header, undefined);
});

test('fetchGitHubLive returns null instead of throwing on any failure', async () => {
  const good = (url: string) => (url.includes('/repos') ? response([repo('a')]) : response({ followers: 1, public_repos: 1 }));
  const cases: Array<[string, typeof fetch]> = [
    ['network error', (async () => { throw new Error('offline'); }) as unknown as typeof fetch],
    ['http error', (async () => response({}, false)) as unknown as typeof fetch],
    ['repos fail', (async (url: string) => (url.includes('/repos') ? response({}, false) : response({ followers: 1, public_repos: 1 }))) as unknown as typeof fetch],
    ['profile fails', (async (url: string) => (url.includes('/repos') ? response([repo('a')]) : response({}, false))) as unknown as typeof fetch],
    ['not a list', (async (url: string) => (url.includes('/repos') ? response({ message: 'x' }) : response({ followers: 1, public_repos: 1 }))) as unknown as typeof fetch],
    ['only forks', (async (url: string) => (url.includes('/repos') ? response([repo('a', { fork: true })]) : response({ followers: 1, public_repos: 1 }))) as unknown as typeof fetch],
    ['bad json', (async () => ({ ok: true, json: async () => { throw new Error('bad'); } })) as unknown as typeof fetch],
  ];
  for (const [label, impl] of cases) {
    assert.equal(await fetchGitHubLive({ username: 'Abdulgeni', fetchImpl: impl }), null, label);
  }
  assert.ok(await fetchGitHubLive({ username: 'Abdulgeni', fetchImpl: (async (url: string) => good(url)) as unknown as typeof fetch }));
});

test('fetchGitHubLive refuses a user name that is not a plain GitHub login', async () => {
  let calls = 0;
  const fetchImpl = (async () => {
    calls += 1;
    return response({});
  }) as unknown as typeof fetch;
  for (const bad of ['', 'a/b', '../x', 'x?y=1', 'a b', '-x', 'x'.repeat(40)]) {
    assert.equal(await fetchGitHubLive({ username: bad, fetchImpl }), null, bad);
  }
  assert.equal(calls, 0);
});
