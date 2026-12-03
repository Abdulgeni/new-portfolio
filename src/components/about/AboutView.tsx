import Link from 'next/link';
import { ButtonLink, Container, Eyebrow, SectionHeading } from '@/components/ui';
import { IconArrowRight } from '@/components/icons';
import type { ResolvedPrinciple } from '@/content/pages';
import { Accent } from '@/i18n/Accent';
import { dirOf, localePath, type Locale } from '@/i18n/config';
import { Data } from '@/i18n/Data';
import { translateData } from '@/i18n/glossary';
import { getMessages } from '@/i18n/messages';
import { fill } from '@/i18n/messages/shared';
import { dateLabels, formatMonth } from '@/lib/format';
import type { SiteData } from '@/lib/sanitize';
import { ProfilePortrait } from './ProfilePortrait';

export function AboutView({
  site,
  principles,
  portraitSrc,
  lang,
}: {
  site: SiteData;
  principles: ResolvedPrinciple[];
  portraitSrc: string | null;
  lang: Locale;
}) {
  const { availability } = site;
  const m = getMessages(lang);
  const a = m.about;
  const t = m.terms;
  const rtl = dirOf(lang) === 'rtl';
  const lp = (href: string) => localePath(lang, href);
  const labels = dateLabels(m.date);
  const from = translateData(lang, availability.from);
  const location = translateData(lang, site.personalInfo.location);
  const engagements = availability.engagementTypes
    .map((type) => translateData(lang, type).text)
    .join(m.common.comma);

  return (
    <>
      <section className="pb-16 pt-16 sm:pt-24">
        <Container className="grid items-center gap-14 lg:grid-cols-[1.25fr_0.75fr]">
          <div>
            <Eyebrow className="rise rise-1">{a.eyebrow}</Eyebrow>
            <h1 className="page-title rise rise-2 mt-4 break-words font-display text-6xl font-medium leading-[0.98] tracking-tight sm:text-8xl">
              <Accent text={a.title} />
            </h1>
            <Data
              lang={lang}
              text={site.positioning.oneLine}
              as="p"
              className="rise rise-3 mt-6 text-lg text-accent"
            />
            <Data
              lang={lang}
              text={site.summary.long}
              as="p"
              className="rise rise-4 mt-5 max-w-2xl text-lg leading-relaxed text-muted"
            />
            <p {...location.attrs} className="rise rise-5 mt-6 text-sm text-muted">
              {fill('{location} · {timezone}', { location: location.text, timezone: site.personalInfo.timezone }, rtl)}
            </p>
          </div>
          <div className="rise rise-3">
            <ProfilePortrait
              name={site.personalInfo.name}
              src={portraitSrc}
              alt={fill(a.portraitAlt, { name: site.personalInfo.name })}
              monogramAlt={fill(a.monogramAlt, { name: site.personalInfo.name })}
              note={a.portraitNote}
            />
          </div>
        </Container>
      </section>

      {principles.length > 0 ? (
        <section className="pt-8">
          <Container>
            <div className="reveal">
              <SectionHeading eyebrow={a.howEyebrow} title={a.howTitle} intro={a.howIntro} />
            </div>
            <ol className="mt-12 grid gap-5 md:grid-cols-2">
              {principles.map((principle, index) => (
                <li
                  key={principle.id}
                  className={`reveal reveal-d${(index % 2) + 1} flex flex-col rounded-3xl border border-line bg-surface/60 p-7 backdrop-blur`}
                >
                  <span className="font-mono text-xs text-accent">{String(index + 1).padStart(2, '0')}</span>
                  <Data
                    lang={lang}
                    text={principle.title}
                    as="h3"
                    className="mt-3 font-display text-3xl font-medium"
                  />
                  <Data lang={lang} text={principle.statement} as="p" className="mt-3 leading-relaxed text-muted" />
                  <Data
                    lang={lang}
                    text={principle.proof}
                    as="blockquote"
                    className="mt-5 rounded-2xl bg-accent/10 px-4 py-3 text-sm leading-relaxed text-accent"
                  />
                  <Link
                    href={lp(`/work/${principle.projectId}`)}
                    className="group mt-auto inline-flex items-center gap-2 pt-6 text-sm font-medium"
                  >
                    {fill(m.common.seeIn, { project: principle.projectName })}
                    <IconArrowRight className="h-4 w-4 transition group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                  </Link>
                </li>
              ))}
            </ol>
          </Container>
        </section>
      ) : null}

      <section className="pt-24">
        <Container>
          <div className="reveal">
            <SectionHeading eyebrow={a.toolboxEyebrow} title={a.toolboxTitle} />
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {site.skills.map((group, index) => (
              <div
                key={group.group}
                className={`reveal reveal-d${(index % 3) + 1} rounded-3xl border border-line bg-surface/60 p-6 backdrop-blur`}
              >
                <Eyebrow>
                  <Data lang={lang} text={group.group} />
                </Eyebrow>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <Data
                      key={item}
                      lang={lang}
                      text={item}
                      as="li"
                      className="rounded-full border border-line px-3 py-1 font-mono text-[11px] text-muted"
                    />
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="pt-24">
        <Container className="grid gap-5 lg:grid-cols-2">
          <div className="reveal rounded-3xl border border-line bg-surface/60 p-8 backdrop-blur">
            <Eyebrow>{a.education}</Eyebrow>
            {site.education.map((entry) => (
              <div key={entry.institution} className="mt-5">
                <h3 className="font-display text-3xl font-medium">
                  {fill(a.degreeLine, {
                    degree: translateData(lang, entry.degree).text,
                    field: translateData(lang, entry.field).text,
                  })}
                </h3>
                <p className="mt-2 text-muted">
                  <span lang="en" dir="ltr">
                    {entry.institution}
                  </span>
                  {m.common.comma}
                  <Data lang={lang} text={entry.location} />
                </p>
                <p className="mt-1 font-mono text-xs uppercase tracking-[0.18em] text-accent">
                  <Data lang={lang} text={entry.status} /> ·{' '}
                  {fill(a.expected, { date: formatMonth(entry.expectedEnd, labels) })}
                </p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {entry.coursework.map((course) => (
                    <Data
                      key={course}
                      lang={lang}
                      text={course}
                      as="li"
                      className="rounded-full border border-line px-3 py-1 text-xs text-muted"
                    />
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="reveal reveal-d2 rounded-3xl border border-line bg-surface/60 p-8 backdrop-blur">
            <Eyebrow>{a.spoken}</Eyebrow>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {site.languages.map((language) => (
                <li key={language.name} className="rounded-2xl border border-line px-4 py-3">
                  <Data lang={lang} text={language.name} className="block font-display text-2xl" />
                  <Data
                    lang={lang}
                    text={language.level}
                    className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent"
                  />
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <section className="pt-24">
        <Container>
          <div className="reveal relative overflow-hidden rounded-[2rem] border border-line bg-surface px-8 py-12 sm:px-14">
            <div aria-hidden="true" className="absolute -end-10 -top-16 h-56 w-56 rounded-full bg-accent/20 blur-3xl" />
            <Eyebrow className="relative">{t.availability}</Eyebrow>
            <h2 className="relative mt-4 font-display text-4xl font-medium sm:text-5xl">
              {fill(t.availableFrom, { from: from.text })}
            </h2>
            <dl className="relative mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">{t.time}</dt>
                <dd className="mt-1">{fill(t.hoursAWeek, { hours: availability.hoursPerWeek }, rtl)}</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">{t.where}</dt>
                <dd className="mt-1">{fill(t.remoteIn, { timezone: site.personalInfo.timezone }, rtl)}</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">{t.engagements}</dt>
                <dd className="mt-1">{engagements}</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">{t.rates}</dt>
                <dd className="mt-1">{t.ratesShared}</dd>
              </div>
            </dl>
            <div className="relative mt-9 flex flex-wrap gap-4">
              <ButtonLink href={lp('/contact')}>{m.common.startConversation}</ButtonLink>
              <ButtonLink href={lp('/resume')} variant="secondary">
                {m.common.viewResume}
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
