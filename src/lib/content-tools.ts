import type { Glossary } from '../i18n/glossary/types';

/** Every run of digits in a text, in order. */
export function numbersOf(text: string): string[] {
  return text.match(/\d+/g) ?? [];
}

/** The text with every number replaced, so "50 repos" and "52 repos" have the same shape. */
export function digitShape(text: string): string {
  return text.replace(/\d+/g, '#');
}

/**
 * Carries a translation over to a sentence whose only change is its numbers. Returns null when that
 * cannot be done with certainty, in which case a person has to translate the sentence again.
 */
export function remapNumbers(oldEnglish: string, newEnglish: string, translated: string): string | null {
  const before = numbersOf(oldEnglish);
  const after = numbersOf(newEnglish);
  if (before.length !== after.length) return null;
  const map = new Map<string, string>();
  for (let i = 0; i < before.length; i += 1) {
    const from = before[i];
    const to = after[i];
    if (from === undefined || to === undefined) return null;
    const known = map.get(from);
    if (known !== undefined && known !== to) return null;
    map.set(from, to);
  }
  const result = translated.replace(/\d+/g, (n) => map.get(n) ?? n);
  const got = [...numbersOf(result)].sort();
  const want = [...after].sort();
  return got.length === want.length && got.every((n, i) => n === want[i]) ? result : null;
}

/** How alike two sentences are, from 0 to 1, by the words they share. */
export function similarity(a: string, b: string): number {
  const words = (t: string) => new Set(t.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []);
  const x = words(a);
  const y = words(b);
  if (x.size === 0 || y.size === 0) return 0;
  let shared = 0;
  for (const w of x) if (y.has(w)) shared += 1;
  return (2 * shared) / (x.size + y.size);
}

export interface Rename {
  from: string;
  to: string;
  value: string;
}

export interface PreviousWording {
  previousEnglish: string;
  previousTranslation: string;
}

export interface GlossaryPlan {
  /** Sentences that only changed their numbers: the old entry moves to the new text on its own. */
  renames: Rename[];
  /** New English text with no translation yet. */
  missing: string[];
  /** Glossary keys that no longer match any text in me.json. */
  stale: string[];
  /** For a missing sentence, the old entry that looks like its earlier wording. */
  hints: Record<string, PreviousWording>;
}

const group = (texts: readonly string[]): Map<string, string[]> => {
  const out = new Map<string, string[]>();
  for (const text of texts) {
    const shape = digitShape(text);
    out.set(shape, [...(out.get(shape) ?? []), text]);
  }
  return out;
};

/** Compares the site text with one glossary and says what changed and what can be fixed automatically. */
export function planGlossary(sources: readonly string[], glossary: Glossary): GlossaryPlan {
  const known = new Set(sources);
  let missing = sources.filter((text) => !(text in glossary));
  let stale = Object.keys(glossary).filter((key) => !known.has(key));

  const renames: Rename[] = [];
  const newByShape = group(missing);
  const oldByShape = group(stale);
  for (const [shape, added] of newByShape) {
    const removed = oldByShape.get(shape) ?? [];
    const to = added[0];
    const from = removed[0];
    if (added.length !== 1 || removed.length !== 1 || to === undefined || from === undefined) continue;
    const value = remapNumbers(from, to, glossary[from] ?? '');
    if (value !== null) renames.push({ from, to, value });
  }
  const movedTo = new Set(renames.map((r) => r.to));
  const movedFrom = new Set(renames.map((r) => r.from));
  missing = missing.filter((text) => !movedTo.has(text));
  stale = stale.filter((key) => !movedFrom.has(key));

  const hints: Record<string, PreviousWording> = {};
  const free = [...stale];
  for (const text of missing) {
    let best = -1;
    let bestScore = 0;
    free.forEach((candidate, index) => {
      const score = similarity(text, candidate);
      if (score > bestScore) {
        bestScore = score;
        best = index;
      }
    });
    const previousEnglish = best >= 0 ? free[best] : undefined;
    if (previousEnglish !== undefined && bestScore >= 0.5) {
      hints[text] = { previousEnglish, previousTranslation: glossary[previousEnglish] ?? '' };
      free.splice(best, 1);
    }
  }
  return { renames, missing, stale, hints };
}

/** Writes text as the inside of a single-quoted TypeScript string. */
export function escapeLiteral(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\r/g, '\\r').replace(/\n/g, '\\n');
}

