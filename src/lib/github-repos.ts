/**
 * Live GitHub data for the portfolio: followers, stars, main languages and the repositories
 * pushed to most recently. Everything comes from GitHub's public API. Nothing here is typed in
 * by hand, and a failure returns null so the page hides the section instead of showing guesses.
 */

export interface GitHubRepo {
  name: string;
  url: string;
  description: string | null;
  language: string | null;
  stars: number;
  /** Date of the last push, as YYYY-MM-DD. */
  pushedAt: string;
}

export interface GitHubLive {
  profileUrl: string;
  followers: number;
  /** The public repository count GitHub reports for the account (forks included). */
  publicRepos: number;
  /** Stars across the account's own, non-fork, non-archived repositories. */
  stars: number;
  languages: Array<{ name: string; count: number }>;
  recent: GitHubRepo[];
  /** False when the account has more repositories than one API page returns, so totals would be partial. */
  complete: boolean;
}

const REPO_NAME = /^[A-Za-z0-9._-]{1,100}$/;
const USER_NAME = /^[A-Za-z0-9][A-Za-z0-9-]{0,38}$/;
const PUSHED_AT = /^\d{4}-\d{2}-\d{2}T/;
export const PAGE_SIZE = 100;

/** Replaces control characters and text-direction overrides with spaces. */
function stripUnsafe(text: string): string {
  let out = '';
  for (const char of text) {
    const code = char.codePointAt(0) ?? 0;
    const unsafe =
      code < 32 ||
      code === 127 ||
      code === 0x200e ||
      code === 0x200f ||
      (code >= 0x2028 && code <= 0x202e) ||
      (code >= 0x2066 && code <= 0x2069);
    out += unsafe ? ' ' : char;
  }
  return out;
}

function cleanText(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null;
  const text = stripUnsafe(value).replace(/\s+/g, ' ').trim();
  if (!text) return null;
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

function isCount(value: unknown, max: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= max;
}

/** Reads followers and the public repository count. Anything unexpected returns null. */
export function parseProfile(value: unknown): { followers: number; publicRepos: number } | null {
  if (!value || typeof value !== 'object') return null;
  const record = value as Record<string, unknown>;
  if (!isCount(record.followers, 100_000_000) || !isCount(record.public_repos, 100_000)) return null;
  return { followers: record.followers, publicRepos: record.public_repos };
}

/**
 * Keeps the account's own repositories. Forks, archived and private ones are left out, and so is
 * the profile README repository (the one named like the account). Bad entries are skipped.
 */
export function parseRepos(value: unknown, username: string): GitHubRepo[] {
  if (!Array.isArray(value)) return [];
  const repos: GitHubRepo[] = [];
  for (const item of value) {
    if (!item || typeof item !== 'object') continue;
    const record = item as Record<string, unknown>;
    if (record.fork === true || record.archived === true || record.private === true) continue;
    const name = record.name;
    if (typeof name !== 'string' || !REPO_NAME.test(name)) continue;
    if (name.toLowerCase() === username.toLowerCase()) continue;
    const pushed = record.pushed_at;
    if (typeof pushed !== 'string' || !PUSHED_AT.test(pushed)) continue;
    if (!isCount(record.stargazers_count, 10_000_000)) continue;
    repos.push({
      name,
      url: `https://github.com/${username}/${name}`,
      description: cleanText(record.description, 160),
      language: cleanText(record.language, 30),
      stars: record.stargazers_count,
      pushedAt: pushed.slice(0, 10),
    });
  }
  return repos;
}

/** Combines the profile and the repository list into what the page shows. */
export function buildLive(
  username: string,
  profile: { followers: number; publicRepos: number },
  repos: GitHubRepo[],
  limit = 6,
): GitHubLive {
  const counts = new Map<string, number>();
  for (const repo of repos) {
    if (repo.language) counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
  }
  const languages = [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, 5);

  const recent = [...repos]
    .sort((a, b) => (a.pushedAt < b.pushedAt ? 1 : a.pushedAt > b.pushedAt ? -1 : a.name.localeCompare(b.name)))
    .slice(0, limit);

  return {
    profileUrl: `https://github.com/${username}`,
    followers: profile.followers,
    publicRepos: profile.publicRepos,
    stars: repos.reduce((total, repo) => total + repo.stars, 0),
    languages,
    recent,
    complete: profile.publicRepos <= PAGE_SIZE,
  };
}

export interface FetchGitHubLiveOptions {
  username: string;
  token?: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  revalidateSeconds?: number;
  limit?: number;
}

/** Fetches the live GitHub data. It never throws: any failure returns null. */
export async function fetchGitHubLive(options: FetchGitHubLiveOptions): Promise<GitHubLive | null> {
  const { username, token, fetchImpl = fetch, timeoutMs = 6000, revalidateSeconds = 3600, limit = 6 } = options;
  if (!USER_NAME.test(username)) return null;

  try {
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'abdulgeni-portfolio',
    };
    if (token) headers.Authorization = `Bearer ${token}`;

    const init: RequestInit & { next?: { revalidate: number } } = {
      headers,
      signal: AbortSignal.timeout(timeoutMs),
      next: { revalidate: revalidateSeconds },
    };

    const base = `https://api.github.com/users/${username}`;
    const get = async (url: string): Promise<unknown> => {
      const response = await fetchImpl(url, init);
      return response.ok ? response.json() : null;
    };

    const [userJson, reposJson] = await Promise.all([
      get(base),
      get(`${base}/repos?per_page=${PAGE_SIZE}&sort=pushed&type=owner`),
    ]);

    const profile = parseProfile(userJson);
    if (!profile || !Array.isArray(reposJson)) return null;

    const repos = parseRepos(reposJson, username);
    if (repos.length === 0) return null;
    return buildLive(username, profile, repos, limit);
  } catch {
    return null;
  }
}
