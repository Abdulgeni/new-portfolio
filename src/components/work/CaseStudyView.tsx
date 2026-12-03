import Link from 'next/link';
import { IconArrowRight } from '@/components/icons';
import { ButtonLink, Container, Eyebrow, StatusBadge } from '@/components/ui';
import { localePath, type Locale } from '@/i18n/config';
import { Data } from '@/i18n/Data';
import { getMessages } from '@/i18n/messages';
import { actionLinks, type Project } from '@/lib/work';
import { ProjectCover } from './ProjectCover';

function Narrative({ eyebrow, lang, text }: { eyebrow: string; lang: Locale; text: string }) {
  return (
    <section className="reveal">
      <Eyebrow>{eyebrow}</Eyebrow>
      <Data lang={lang} text={text} as="p" className="mt-4 text-lg leading-relaxed" />
    </section>
  );
}

/** A figure such as "480+" or "27 / 99" reads the same in every language, so it stays as written. */
function MetricValue({ lang, value }: { lang: Locale; value: string }) {
  if (/[A-Za-z]/.test(value)) return <Data lang={lang} text={value} />;
  return <span dir="ltr">{value}</span>;
}

function Term({ children }: { children: string }) {
  return <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">{children}</dt>;
}

function Neighbor({
  project,
  direction,
  lang,
  label,
}: {
  project: Project;
  direction: 'prev' | 'next';
  lang: Locale;
  label: string;
}) {
  return (
    <Link
      href={localePath(lang, `/work/${project.id}`)}
      className={`group flex flex-col rounded-3xl border border-line bg-surface/60 p-6 backdrop-blur transition duration-300 hover:border-accent/50 ${
        direction === 'next' ? 'sm:items-end sm:text-end' : ''
      }`}
    >
      <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-accent">{label}</span>
      <span lang="en" className="mt-3 font-display text-3xl font-medium">
        {project.name}
      </span>
      <Data lang={lang} text={project.tagline} className="mt-2 text-sm text-muted" />
    </Link>
  );
}

/** The full page for one project: what it is, how it was built, and what can be checked. */
export function CaseStudyView({
  project,
  prev,
  next,
  lang = 'en',
}: {
  project: Project;
  prev: Project | null;
  next: Project | null;
  lang?: Locale;
}) {
  const m = getMessages(lang);
  const c = m.case;
  const actions = actionLinks(project);

  return (
    <article>
      <Container className="pt-10 sm:pt-14">
        <Link
          href={localePath(lang, '/work')}
          className="inline-flex items-center gap-2 text-sm text-muted transition hover:text-fg"
        >
          <IconArrowRight className="h-4 w-4 rotate-180 rtl:rotate-0" />
          {c.allWork}
        </Link>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Eyebrow>
            <Data lang={lang} text={project.category} />
          </Eyebrow>
          <StatusBadge status={project.status} label={m.status[project.status]} />
        </div>
        <h1
          lang="en"
          className="mt-4 font-display text-[clamp(3rem,8vw,6rem)] font-medium leading-[0.98] tracking-tight"
        >
          {project.name}
        </h1>
        <Data
          lang={lang}
          text={project.tagline}
          as="p"
          className="mt-5 max-w-3xl text-xl leading-relaxed text-muted"
        />

        {project.statusNote ? (
          <Data
            lang={lang}
            text={project.statusNote}
            as="p"
            className="mt-8 max-w-3xl rounded-2xl border border-accent/40 bg-accent/10 px-5 py-4 text-sm leading-relaxed text-accent"
          />
        ) : null}

        <div className="mt-8 flex flex-wrap gap-4">
          {actions.map((action, index) => (
            <ButtonLink
              key={action.kind}
              href={action.href}
              external
              variant={index === 0 ? 'primary' : 'secondary'}
            >
              {c[action.labelKey]}
            </ButtonLink>
          ))}
        </div>

        <div className="mt-12 overflow-hidden rounded-[2rem] border border-line bg-surface-strong/40">
          <ProjectCover
            id={project.id}
            category={project.category}
            fit="whole"
            className="h-72 w-full sm:h-96"
          />
        </div>
      </Container>

      <Container className="grid gap-14 pt-16 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-12">
          <Narrative eyebrow={c.problem} lang={lang} text={project.problem} />
          <Narrative eyebrow={c.approach} lang={lang} text={project.approach} />
          <Narrative eyebrow={c.outcome} lang={lang} text={project.outcome} />

          {project.verifiedMetrics.length > 0 ? (
            <section className="reveal">
              <Eyebrow>{c.numbers}</Eyebrow>
              <p className="mt-3 text-sm text-muted">{c.numbersNote}</p>
              <dl className="mt-6 grid gap-4 sm:grid-cols-2">
                {project.verifiedMetrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-2xl border border-line bg-surface/60 p-5 backdrop-blur"
                  >
                    <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                      <Data lang={lang} text={metric.label} />
                    </dt>
                    <dd className="mt-2 text-balance font-display text-3xl font-medium text-accent">
                      <MetricValue lang={lang} value={metric.value} />
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : null}
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-3xl border border-line bg-surface/60 p-6 backdrop-blur">
            <Eyebrow>{c.glance}</Eyebrow>
            <dl className="mt-5 space-y-5 text-sm">
              <div>
                <Term>{c.category}</Term>
                <dd className="mt-1">
                  <Data lang={lang} text={project.category} />
                </dd>
              </div>
              {project.role ? (
                <div>
                  <Term>{c.role}</Term>
                  <dd className="mt-1 leading-relaxed">
                    <Data lang={lang} text={project.role} />
                  </dd>
                </div>
              ) : null}
              {project.license ? (
                <div>
                  <Term>{c.license}</Term>
                  <dd className="mt-1" lang="en" dir="ltr">
                    {project.license}
                  </dd>
                </div>
              ) : null}
              <div>
                <Term>{c.builtWith}</Term>
                <dd className="mt-2">
                  <ul className="flex flex-wrap gap-2">
                    {project.stack.map((item) => (
                      <li
                        key={item}
                        lang="en"
                        dir="ltr"
                        className="rounded-full border border-line px-2.5 py-1 font-mono text-[10px] text-muted"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </Container>

      {prev && next ? (
        <Container className="pt-20">
          <nav aria-label={c.moreProjects} className="grid gap-5 sm:grid-cols-2">
            <Neighbor project={prev} direction="prev" lang={lang} label={c.previous} />
            <Neighbor project={next} direction="next" lang={lang} label={c.next} />
          </nav>
        </Container>
      ) : null}
    </article>
  );
}