/** Reads the inside of a single-quoted TypeScript string back into text. */
export function unescapeLiteral(body: string): string {
  return body.replace(/\\(u[0-9a-fA-F]{4}|x[0-9a-fA-F]{2}|.)/g, (_match, code: string) => {
    if (code.length === 5) return String.fromCharCode(parseInt(code.slice(1), 16));
    if (code.length === 3) return String.fromCharCode(parseInt(code.slice(1), 16));
    if (code === 'n') return '\n';
    if (code === 'r') return '\r';
    if (code === 't') return '\t';
    return code;
  });
}

interface Entry {
  key: string;
  start: number;
  length: number;
}

const KEY_LINE = /^ *(?:'((?:[^'\\]|\\.)*)'|([A-Za-z_$][\w$]*)):(\s*'(?:[^'\\]|\\.)*',)?\s*$/;
const VALUE_LINE = /^ {4}'(?:[^'\\]|\\.)*',\s*$/;

function entriesOf(lines: readonly string[]): Entry[] {
  const entries: Entry[] = [];
  for (let i = 0; i < lines.length; i += 1) {
    const match = KEY_LINE.exec(lines[i] ?? '');
    if (!match) continue;
    const key = match[1] !== undefined ? unescapeLiteral(match[1]) : (match[2] ?? '');
    if (match[3] !== undefined) {
      entries.push({ key, start: i, length: 1 });
    } else if (VALUE_LINE.test(lines[i + 1] ?? '')) {
      entries.push({ key, start: i, length: 2 });
      i += 1;
    }
  }
  return entries;
}

/** The keys found in the source of a glossary file. */
export function glossaryKeys(source: string): string[] {
  return entriesOf(source.replace(/\r\n/g, '\n').split('\n')).map((entry) => entry.key);
}

const renderEntry = (key: string, value: string): string[] => [`  '${escapeLiteral(key)}':`, `    '${escapeLiteral(value)}',`];

export interface GlossaryEdits {
  rename?: readonly Rename[];
  remove?: readonly string[];
  add?: Readonly<Record<string, string>>;
}

/** Edits the source text of a glossary file and keeps everything else, including its line endings. */
export function editGlossary(source: string, edits: GlossaryEdits): { source: string; notFound: string[] } {
  const crlf = source.includes('\r\n');
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const notFound: string[] = [];
  const find = (key: string) => entriesOf(lines).find((entry) => entry.key === key);

  for (const rename of edits.rename ?? []) {
    const entry = find(rename.from);
    if (!entry) notFound.push(rename.from);
    else lines.splice(entry.start, entry.length, ...renderEntry(rename.to, rename.value));
  }
  for (const key of edits.remove ?? []) {
    const entry = find(key);
    if (!entry) notFound.push(key);
    else lines.splice(entry.start, entry.length);
  }
  const added = Object.entries(edits.add ?? {});
  if (added.length > 0) {
    let end = -1;
    lines.forEach((line, index) => {
      if (line.startsWith('};')) end = index;
    });
    if (end < 0) throw new Error('Could not find the closing "};" of the glossary.');
    lines.splice(end, 0, ...added.flatMap(([key, value]) => renderEntry(key, value)));
  }
  const text = lines.join('\n');
  return { source: crlf ? text.replace(/\n/g, '\r\n') : text, notFound };
}

export interface CountsUpdate {
  repos?: number;
  live?: number;
  /** YYYY-MM-DD */
  today: string;
}

/** Updates the verifiedCounts block of me.json as text, so the rest of the file keeps its layout. */
export function setCounts(source: string, update: CountsUpdate): string {
  const pattern = /^( *)"verifiedCounts": \{[^{}]*\}/m;
  const found = pattern.exec(source);
  if (!found) throw new Error('Could not find "verifiedCounts" in me.json.');
  const block = found[0];
  const read = (name: string): number => {
    const value = new RegExp(`"${name}": (\\d+)`).exec(block);
    if (!value?.[1]) throw new Error(`"verifiedCounts.${name}" is missing in me.json.`);
    return Number(value[1]);
  };
  const repos = update.repos ?? read('publicRepos');
  const live = update.live ?? read('liveDeployments');
  const pad = found[1] ?? '';
  const inner = `${pad}  `;
  const next = [
    `${pad}"verifiedCounts": {`,
    `${inner}"publicRepos": ${repos},`,
    `${inner}"liveDeployments": ${live},`,
    `${inner}"asOf": "${update.today}",`,
    `${inner}"source": "publicRepos and liveDeployments confirmed by the owner on ${update.today}",`,
    `${inner}"note": "Prefer the live GitHub value for publicRepos. liveDeployments is the number of separate live sites, counting deployments built from private repositories. Update both by hand when they change."`,
    `${pad}}`,
  ].join('\n');
  return source.replace(block, () => next);
}
