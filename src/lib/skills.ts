import type { SiteData } from './sanitize';

const SKIPPED_GROUPS = new Set(['Tools']);
const MAX_LENGTH = 28;

/** Short, unique skill names for the scrolling strip, taken from the verified skills data. */
export function marqueeSkills(site: SiteData): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const group of site.skills) {
    if (SKIPPED_GROUPS.has(group.group)) continue;
    for (const item of group.items) {
      const short = item.replace(/\s*\([^)]*\)\s*$/, '').trim();
      if (short.length === 0 || short.length > MAX_LENGTH || seen.has(short)) continue;
      seen.add(short);
      out.push(short);
    }
  }
  return out;
}
