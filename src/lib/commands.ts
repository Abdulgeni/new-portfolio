import type { Locale } from '@/i18n/config';

/** The event the navigation bar sends to open the quick menu. */
export const PALETTE_EVENT = 'portfolio:palette';

export type CommandAction =
  | { kind: 'go'; href: string }
  | { kind: 'external'; url: string }
  | { kind: 'mode' }
  | { kind: 'palette' }
  | { kind: 'top' }
  | { kind: 'confetti' }
  | { kind: 'language'; lang: Locale };

export const COMMAND_GROUPS = ['pages', 'projects', 'actions', 'languages'] as const;
export type CommandGroup = (typeof COMMAND_GROUPS)[number];

export interface Command {
  id: string;
  group: CommandGroup;
  /** What the visitor reads, in their language. */
  label: string;
  /** Extra words that also find this command, such as the English name. */
  keywords: string;
  action: CommandAction;
}

export interface CommandLabels {
  toDay: string;
  toNight: string;
  nextPalette: string;
  writeEmail: string;
  openGithub: string;
  openLinkedin: string;
  backToTop: string;
  confetti: string;
}

export interface CommandInput {
  labels: CommandLabels;
  /** Pages in menu order: the address, the shown label and the English label. */
  pages: ReadonlyArray<{ href: string; label: string; english: string }>;
  projects: ReadonlyArray<{ id: string; name: string }>;
  email: string;
  githubUrl: string;
  linkedinUrl: string;
  mode: 'day' | 'night';
  languages: ReadonlyArray<{ code: Locale; native: string }>;
  current: Locale;
}

export function buildCommands(input: CommandInput): Command[] {
  const { labels } = input;
  const commands: Command[] = [];

  for (const page of input.pages) {
    commands.push({
      id: `page:${page.href}`,
      group: 'pages',
      label: page.label,
      keywords: `${page.english} ${page.href.replace(/\//g, ' ')}`,
      action: { kind: 'go', href: page.href },
    });
  }

  for (const project of input.projects) {
    commands.push({
      id: `project:${project.id}`,
      group: 'projects',
      label: project.name,
      keywords: project.id.replace(/-/g, ' '),
      action: { kind: 'go', href: `/work/${project.id}` },
    });
  }

  commands.push(
    {
      id: 'action:mode',
      group: 'actions',
      label: input.mode === 'day' ? labels.toNight : labels.toDay,
      keywords: 'theme dark light day night mode',
      action: { kind: 'mode' },
    },
    {
      id: 'action:palette',
      group: 'actions',
      label: labels.nextPalette,
      keywords: 'theme color colour palette',
      action: { kind: 'palette' },
    },
    {
      id: 'action:email',
      group: 'actions',
      label: labels.writeEmail,
      keywords: 'email mail contact hire write',
      action: { kind: 'external', url: `mailto:${input.email}` },
    },
    {
      id: 'action:github',
      group: 'actions',
      label: labels.openGithub,
      keywords: 'github code repositories repos',
      action: { kind: 'external', url: input.githubUrl },
    },
    {
      id: 'action:linkedin',
      group: 'actions',
      label: labels.openLinkedin,
      keywords: 'linkedin profile network',
      action: { kind: 'external', url: input.linkedinUrl },
    },
    {
      id: 'action:top',
      group: 'actions',
      label: labels.backToTop,
      keywords: 'top start scroll up',
      action: { kind: 'top' },
    },
    {
      id: 'action:confetti',
      group: 'actions',
      label: labels.confetti,
      keywords: 'confetti party surprise celebrate',
      action: { kind: 'confetti' },
    },
  );

  if (input.languages.length > 1) {
    for (const language of input.languages) {
      if (language.code === input.current) continue;
      commands.push({
        id: `language:${language.code}`,
        group: 'languages',
        label: language.native,
        keywords: `language ${language.code}`,
        action: { kind: 'language', lang: language.code },
      });
    }
  }

  return commands;
}

function normalize(text: string): string {
  return text.toLocaleLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');
}

/** True when every letter of the query appears in order in the text ("kgd" finds "kubeguard"). */
function isSubsequence(query: string, text: string): boolean {
  let at = 0;
  for (const letter of text) {
    if (letter === query[at]) at += 1;
    if (at === query.length) return true;
  }
  return false;
}

function scoreToken(token: string, label: string, keywords: string): number {
  if (label.startsWith(token)) return 100;
  if (label.split(/[\s\-_/]+/).some((word) => word.startsWith(token))) return 70;
  if (keywords.split(/[\s\-_/]+/).some((word) => word.startsWith(token))) return 55;
  if (label.includes(token)) return 40;
  if (keywords.includes(token)) return 30;
  if (token.length >= 3 && isSubsequence(token, label)) return 12;
  return 0;
}

/**
 * The commands that match a query, grouped in menu order, best match first inside each group.
 * Every word of the query has to match something. An empty query lists everything.
 */
export function filterCommands(commands: readonly Command[], query: string): Command[] {
  const tokens = normalize(query).split(/\s+/).filter(Boolean);
  const scored = commands.map((command, index) => {
    if (tokens.length === 0) return { command, index, score: 1 };
    const label = normalize(command.label);
    const keywords = normalize(command.keywords);
    let total = 0;
    for (const token of tokens) {
      const score = scoreToken(token, label, keywords);
      if (score === 0) return { command, index, score: 0 };
      total += score;
    }
    return { command, index, score: total };
  });
  return scored
    .filter((entry) => entry.score > 0)
    .sort(
      (a, b) =>
        COMMAND_GROUPS.indexOf(a.command.group) - COMMAND_GROUPS.indexOf(b.command.group) ||
        b.score - a.score ||
        a.index - b.index,
    )
    .map((entry) => entry.command);
}
