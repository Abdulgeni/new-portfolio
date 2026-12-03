import { z } from 'zod';
import { CERT_TYPES, LANGUAGE_LEVELS, PROJECT_STATUSES } from './constants';

const nonEmpty = z.string().min(1);
const httpsUrl = z.string().regex(/^https:\/\/\S+$/, 'must be an https URL');
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'must be YYYY-MM-DD');
const yearMonth = z.string().regex(/^\d{4}-\d{2}$/, 'must be YYYY-MM');
const yearOrMonth = z.string().regex(/^\d{4}(-\d{2})?$/, 'must be YYYY or YYYY-MM');
const endDate = z
  .string()
  .regex(/^(\d{4}(-\d{2})?|present)$/, 'must be YYYY, YYYY-MM or "present"');
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'must be a kebab-case slug');
const email = z.string().regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'must be an email address');

const metric = z.object({ label: nonEmpty, value: nonEmpty }).strict();

const project = z
  .object({
    id: slug,
    name: nonEmpty,
    category: nonEmpty,
    featured: z.boolean(),
    status: z.enum(PROJECT_STATUSES),
    statusNote: nonEmpty.optional(),
    links: z
      .object({
        live: httpsUrl.optional(),
        repo: httpsUrl,
        apk: httpsUrl.optional(),
      })
      .strict(),
    stack: z.array(nonEmpty).min(1),
    license: nonEmpty.optional(),
    role: nonEmpty.optional(),
    tagline: nonEmpty,
    problem: nonEmpty,
    approach: nonEmpty,
    outcome: nonEmpty,
    verifiedMetrics: z.array(metric),
    permissionToFeature: z.boolean().optional(),
  })
  .strict();

const role = z.object({ title: nonEmpty, start: yearOrMonth, end: endDate }).strict();

const experience = z
  .object({
    id: slug,
    company: nonEmpty,
    type: nonEmpty,
    location: nonEmpty,
    roles: z.array(role).min(1),
    summary: nonEmpty.optional(),
    highlights: z.array(nonEmpty).min(1),
    permissionToFeature: z.boolean().optional(),
    workload: nonEmpty.optional(),
  })
  .strict();

const certification = z
  .object({
    name: nonEmpty,
    type: z.enum(CERT_TYPES),
    issuer: nonEmpty,
    issued: yearOrMonth.nullable(),
    credentialUrl: httpsUrl.nullable(),
    disclaimer: nonEmpty.optional(),
  })
  .strict();

export const siteDataSchema = z
  .object({
    _meta: z
      .object({
        schemaVersion: nonEmpty,
        lastReviewed: isoDate,
        rules: z.array(nonEmpty),
      })
      .strict(),
    personalInfo: z
      .object({
        name: nonEmpty,
        handle: nonEmpty,
        location: nonEmpty,
        timezone: nonEmpty,
        pronunciationNote: nonEmpty.nullable(),
      })
      .strict(),
    headline: nonEmpty,
    tagline: nonEmpty,
    positioning: z
      .object({
        primaryTitle: nonEmpty,
        alsoOpenTo: z.array(nonEmpty),
        oneLine: nonEmpty,
      })
      .strict(),
    summary: z.object({ short: nonEmpty, long: nonEmpty }).strict(),
    verifiedCounts: z
      .object({
        publicRepos: z.number().int().nonnegative(),
        liveDeployments: z.number().int().nonnegative(),
        asOf: isoDate,
        source: nonEmpty,
        note: nonEmpty,
      })
      .strict(),
    githubStats: z
      .object({
        username: nonEmpty,
        fetchLive: z.boolean(),
        endpoint: httpsUrl,
        fields: z.array(nonEmpty),
        cache: nonEmpty,
        fallbackIfFetchFails: nonEmpty,
      })
      .strict(),
    availability: z
      .object({
        status: z.enum(['available', 'limited', 'unavailable']),
        from: nonEmpty,
        hoursPerWeek: nonEmpty,
        mode: nonEmpty,
        engagementTypes: z.array(nonEmpty),
        focus: z.array(nonEmpty),
        rate: nonEmpty.nullable(),
        rateNote: nonEmpty,
      })
      .strict(),
    skills: z.array(z.object({ group: nonEmpty, items: z.array(nonEmpty).min(1) }).strict()),
    experience: z.array(experience).min(1),
    projects: z.array(project).min(1),
    otherWork: z.array(z.object({ name: nonEmpty, repo: httpsUrl }).strict()),
    education: z.array(
      z
        .object({
          institution: nonEmpty,
          location: nonEmpty,
          degree: nonEmpty,
          field: nonEmpty,
          status: nonEmpty,
          expectedEnd: yearMonth,
          coursework: z.array(nonEmpty),
        })
        .strict(),
    ),
    certifications: z.array(certification),
    languages: z.array(z.object({ name: nonEmpty, level: z.enum(LANGUAGE_LEVELS) }).strict()),
    contact: z
      .object({
        email,
        phone: nonEmpty.nullable(),
        phoneShowOnSite: z.boolean(),
        preferredContact: nonEmpty,
        responseNote: nonEmpty.nullable(),
      })
      .strict(),
    links: z
      .object({
        github: httpsUrl,
        linkedin: httpsUrl,
        portfolio: httpsUrl,
        other: z.array(z.object({ label: nonEmpty, handle: nonEmpty, show: z.boolean() }).strict()),
      })
      .strict(),
    seo: z
      .object({
        title: nonEmpty,
        description: nonEmpty,
        keywords: z.array(nonEmpty),
      })
      .strict(),
  })
  .strict();

export type SiteDataRaw = z.infer<typeof siteDataSchema>;
