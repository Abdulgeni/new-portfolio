import Link from 'next/link';
import { PageHero } from '@/components/PageHero';
import { IconArrowRight } from '@/components/icons';
import { ButtonLink, Container, Eyebrow, SectionHeading } from '@/components/ui';
import { PROCESS, SERVICES } from '@/content/pages';
import { dirOf, localePath, type Locale } from '@/i18n/config';
import { Data } from '@/i18n/Data';
import { translateData } from '@/i18n/glossary';
import { getMessages } from '@/i18n/messages';
import { fill } from '@/i18n/messages/shared';
import type { SiteData } from '@/lib/sanitize';

const CHIP =
  'inline-block rounded-full border border-line px-3 py-1 text-xs text-muted transition hover:border-accent/60 hover:text-fg';

export function ServicesView({ site, lang }: { site: SiteData; lang: Locale }) {
  const { availability } = site;
  const m = getMessages(lang);
  const s = m.services;
  const t = m.terms;
  const rtl = dirOf(lang) === 'rtl';
  const lp = (href: string) => localePath(lang, href);
  const nameOf = (id: string) => site.projects.find((project) => project.id === id)?.name ?? id;
  const from = translateData(lang, availability.from);
  const engagements = availability.engagementTypes
    .map((type) => translateData(lang, type).text)
    .join(m.common.comma);

  return (
    <>
      <PageHero eyebrow={m.nav.services} title={s.title} intro={s.intro} />

      <Container>
        <ul className="grid gap-5 md:grid-cols-2">
          {SERVICES.map((service, index) => (
            <li
              key={service.id}
              className={`reveal reveal-d${(index % 2) + 1} flex flex-col rounded-3xl border border-line bg-surface/60 p-8 backdrop-blur`}
            >
              <span className="font-mono text-xs text-accent">{String(index + 1).padStart(2, '0')}</span>
              <Data
                lang={lang}
                text={service.title}
                as="h2"
                className="mt-3 font-display text-3xl font-medium first-letter:uppercase sm:text-4xl"
              />
              <Data lang={lang} text={service.summary} as="p" className="mt-4 leading-relaxed text-muted" />

              <div className="mt-auto pt-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">{s.seeItIn}</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {service.evidence.map((id) => (
                    <li key={id}>
                      <Link href={lp(`/work/${id}`)} lang="en" className={CHIP}>
                        {nameOf(id)}
                      </Link>
                    </li>
                  ))}
                  {service.experienceId ? (
                    <li>
                      <Link href={lp('/experience')} className={CHIP}>
                        {s.postworkExperience}
                      </Link>
                    </li>
                  ) : null}
                </ul>
              </div>
            </li>
          ))}
        </ul>
      </Container>

      <section className="pt-24">
        <Container>
          <div className="reveal">
            <SectionHeading eyebrow={s.howEyebrow} title={s.howTitle} intro={s.howIntro} />
          </div>
          <ol className="mt-12 grid gap-5 md:grid-cols-3">
            {PROCESS.map((step, index) => (
              <li
                key={step.title}
                className={`reveal reveal-d${(index % 3) + 1} flex flex-col rounded-3xl border border-line bg-surface/60 p-7 backdrop-blur`}
              >
                <span className="font-display text-5xl text-accent">{index + 1}</span>
                <Data lang={lang} text={step.title} as="h3" className="mt-4 font-display text-2xl font-medium" />
                <Data lang={lang} text={step.text} as="p" className="mt-3 text-sm leading-relaxed text-muted" />
                <Link
                  href={lp(`/work/${step.projectId}`)}
                  className="group mt-auto inline-flex items-center gap-2 pt-5 text-sm font-medium"
                >
                  {fill(m.common.seeIn, { project: nameOf(step.projectId) })}
                  <IconArrowRight className="h-4 w-4 transition group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                </Link>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="pt-24">
        <Container>
          <div className="reveal relative overflow-hidden rounded-[2rem] border border-line bg-surface px-8 py-12 sm:px-14">
            <div aria-hidden="true" className="absolute -start-10 -top-16 h-56 w-56 rounded-full bg-accent/20 blur-3xl" />
            <Eyebrow className="relative">{s.termsEyebrow}</Eyebrow>
            <dl className="relative mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">{t.start}</dt>
                <dd className="mt-1">{fill(t.availableFrom, { from: from.text })}</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">{t.capacity}</dt>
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
            <h2 className="relative mt-10 font-display text-4xl font-medium sm:text-5xl">{s.ctaTitle}</h2>
            <div className="relative mt-8 flex flex-wrap gap-4">
              <ButtonLink href={lp('/contact')}>{m.common.startConversation}</ButtonLink>
              <ButtonLink href={lp('/work')} variant="secondary">
                {m.common.seeTheWork}
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
