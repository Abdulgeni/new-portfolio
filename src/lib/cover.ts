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

/**
 * Every project has its own scene on its card and case study. A scene is a small animated picture
 * that shows what the project does, not a generic icon for its category.
 */
export const COVER_SCENES = [
  'distill',
  'chat',
  'gem',
  'hub',
  'notify',
  'pay',
  'sync',
  'voice',
  'scan',
  'rings',
  'cubes',
  'tree',
  'hook',
  'eye',
  'loop',
  'bell',
  'diff',
  'plug',
  'extract',
  'support',
  'docs',
  'multi',
  'mail',
  'calendar',
] as const;
export type CoverScene = (typeof COVER_SCENES)[number];

const SCENE_BY_PROJECT: Record<string, CoverScene> = {
  lumen: 'distill',
  'chat-widget': 'chat',
  'al-usra-gemstone': 'gem',
  opsflow: 'hub',
  'opsflow-mobile': 'notify',
  'halal-market': 'pay',
  'field-app': 'sync',
  'ai-assistant': 'voice',
  'invoice-scanner': 'scan',
  bastion: 'rings',
  kubeguard: 'cubes',
  aegis: 'tree',
  phishguard: 'hook',
  argus: 'eye',
  'agentic-rag': 'loop',
  vulnalert: 'bell',
  'pr-review-bot': 'diff',
  'invoice-extractor-mcp': 'plug',
  'invoice-extractor': 'extract',
  'support-bot': 'support',
  'multidoc-rag': 'docs',
  'multimodal-rag': 'multi',
  'email-automation': 'mail',
  'social-automation': 'calendar',
};

const SCENE_BY_CATEGORY: Record<string, CoverScene> = {
  'Full-stack SaaS': 'distill',
  'Team platform': 'hub',
  RAG: 'docs',
  AI: 'extract',
  Security: 'rings',
  Mobile: 'sync',
  Web: 'gem',
  'AI agents': 'loop',
  Automation: 'mail',
};

/** The scene for a project: its own, or the one for its category when it is new. */
export function coverScene(id: string, category: string): CoverScene {
  if (hasOwn(SCENE_BY_PROJECT, id)) return SCENE_BY_PROJECT[id];
  if (hasOwn(SCENE_BY_CATEGORY, category)) return SCENE_BY_CATEGORY[category];
  return 'distill';
}

export function hasOwnScene(id: string): boolean {
  return hasOwn(SCENE_BY_PROJECT, id);
}

// A plain lookup would also "find" names like constructor or toString.
function hasOwn(table: Record<string, CoverScene>, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(table, key);
}
