import type { ProjectStatus } from './constants';

export const STATUS_LABELS: Record<ProjectStatus, string> = {
  live: 'Live',
  'pre-launch': 'Pre-launch',
  'open-source': 'Open source',
  'apk-build': 'Android build',
  'dev-build': 'Dev build',
  cli: 'Command line',
};

/** The words a date needs in one language: the word for "present" and the twelve month names. */
export interface DateLabels {
  present: string;
  months: readonly string[];
}

export const EN_DATE_LABELS: DateLabels = {
  present: 'Present',
  months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

/** Builds date labels from a catalog's date section, where the months are separated by "|". */
export function dateLabels(date: { present: string; months: string }): DateLabels {
  return { present: date.present, months: date.months.split('|') };
}

/** '2026-06' -> 'Jun 2026', '2023' -> '2023', 'present' -> 'Present'. */
export function formatMonth(value: string, labels: DateLabels = EN_DATE_LABELS): string {
  if (value === 'present') return labels.present;
  const [year, month] = value.split('-');
  if (!month) return year;
  return `${labels.months[Number(month) - 1] ?? month} ${year}`;
}

export function formatRange(start: string, end: string, labels: DateLabels = EN_DATE_LABELS): string {
  return `${formatMonth(start, labels)} – ${formatMonth(end, labels)}`;
}
