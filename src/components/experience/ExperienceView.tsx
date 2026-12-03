import { PageHero } from '@/components/PageHero';
import { ButtonLink, Container, Eyebrow } from '@/components/ui';
import { localePath, type Locale } from '@/i18n/config';
import { Data } from '@/i18n/Data';
import { getMessages } from '@/i18n/messages';
import { dateLabels, formatRange } from '@/lib/format';
import type { SiteData } from '@/lib/sanitize';

export function ExperienceView({ site, lang }: { site: SiteData; lang: Locale }) {
  const m = getMessages(lang);
  const e = m.experience;
  const lp = (href: string) => localePath(lang, href);
  const labels = dateLabels(m.date);

  return (
    <>
      <PageHero eyebrow={m.nav.experience} title={e.title} intro={e.intro} />

      <Container>
        <ol className="relative space-y-8 border-s border-line ps-6 sm:ps-10">
          {site.experience.map((entry, index) => {
            const current = entry.roles.some((role) => role.end === 'present');
            return (
              <li key={entry.id} className={`reveal reveal-d${(index % 3) + 1} relative`}>
                <span
                  aria-hidden="true"
                  className={`absolute -start-[1.9rem] top-9 h-3 w-3 rounded-full border-2 border-accent sm:-start-[2.9rem] ${
                    current ? 'pulse-dot bg-accent' : 'bg-bg'
                  }`}
                />
                <article className="rounded-3xl border border-line bg-surface/60 p-7 backdrop-blur sm:p-9">
                  <div className="flex flex-wrap items-center gap-3">
                    <Eyebrow>
                      <Data lang={lang} text={entry.type} />
                    </Eyebrow>
                    {current ? (
                      <span className="rounded-full border border-accent/40 px-3 py-0.5 font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
                        {e.current}
                      </span>
                    ) : null}
                  </div>

                  <Data
                    lang={lang}
                    text={entry.company}
                    as="h2"
                    className="mt-4 font-display text-4xl font-medium sm:text-5xl"
                    endIfEnglish
                  />
                  <p className="mt-2 text-sm text-muted">
                    <Data lang={lang} text={entry.location} />
                    {entry.workload ? (
                      <>
                        {' · '}
                        <Data lang={lang} text={entry.workload} />
                      </>
                    ) : null}
                  </p>

                  <ul className="mt-6 space-y-3">
                    {entry.roles.map((role) => (
                      <li
                        key={role.title}
                        className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-line pt-3 first:border-t-0 first:pt-0"
                      >
                        <Data lang={lang} text={role.title} className="text-lg font-medium" />
                        <span className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
                          {formatRange(role.start, role.end, labels)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {entry.summary ? (
                    <Data lang={lang} text={entry.summary} as="p" className="mt-6 leading-relaxed text-muted" />
                  ) : null}

                  <ul className="mt-6 space-y-3">
                    {entry.highlights.map((highlight) => (
                      <li key={highlight} className="flex gap-3 leading-relaxed">
                        <span aria-hidden="true" className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                        <Data lang={lang} text={highlight} />
                      </li>
                    ))}
                  </ul>
                </article>
              </li>
            );
          })}
        </ol>

        <div className="reveal mt-14 flex flex-wrap items-center gap-4">
          <ButtonLink href={lp('/work')}>{e.ctaWork}</ButtonLink>
          <ButtonLink href={lp('/resume')} variant="secondary">
            {m.common.viewResume}
          </ButtonLink>
        </div>
      </Container>
    </>
  );
}
