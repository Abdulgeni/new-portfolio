import { en } from '@/i18n/messages/en';
import { fill } from '@/i18n/messages/shared';
import type { GitHubStats } from './github';

export interface PublicStats {
  publicRepos: number;
  liveDeployments: number;
  /** Where the repository count came from. */
  repoSource: 'github' | 'owner-confirmed';
  /** Date of the owner-confirmed numbers. */
  asOf: string;
}

export function buildStats(
  counts: { publicRepos: number; liveDeployments: number; asOf: string },
  github: GitHubStats | null,
): PublicStats {
  return {
    publicRepos: github ? github.publicRepos : counts.publicRepos,
    liveDeployments: counts.liveDeployments,
    repoSource: github ? 'github' : 'owner-confirmed',
    asOf: counts.asOf,
  };
}

/** A plain-language note that says exactly where each number comes from. */
export function statsCaption(
  stats: PublicStats,
  templates: { live: string; owner: string } = { live: en.home.captionLive, owner: en.home.captionOwner },
  rtl = false,
): string {
  return fill(stats.repoSource === 'github' ? templates.live : templates.owner, { date: stats.asOf }, rtl);
}
