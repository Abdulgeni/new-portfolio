import type { DataText } from '../i18n/glossary';
import { PROJECT_STATUSES, type ProjectStatus } from './constants';
import type { SiteData } from './sanitize';

export type Project = SiteData['projects'][number];

/** The small, serializable slice of a project that list pages need. */
export interface ProjectCardData {
  id: string;
  name: string;
  category: string;
  status: ProjectStatus;
  statusNote?: string;
  tagline: string;
  stack: string[];
  featured: boolean;
  /** The words shown on the card in another language (built on the server). English pages leave it out. */
  shown?: { category: DataText; tagline: DataText; statusNote?: DataText };
  /** Those same words, so search also finds a project by what the page shows. */
  extra?: string;
}

export function toCard(project: Project): ProjectCardData {
  return {
    id: project.id,
    name: project.name,
    category: project.category,
    status: project.status,
    statusNote: project.statusNote,
    tagline: project.tagline,
    stack: project.stack,
    featured: project.featured,
  };
}

/** Featured projects first. Everything keeps its order from me.json within its group. */
export function sortProjects<T extends { featured: boolean }>(projects: readonly T[]): T[] {
  return [...projects.filter((p) => p.featured), ...projects.filter((p) => !p.featured)];
}

export function projectSlugs(site: SiteData): string[] {
  return site.projects.map((project) => project.id);
}

export function findProject(site: SiteData, slug: string): Project | undefined {
  return site.projects.find((project) => project.id === slug);
}

/** Previous and next project in display order, wrapping around at the ends. */
export function projectNeighbors(
  projects: readonly Project[],
  id: string,
): { prev: Project | null; next: Project | null } {
  const ordered = sortProjects(projects);
  const index = ordered.findIndex((project) => project.id === id);
  if (index === -1 || ordered.length < 2) return { prev: null, next: null };
  return {
    prev: ordered[(index - 1 + ordered.length) % ordered.length],
    next: ordered[(index + 1) % ordered.length],
  };
}

export interface Filters {
  category: string;
  status: string;
  query: string;
}

export const ALL = 'all';

export function filterProjects(projects: readonly ProjectCardData[], filters: Filters): ProjectCardData[] {
  const words = filters.query.toLowerCase().split(/\s+/).filter(Boolean);
  return projects.filter((project) => {
    if (filters.category !== ALL && project.category !== filters.category) return false;
    if (filters.status !== ALL && project.status !== filters.status) return false;
    if (words.length === 0) return true;
    const haystack = [project.name, project.category, project.tagline, project.id, project.extra ?? '', ...project.stack]
      .join(' ')
      .toLowerCase();
    return words.every((word) => haystack.includes(word));
  });
}

export function categoriesOf(projects: readonly ProjectCardData[]): string[] {
  return [...new Set(projects.map((project) => project.category))].sort((a, b) => a.localeCompare(b));
}

export function statusesOf(projects: readonly ProjectCardData[]): ProjectStatus[] {
  const present = new Set(projects.map((project) => project.status));
  return PROJECT_STATUSES.filter((status) => present.has(status));
}

export interface ActionLink {
  kind: 'live' | 'repo' | 'apk';
  /** The catalog key (case.*) for the same words in another language. */
  labelKey: 'openTest' | 'openLive' | 'viewSource' | 'androidBuilds';
  label: string;
  href: string;
}

/** The buttons on a project page. A pre-launch project never claims to be live. */
export function actionLinks(project: Project): ActionLink[] {
  const links: ActionLink[] = [];
  if (project.links.live) {
    links.push({
      kind: 'live',
      labelKey: project.status === 'pre-launch' ? 'openTest' : 'openLive',
      label: project.status === 'pre-launch' ? 'Open test deployment' : 'Open live site',
      href: project.links.live,
    });
  }
  links.push({ kind: 'repo', labelKey: 'viewSource', label: 'View source on GitHub', href: project.links.repo });
  if (project.links.apk) {
    links.push({ kind: 'apk', labelKey: 'androidBuilds', label: 'Android builds on GitHub', href: project.links.apk });
  }
  return links;
}

export function projectUrl(site: SiteData, project: Project): string {
  return `${site.links.portfolio}/work/${project.id}`;
}

/** Structured data that search engines can read for a project page. */
export function projectJsonLd(project: Project, site: SiteData): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareSourceCode',
    name: project.name,
    description: project.tagline,
    url: projectUrl(site, project),
    codeRepository: project.links.repo,
    keywords: project.stack.join(', '),
    author: {
      '@type': 'Person',
      name: site.personalInfo.name,
      url: site.links.portfolio,
    },
  };
}

/** JSON for a <script> tag. The < character is escaped so the data can never close the tag. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
