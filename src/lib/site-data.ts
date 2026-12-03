import 'server-only';
import meRaw from '@/data/me.json';
import { fetchGitHubStats } from './github';
import { fetchGitHubLive, type GitHubLive } from './github-repos';
import { siteDataSchema, type SiteDataRaw } from './schema';
import { sanitizeSiteData, type SiteData } from './sanitize';
import { buildStats, type PublicStats } from './stats';

let rawCache: SiteDataRaw | null = null;
let siteCache: SiteData | null = null;

function getRawData(): SiteDataRaw {
  if (rawCache) return rawCache;

  const parsed = siteDataSchema.safeParse(meRaw);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `${issue.path.map(String).join('.')}: ${issue.message}`)
      .join('\n');
    throw new Error(`Invalid src/data/me.json:\n${issues}`);
  }

  rawCache = parsed.data;
  return rawCache;
}

/** Static site data, validated once and cached. Use this where no live numbers are needed. */
export function getSiteData(): SiteData {
  if (!siteCache) siteCache = sanitizeSiteData(getRawData());
  return siteCache;
}

/**
 * Site data plus numbers that prefer a live GitHub value.
 * If GitHub is unreachable it falls back to the owner-confirmed count and says so.
 */
/** Live GitHub numbers and recent repositories. Returns null when GitHub cannot be reached, so the section is hidden. */
export async function getLiveGitHub(): Promise<GitHubLive | null> {
  const raw = getRawData();
  return fetchGitHubLive({ username: raw.githubStats.username, token: process.env.GITHUB_TOKEN || undefined });
}

export async function getLiveSiteData(): Promise<{ site: SiteData; stats: PublicStats }> {
  const raw = getRawData();
  const github = await fetchGitHubStats({
    endpoint: raw.githubStats.endpoint,
    token: process.env.GITHUB_TOKEN || undefined,
  });

  const site = sanitizeSiteData(raw, github ? { publicRepos: github.publicRepos } : {});
  return { site, stats: buildStats(raw.verifiedCounts, github) };
}
