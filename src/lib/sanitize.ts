import type { SiteDataRaw } from './schema';

/** The data the website is allowed to see: no internal metadata, no hidden contact details. */
export type SiteData = Omit<SiteDataRaw, '_meta'>;

const MARKER = /\[VERIFY\]|PASTE_URL_HERE|\{\{[^}]*\}\}/;

export function resolveTokens(
  text: string,
  counts: { publicRepos: number; liveDeployments: number },
): string {
  return text
    .replaceAll('{{publicRepos}}', String(counts.publicRepos))
    .replaceAll('{{liveDeployments}}', String(counts.liveDeployments));
}

function mapStrings(value: unknown, fn: (s: string) => string): unknown {
  if (typeof value === 'string') return fn(value);
  if (Array.isArray(value)) return value.map((v) => mapStrings(v, fn));
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([k, v]) => [k, mapStrings(v, fn)]),
    );
  }
  return value;
}

/** Returns the path of every string that still holds a placeholder, marker or unresolved token. */
export function findUnresolved(value: unknown, path = ''): string[] {
  if (typeof value === 'string') return MARKER.test(value) ? [path || '(root)'] : [];
  if (Array.isArray(value)) return value.flatMap((v, i) => findUnresolved(v, `${path}[${i}]`));
  if (value && typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>).flatMap(([k, v]) =>
      findUnresolved(v, path ? `${path}.${k}` : k),
    );
  }
  return [];
}

/**
 * Turns validated raw data into publishable site data.
 * Fails loudly (at build time) instead of silently hiding a problem.
 * `overrides.publicRepos` lets live GitHub data replace the owner-confirmed count in text.
 */
export function sanitizeSiteData(
  raw: SiteDataRaw,
  overrides: { publicRepos?: number } = {},
): SiteData {
  const { _meta: internalOnly, ...rest } = raw;
  void internalOnly;

  // Text such as "{{publicRepos}} public repositories" uses the live count when one is given.
  const counts = {
    publicRepos: overrides.publicRepos ?? raw.verifiedCounts.publicRepos,
    liveDeployments: raw.verifiedCounts.liveDeployments,
  };
  const resolved = mapStrings(rest, (s) => resolveTokens(s, counts)) as SiteData;

  const result: SiteData = {
    ...resolved,
    contact: {
      ...resolved.contact,
      phone: resolved.contact.phoneShowOnSite ? resolved.contact.phone : null,
    },
  };

  const unresolved = findUnresolved(result);
  if (unresolved.length > 0) {
    throw new Error(`Unresolved placeholder or marker in: ${unresolved.join(', ')}`);
  }
  return result;
}
