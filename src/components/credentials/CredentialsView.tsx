import { PageHero } from '@/components/PageHero';
import { ButtonLink, Container, SectionHeading } from '@/components/ui';
import { localePath, type Locale } from '@/i18n/config';
import { Data } from '@/i18n/Data';
import { getMessages, type Messages } from '@/i18n/messages';
import { fill } from '@/i18n/messages/shared';
import { groupCredentials, verifiableLink, type Credential } from '@/lib/credentials';
import { dateLabels, formatMonth, type DateLabels } from '@/lib/format';
import type { SiteData } from '@/lib/sanitize';

function CredentialCard({
  credential,
  index,
  lang,
  m,
  labels,
}: {
  credential: Credential;
  index: number;
  lang: Locale;
  m: Messages;
  labels: DateLabels;
}) {
  const c = m.credentials;
  const link = verifiableLink(credential);
  const typeLabel = {
    certificate: c.typeCertificate,
    course: c.typeCourse,
    'exam-prep': c.typeExamPrep,
  }[credential.type];
  return (
    <li
      className={`reveal reveal-d${(index % 3) + 1} flex flex-col rounded-3xl border border-line bg-surface/60 p-6 backdrop-blur`}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="rounded-full border border-accent/40 px-3 py-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
          {typeLabel}
        </span>
        {credential.issued ? (
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
            {formatMonth(credential.issued, labels)}
          </span>
        ) : null}
      </div>
      <h3 lang="en" dir="ltr" className="mt-4 font-display text-2xl font-medium leading-snug rtl:text-end">
        {credential.name}
      </h3>
      <p lang="en" dir="ltr" className="mt-2 text-sm text-muted rtl:text-end">
        {credential.issuer}
      </p>
      {credential.disclaimer ? (
        <Data
          lang={lang}
          text={credential.disclaimer}
          as="p"
          className="mt-3 rounded-xl bg-accent/10 px-3 py-2 text-xs leading-relaxed text-accent"
        />
      ) : null}
      <div className="mt-auto pt-6">
        {link ? (
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-medium transition hover:text-accent"
          >
            {fill(c.verifyAt, { issuer: credential.issuer })}
          </a>
        ) : (
          <span className="text-xs text-muted">{c.pending}</span>
        )}
      </div>
    </li>
  );
}

export function CredentialsView({ site, lang }: { site: SiteData; lang: Locale }) {
  const { certificates, courses } = groupCredentials(site.certifications);
  const m = getMessages(lang);
  const c = m.credentials;
  const lp = (href: string) => localePath(lang, href);
  const labels = dateLabels(m.date);

  return (
    <>
      <PageHero eyebrow={m.nav.credentials} title={c.title} intro={c.intro}>
        <dl className="rise rise-4 mt-10 flex flex-wrap gap-x-12 gap-y-4">
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">{c.certificates}</dt>
            <dd className="font-display text-5xl text-accent">{certificates.length}</dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">{c.coursesAndPrep}</dt>
            <dd className="font-display text-5xl text-accent">{courses.length}</dd>
          </div>
        </dl>
        <p
          role="note"
          className="rise rise-5 mt-8 max-w-3xl rounded-2xl border border-accent/40 bg-accent/10 px-5 py-4 text-sm leading-relaxed text-accent"
        >
          {c.note}
        </p>
      </PageHero>

      <section>
        <Container>
          <div className="reveal">
            <SectionHeading eyebrow={c.certEyebrow} title={c.certTitle} />
          </div>
          <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {certificates.map((credential, index) => (
              <CredentialCard key={credential.name} credential={credential} index={index} lang={lang} m={m} labels={labels} />
            ))}
          </ul>
        </Container>
      </section>

      <section className="pt-24">
        <Container>
          <div className="reveal">
            <SectionHeading eyebrow={c.courseEyebrow} title={c.courseTitle} />
          </div>
          <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {courses.map((credential, index) => (
              <CredentialCard key={credential.name} credential={credential} index={index} lang={lang} m={m} labels={labels} />
            ))}
          </ul>
          <div className="reveal mt-14 flex flex-wrap gap-4">
            <ButtonLink href={lp('/resume')} variant="secondary">
              {m.common.viewResume}
            </ButtonLink>
            <ButtonLink href={lp('/work')}>{m.common.seeTheWork}</ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
