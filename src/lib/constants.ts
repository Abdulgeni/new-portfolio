export const PROJECT_STATUSES = [
  'live',
  'pre-launch',
  'open-source',
  'apk-build',
  'dev-build',
  'cli',
] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const CERT_TYPES = ['certificate', 'course', 'exam-prep'] as const;
export type CertType = (typeof CERT_TYPES)[number];

export const LANGUAGE_LEVELS = ['fluent', 'native'] as const;
export type LanguageLevel = (typeof LANGUAGE_LEVELS)[number];
