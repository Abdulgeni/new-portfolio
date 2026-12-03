import { fill } from '../i18n/messages/shared';
import type { ProjectStatus } from './constants';
import { formatMonth, formatRange, STATUS_LABELS, type DateLabels } from './format';
import { groupCredentials } from './credentials';
import type { SiteData } from './sanitize';
import { sortProjects } from './work';

export interface ResumeModel {
  name: string;
  title: string;
  location: string;
  email: string;
  links: Array<{ label: string; url: string }>;
  summary: string;
  skills: Array<{ group: string; items: string[] }>;
  experience: Array<{
    company: string;
    location: string;
    roles: Array<{ title: string; range: string }>;
    highlights: string[];
  }>;
  projects: Array<{ id: string; name: string; status: string; tagline: string; repo: string }>;
  education: Array<{
    /** Degree and field together, as one line of English. */
    degree: string;
    degreeName: string;
    field: string;
    institution: string;
    location: string;
    expected: string;
    coursework: string[];
  }>;
  certificates: Array<{ name: string; issuer: string }>;
  courseNotes: string[];
  /** The same notes in two parts, so a page can translate the disclaimer on its own. */
  noted: Array<{ name: string; disclaimer: string }>;
  courseCount: number;
  languages: Array<{ name: string; level: string }>;
}

function stripScheme(url: string): string {
  return url.replace(/^https?:\/\//, '');
}

/** The words a page in another language puts around the data. English is the default. */
export interface ResumeOptions {
  dates?: DateLabels;
  /** A sentence with {date}, for example 'Expected {date}'. */
  expected?: string;
  statuses?: Record<ProjectStatus, string>;
}

/** Builds the on-page resume from the same verified data as the rest of the site. */
export function buildResume(site: SiteData, options: ResumeOptions = {}): ResumeModel {
  const { dates, expected = 'Expected {date}', statuses = STATUS_LABELS } = options;
  const { certificates, courses } = groupCredentials(site.certifications);
  return {
    name: site.personalInfo.name,
    title: site.positioning.primaryTitle,
    location: site.personalInfo.location,
    email: site.contact.email,
    links: [
      { label: 'Portfolio', url: stripScheme(site.links.portfolio) },
      { label: 'GitHub', url: stripScheme(site.links.github) },
      { label: 'LinkedIn', url: stripScheme(site.links.linkedin) },
    ],
    summary: site.summary.long,
    skills: site.skills.map((group) => ({ group: group.group, items: group.items })),
    experience: site.experience.map((entry) => ({
      company: entry.company,
      location: entry.location,
      roles: entry.roles.map((role) => ({ title: role.title, range: formatRange(role.start, role.end, dates) })),
      highlights: entry.highlights,
    })),
    projects: sortProjects(site.projects)
      .filter((project) => project.featured)
      .map((project) => ({
        id: project.id,
        name: project.name,
        status: statuses[project.status],
        tagline: project.tagline,
        repo: stripScheme(project.links.repo),
      })),
    education: site.education.map((entry) => ({
      degree: `${entry.degree} ${entry.field}`,
      degreeName: entry.degree,
      field: entry.field,
      institution: entry.institution,
      location: entry.location,
      expected: fill(expected, { date: formatMonth(entry.expectedEnd, dates) }),
      coursework: entry.coursework,
    })),
    certificates: certificates.map((c) => ({ name: c.name, issuer: c.issuer })),
    courseNotes: courses.filter((c) => c.disclaimer).map((c) => `${c.name}. ${c.disclaimer}`),
    noted: courses.filter((c) => c.disclaimer).map((c) => ({ name: c.name, disclaimer: c.disclaimer as string })),
    courseCount: courses.length,
    languages: site.languages.map((l) => ({ name: l.name, level: l.level })),
  };
}
