export interface GitHubStats {
  publicRepos: number;
}

/** Reads only the one number the site uses. Anything unexpected returns null. */
export function parseGitHubUser(value: unknown): GitHubStats | null {
  if (!value || typeof value !== 'object') return null;
  const repos = (value as Record<string, unknown>).public_repos;
  if (typeof repos !== 'number' || !Number.isInteger(repos) || repos < 0 || repos > 100_000) {
    return null;
  }
  return { publicRepos: repos };
}

export interface FetchGitHubOptions {
  endpoint: string;
  token?: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  revalidateSeconds?: number;
}

/**
 * Fetches the live public repository count. It never throws: a slow, blocked or malformed
 * response returns null, and the caller falls back to the owner-confirmed number.
 */
export async function fetchGitHubStats(options: FetchGitHubOptions): Promise<GitHubStats | null> {
  const {
    endpoint,
    token,
    fetchImpl = fetch,
    timeoutMs = 5000,
    revalidateSeconds = 3600,
  } = options;

  try {
    const url = new URL(endpoint);
    if (url.protocol !== 'https:' || url.hostname !== 'api.github.com') return null;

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

    const response = await fetchImpl(url.toString(), init);
    if (!response.ok) return null;
    return parseGitHubUser(await response.json());
  } catch {
    return null;
  }
}
