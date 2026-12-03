/** Picks and builds the generated artwork that stands in for screenshots on project pages. */
export const COVER_MOTIFS = ['layers', 'graph', 'shield', 'phone', 'browser', 'orbit', 'flow'] as const;
export type CoverMotif = (typeof COVER_MOTIFS)[number];

const BY_CATEGORY: Record<string, CoverMotif> = {
  'Full-stack SaaS': 'layers',
  'Team platform': 'layers',
  RAG: 'graph',
  AI: 'graph',
  Security: 'shield',
  Mobile: 'phone',
  Web: 'browser',
  'AI agents': 'orbit',
  Automation: 'flow',
};

export function isKnownCategory(category: string): boolean {
  return category in BY_CATEGORY;
}

export function coverMotif(category: string): CoverMotif {
  return BY_CATEGORY[category] ?? 'layers';
}

/** A small deterministic generator: the same project id always produces the same artwork. */
export function seededRandom(seed: string): () => number {
  let hash = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    hash = Math.imul(hash ^ seed.charCodeAt(i), 3432918353);
    hash = (hash << 13) | (hash >>> 19);
  }
  let state = hash >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
