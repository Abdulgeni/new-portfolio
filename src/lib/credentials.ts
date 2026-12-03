import type { CertType } from './constants';
import type { SiteData } from './sanitize';

export type Credential = SiteData['certifications'][number];

/** "Machine Learning with Python (300 hours)" becomes "machine-learning-with-python". */
export function slugify(value: string): string {
  return value
    .replace(/\([^)]*\)/g, ' ')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** These two issuers put the credential name in the address, so a wrong link can be detected. */
const NAME_IN_URL = new Set(['Kaggle', 'freeCodeCamp']);

export function linkMatchesName(credential: Credential): boolean {
  if (!credential.credentialUrl) return false;
  if (!NAME_IN_URL.has(credential.issuer)) return true;
  return credential.credentialUrl.toLowerCase().includes(slugify(credential.name));
}

/** The link to show, or null when there is none or it does not match the credential's name. */
export function verifiableLink(credential: Credential): string | null {
  return linkMatchesName(credential) ? credential.credentialUrl : null;
}

export interface CredentialGroups {
  certificates: Credential[];
  courses: Credential[];
}

export function groupCredentials(credentials: readonly Credential[]): CredentialGroups {
  return {
    certificates: credentials.filter((c) => c.type === 'certificate'),
    courses: credentials.filter((c) => c.type !== 'certificate'),
  };
}

const TYPE_LABELS: Record<CertType, string> = {
  certificate: 'Certificate',
  course: 'Course',
  'exam-prep': 'Exam preparation',
};

export function typeLabel(type: CertType): string {
  return TYPE_LABELS[type];
}
