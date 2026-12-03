import { Fragment, type ReactNode } from 'react';
import { Container, Eyebrow } from '@/components/ui';
import { dirOf, type Locale } from '@/i18n/config';
import { Data } from '@/i18n/Data';
import { translateData } from '@/i18n/glossary';
import { fill, getMessages } from '@/i18n/messages';
import type { ResumeModel } from '@/lib/resume';
import { PrintButton } from './PrintButton';

function SideBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="break-inside-avoid">
      <h2 className="break-after-avoid font-mono text-[11px] uppercase tracking-[0.25em] text-accent">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

/** A proper name or a link, which stays as written and reads left to right. */
function Latin({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span lang="en" dir="ltr" className={className}>
      {children}
    </span>
  );
}

export function ResumeView({
  resume,
  pdfPath,
  lang = 'en',
}: {
  resume: ResumeModel;
  /** Set only when the PDF file exists in public/, so the page never links to a missing file. */
  pdfPath: string | null;
  lang?: Locale;
}) {
  const m = getMessages(lang);
  const r = m.resume;
  const rtl = dirOf(lang) === 'rtl';

  return (
    <Container className="py-12 sm:py-20 print:max-w-none print:p-0">
      <div className="rise rise-1 flex flex-wrap items-end justify-between gap-6 print:hidden">
        <div>
          <Eyebrow>{m.nav.resume}</Eyebrow>
          <h1 className="page-title mt-3 font-display text-5xl font-medium tracking-tight sm:text-7xl">
            {m.nav.resume}
          </h1>
        </div>
        <div className="flex flex-wrap gap-3">
          <PrintButton
            label={r.print}
            className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-contrast shadow-[0_10px_40px_-12px_var(--accent)] transition hover:-translate-y-0.5"
          />
          {pdfPath ? (
            <a
              href={pdfPath}
              download
              className="rounded-full border border-line bg-surface/60 px-6 py-3 text-sm font-semibold backdrop-blur transition hover:-translate-y-0.5 hover:border-accent/60"
            >
              {r.download}
            </a>
          ) : null}
        </div>
      </div>

      <article
        id="resume-paper"
        className="rise rise-2 mt-10 rounded-[2rem] border border-line bg-surface/70 p-8 backdrop-blur sm:p-12 print:mt-0 print:rounded-none print:border-0 print:bg-transparent print:p-0 print:text-[9.5pt] print:leading-snug"
      >
        <header className="border-b border-line pb-6 print:pb-3">
          <p lang="en" className="font-display text-5xl font-medium tracking-tight print:text-4xl">
            {resume.name}
          </p>
          <Data
            lang={lang}
            text={resume.title}
            as="p"
            className="mt-1 text-xl text-accent print:text-base"
          />
          <p className="mt-3 text-sm text-muted print:text-[9pt]">
            <Data lang={lang} text={resume.location} /> · <Latin>{resume.email}</Latin>
          </p>
          <p className="mt-1 text-sm text-muted print:text-[9pt]">
            <Latin>{resume.links.map((link) => link.url).join(' · ')}</Latin>
          </p>
        </header>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_2.1fr] print:mt-4 print:grid-cols-[1fr_2.1fr] print:gap-6">
          <aside className="space-y-7 print:space-y-4">
            <SideBlock title={r.skills}>
              <dl className="space-y-3 text-sm print:space-y-1.5 print:text-[8.5pt]">
                {resume.skills.map((group) => (
                  <div key={group.group}>
                    <dt className="font-medium">
                      <Data lang={lang} text={group.group} />
                    </dt>
                    <dd className="text-muted">
                      {group.items.map((item, index) => (
                        <Fragment key={item}>
                          {index > 0 ? m.common.comma : null}
                          <Data lang={lang} text={item} />
                        </Fragment>
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
            </SideBlock>

            <SideBlock title={r.education}>
              {resume.education.map((entry) => (
                <div key={entry.institution} className="text-sm print:text-[8.5pt]">
                  <p className="font-medium">
                    {fill(m.about.degreeLine, {
                      degree: translateData(lang, entry.degreeName).text,
                      field: translateData(lang, entry.field).text,
                    })}
                  </p>
                  <p className="text-muted">
                    <Latin>{entry.institution}</Latin>
                    {m.common.comma}
                    <Data lang={lang} text={entry.location} />
                  </p>
                  <p className="text-muted">{entry.expected}</p>
                </div>
              ))}
            </SideBlock>

            <SideBlock title={r.certificates}>
              <ul className="space-y-1.5 text-sm print:space-y-1 print:text-[8.5pt]">
                {resume.certificates.map((certificate) => (
                  <li key={certificate.name}>
                    <Latin>{certificate.name}</Latin>
                    <span className="text-muted">
                      {' · '}
                      <Latin>{certificate.issuer}</Latin>
                    </span>
                  </li>
                ))}
              </ul>
            </SideBlock>

            <SideBlock title={r.courses}>
              <p className="text-sm text-muted print:text-[8.5pt]">
                {fill(r.courseCount, { count: resume.courseCount }, rtl)}
              </p>
              <ul className="mt-2 space-y-1.5 text-sm text-muted print:text-[8pt]">
                {resume.noted.map((note) => (
                  <li key={note.name}>
                    <Latin>{note.name}</Latin>. <Data lang={lang} text={note.disclaimer} />
                  </li>
                ))}
              </ul>
            </SideBlock>

            <SideBlock title={r.languages}>
              <ul className="space-y-1 text-sm print:text-[8.5pt]">
                {resume.languages.map((language) => (
                  <li key={language.name}>
                    <Data lang={lang} text={language.name} />{' '}
                    <span className="text-muted">
                      · <Data lang={lang} text={language.level} />
                    </span>
                  </li>
                ))}
              </ul>
            </SideBlock>
          </aside>

          <div className="space-y-8 print:space-y-4">
            <SideBlock title={r.summary}>
              <Data
                lang={lang}
                text={resume.summary}
                as="p"
                className="leading-relaxed print:text-[9pt]"
              />
            </SideBlock>

            <section>
              <h2 className="break-after-avoid font-mono text-[11px] uppercase tracking-[0.25em] text-accent">
                {r.experience}
              </h2>
              <div className="mt-4 space-y-6 print:space-y-3">
                {resume.experience.map((entry) => (
                  <div key={entry.company} className="break-inside-avoid">
                    <p className="text-lg font-medium print:text-[10.5pt]">
                      <Data lang={lang} text={entry.company} />
                      <span className="text-sm font-normal text-muted">
                        {' · '}
                        <Data lang={lang} text={entry.location} />
                      </span>
                    </p>
                    {entry.roles.map((role) => (
                      <p key={role.title} className="flex flex-wrap justify-between gap-x-4 text-sm print:text-[9pt]">
                        <Data lang={lang} text={role.title} />
                        <span className="font-mono text-xs text-muted print:text-[8pt]">{role.range}</span>
                      </p>
                    ))}
                    <ul className="mt-2 space-y-1.5 text-sm leading-relaxed print:mt-1 print:space-y-0.5 print:text-[8.5pt]">
                      {entry.highlights.map((highlight) => (
                        <li key={highlight} className="flex gap-2.5">
                          <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
                          <Data lang={lang} text={highlight} />
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="break-after-avoid font-mono text-[11px] uppercase tracking-[0.25em] text-accent">
                {r.projects}
              </h2>
              <ul className="mt-4 space-y-3 print:mt-2 print:space-y-1.5">
                {resume.projects.map((project) => (
                  <li key={project.id} className="break-inside-avoid text-sm print:text-[8.5pt]">
                    <p>
                      <span lang="en" className="font-medium">
                        {project.name}
                      </span>
                      <span className="text-muted">
                        {' · '}
                        {project.status}
                        {' · '}
                        <Latin>{project.repo}</Latin>
                      </span>
                    </p>
                    <Data lang={lang} text={project.tagline} as="p" className="text-muted" />
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </article>
    </Container>
  );
}
