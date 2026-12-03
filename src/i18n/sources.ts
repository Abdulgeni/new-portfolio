import { PRINCIPLES, PROCESS, SERVICES, resolvePrinciples } from '@/content/pages';
import { FEATURED_ORDER } from '@/lib/featured';
import { PROOF_PICKS } from '@/lib/proof';
import type { SiteData } from '@/lib/sanitize';

/**
 * Skill names that are sentences or plain words, so they are translated. The rest (React, Docker,
 * Next.js and so on) are product names and stay as they are, marked as English.
 */
export const TRANSLATED_SKILL_ITEMS: readonly string[] = [
  'RAG pipelines',
  'Prompt engineering',
  'LLM evaluation',
  'Secure coding',
  'mTLS and JWT authentication',
  'Dependency and container vulnerability scanning',
  'Accessible and RTL (English/Arabic) interfaces',
  'Kubernetes (coursework + KubeGuard project)',
];

/**
 * Every piece of me.json text that a translated page shows. Each one needs an entry in every
 * language's glossary. Pages added later extend this list.
 */
export function glossarySources(site: SiteData): string[] {
  const sources = new Set<string>();
  const add = (text: string | undefined | null) => {
    if (text) sources.add(text);
  };

  add(site.seo.description);
  add(site.tagline);
  add(site.summary.short);
  add(site.positioning.primaryTitle);
  add(site.positioning.oneLine);
  add(site.availability.from);
  add(site.availability.mode);
  site.availability.focus.forEach(add);
  add(site.personalInfo.location);
  add(site.summary.long);
  site.availability.engagementTypes.forEach(add);

  for (const group of site.skills) {
    add(group.group);
    for (const item of group.items) if (TRANSLATED_SKILL_ITEMS.includes(item)) add(item);
  }
  for (const entry of site.experience) {
    // A company name is a proper name and stays as written. Only the word "Independent" is translated.
    if (entry.type === 'self-employed') add(entry.company);
    add(entry.location);
    add(entry.summary);
    add(entry.workload);
    entry.highlights.forEach(add);
  }
  for (const entry of site.education) {
    add(entry.degree);
    add(entry.field);
    add(entry.status);
    add(entry.location);
    entry.coursework.forEach(add);
  }
  for (const language of site.languages) {
    add(language.name);
    add(language.level);
  }
  for (const credential of site.certifications) add(credential.disclaimer);
  for (const project of site.projects) {
    add(project.tagline);
    add(project.statusNote);
  }
  for (const service of SERVICES) {
    add(service.title);
    add(service.summary);
  }
  for (const step of PROCESS) {
    add(step.title);
    add(step.text);
  }
  for (const principle of PRINCIPLES) {
    add(principle.title);
    add(principle.statement);
  }
  for (const principle of resolvePrinciples(site)) add(principle.proof);

  for (const project of site.projects) add(project.category);
  for (const entry of site.experience) {
    add(entry.type);
    for (const role of entry.roles) add(role.title);
  }
  for (const id of FEATURED_ORDER) {
    const project = site.projects.find((p) => p.id === id);
    add(project?.tagline);
    add(project?.statusNote);
  }
  // The case-study pages show the full story of every project.
  for (const project of site.projects) {
    add(project.problem);
    add(project.approach);
    add(project.outcome);
    add(project.role);
    for (const metric of project.verifiedMetrics) {
      add(metric.label);
      // A value that is only digits and symbols reads the same in every language.
      if (/[A-Za-z]/.test(metric.value)) add(metric.value);
    }
  }
  for (const pick of PROOF_PICKS) {
    add(pick.label);
    const project = site.projects.find((p) => p.id === pick.projectId);
    const metric = project?.verifiedMetrics.find((m) => m.label === pick.label);
    if (metric && /[A-Za-z]/.test(metric.value)) add(metric.value);
  }
  return [...sources];
}
