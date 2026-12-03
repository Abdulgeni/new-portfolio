import { quickAnswers, STARTER_QUESTIONS, type QuickAnswer } from '../lib/ask';
import { dateLabels, formatRange } from '../lib/format';
import type { SiteData } from '../lib/sanitize';
import { SERVICES } from '../content/pages';
import { sourceLabel } from './ask-labels';
import { dirOf, type Locale } from './config';
import { translateData } from './glossary';
import { fill, getMessages } from './messages';

const QUESTION_KEYS = {
  available: 'availableQ',
  build: 'buildQ',
  experience: 'experienceQ',
  live: 'liveQ',
  lumen: 'lumenQ',
  certifications: 'certQ',
  languages: 'langQ',
} as const;

/**
 * The seven quick answers in the page's language. English is the original text from lib/ask.ts,
 * unchanged. Every other language is built from the same verified data, so a number or a date can
 * never differ between languages.
 */
export function localizedQuickAnswers(site: SiteData, lang: Locale): QuickAnswer[] {
  const base = quickAnswers(site);
  const m = getMessages(lang);
  const nav = m.nav;
  const withLabels = (item: QuickAnswer): QuickAnswer => ({
    ...item,
    sources: item.sources.map((source) => ({ ...source, label: sourceLabel(source, nav) })),
  });
  if (lang === 'en') return base.map(withLabels);

  const q = m.quick;
  const rtl = dirOf(lang) === 'rtl';
  const labels = dateLabels(m.date);
  const tr = (text: string) => translateData(lang, text).text;
  /** A run of Latin names inside right-to-left text, kept together and left to right. */
  const names = (list: string[]) => (rtl ? `⁦${list.join(', ')}⁩` : list.join(', '));
  const a = site.availability;
  const lumen = site.projects.find((p) => p.id === 'lumen');
  const independent = site.experience.find((e) => e.id === 'independent');
  const golden = site.experience.find((e) => e.id === 'goldenage');
  const postwork = site.experience.find((e) => e.id === 'postwork');
  const certificates = site.certifications.filter((c) => c.type === 'certificate').length;
  const courses = site.certifications.length - certificates;
  const range = (start: string, end: string) => formatRange(start, end, labels);

  const answers: Record<keyof typeof QUESTION_KEYS, string> = {
    available: fill(
      q.availableA,
      {
        from: tr(a.from),
        hours: a.hoursPerWeek,
        timezone: site.personalInfo.timezone,
        engagements: a.engagementTypes.map(tr).join(m.common.comma),
      },
      rtl,
    ),
    build: `${SERVICES.map((s) => tr(s.title)).join(rtl ? '؛ ' : '; ')}.`,
    experience: [
      independent ? fill(q.expIndependent, { year: independent.roles[0].start }, rtl) : '',
      postwork
        ? fill(q.expRole, {
            title: tr(postwork.roles[0].title),
            company: postwork.company,
            range: range(postwork.roles[0].start, postwork.roles[0].end),
          })
        : '',
      golden
        ? fill(q.expRoles, {
            company: golden.company,
            roles: golden.roles.map((r) => `${tr(r.title)} (${range(r.start, r.end)})`).join(q.and),
          })
        : '',
    ]
      .filter(Boolean)
      .join(' '),
    live: fill(q.liveA, {
      live: names(site.projects.filter((p) => p.status === 'live').map((p) => p.name)),
      pre: names(site.projects.filter((p) => p.status === 'pre-launch').map((p) => p.name)),
    }),
    lumen: lumen?.statusNote ? tr(lumen.statusNote) : q.lumenFallback,
    certifications: fill(q.certA, { certs: certificates, courses }, rtl),
    languages: `${site.languages.map((l) => `${tr(l.name)} (${tr(l.level)})`).join(m.common.comma)}.`,
  };

  return base.map((item) => {
    const id = item.id as keyof typeof QUESTION_KEYS;
    return withLabels({ ...item, question: q[QUESTION_KEYS[id]], answer: answers[id] });
  });
}

/** The suggested questions for the chat box, in the page's language. */
export function localizedStarters(lang: Locale): string[] {
  if (lang === 'en') return [...STARTER_QUESTIONS];
  const q = getMessages(lang).quick;
  return [q.starter1, q.starter2, q.starter3, q.starter4];
}
