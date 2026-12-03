import Link from 'next/link';
import { CountUp } from '@/components/CountUp';
import { HeroGlobe } from '@/components/HeroGlobe';
import { HeroStage } from '@/components/HeroStage';
import { IconArrowRight, IconPin } from '@/components/icons';
import { GitHubSection } from '@/components/home/GitHubSection';
import { Marquee } from '@/components/Marquee';
import { SpotlightGrid } from '@/components/SpotlightGrid';
import { ButtonLink, Container, Eyebrow, SectionHeading, StatusBadge } from '@/components/ui';
import { ProjectCover } from '@/components/work/ProjectCover';
import { dirOf, localePath, type Locale } from '@/i18n/config';
import { Accent } from '@/i18n/Accent';
import { Data } from '@/i18n/Data';
import { translateData } from '@/i18n/glossary';
import { getMessages } from '@/i18n/messages';
import { fill } from '@/i18n/messages/shared';
import { FEATURED_ORDER } from '@/lib/featured';
import { dateLabels, formatRange } from '@/lib/format';
import type { GitHubLive } from '@/lib/github-repos';
import { resolveProof } from '@/lib/proof';
import type { SiteData } from '@/lib/sanitize';
import { marqueeSkills } from '@/lib/skills';
import { statsCaption, type PublicStats } from '@/lib/stats';

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Styles the accent word in the title (AI, or its translation) without hardcoding the title itself. */
function Title({ text, accents }: { text: string; accents: string[] }) {
  const words = accents.filter(Boolean);
  const pattern = new RegExp(`(${words.map(escapeRegExp).join('|')})`);
  return (
    <>
      {text.split(pattern).map((part, index) =>
        words.includes(part) ? (
          <span key={index} className="gold-text italic">
            {part}
          </span>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </>
  );
}

/** Long statements get a smaller type size than short numbers. */
function valueSize(value: string): string {
  if (value.length <= 12) return 'text-6xl';
  if (value.length <= 28) return 'text-4xl';
  return 'text-2xl leading-snug';
}

export function HomeView({
  site,
  stats,
  lang,
  live = null,
}: {
  site: SiteData;
  stats: PublicStats;
  lang: Locale;
  live?: GitHubLive | null;
}) {
  const { availability } = site;
  const m = getMessages(lang);
  const h = m.home;
  const rtl = dirOf(lang) === 'rtl';
  const lp = (href: string) => localePath(lang, href);
  const labels = dateLabels(m.date);
  const title = translateData(lang, site.positioning.primaryTitle);
  const from = translateData(lang, availability.from);
  const mode = translateData(lang, availability.mode);
  const location = translateData(lang, site.personalInfo.location);
  const focus = availability.focus.map((item) => translateData(lang, item).text).join(' · ');
  const available = fill(m.common.available, { from: from.text, hours: availability.hoursPerWeek, mode: mode.text }, rtl);

  const featured = FEATURED_ORDER.map((id) => site.projects.find((project) => project.id === id)).filter(
    (project): project is (typeof site.projects)[number] => Boolean(project),
  );
  const proof = resolveProof(site);
  const skills = marqueeSkills(site).map((skill) => translateData(lang, skill));
  const buildingSince = site.experience.find((entry) => entry.id === 'independent')?.roles[0]?.start;

  return (
    <>
      <section>
        <Container className="grid items-center gap-12 pb-20 pt-14 sm:pt-20 lg:grid-cols-[1.2fr_0.8fr] lg:pb-28">
          <div>
            <p className="rise rise-1 inline-flex items-center gap-2.5 rounded-full border border-line bg-surface/60 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-muted backdrop-blur">
              <span aria-hidden="true" className="pulse-dot h-2 w-2 rounded-full bg-accent" />
              {available}
            </p>

            <p className="rise rise-2 mt-8 font-mono text-xs uppercase tracking-[0.35em] text-muted">
              {site.personalInfo.name}
            </p>
            <h1
              {...title.attrs}
              className="hero-title rise rise-3 mt-4 font-display font-medium leading-[0.95] tracking-tight"
            >
              <Title text={title.text} accents={[h.titleAccent, 'AI']} />
            </h1>
            <Data lang={lang} text={site.tagline} as="p" className="rise rise-4 mt-6 text-lg text-accent" />
            <Data
              lang={lang}
              text={site.summary.short}
              as="p"
              className="rise rise-4 mt-5 max-w-xl text-lg leading-relaxed text-muted"
            />

            <div className="rise rise-5 mt-9 flex flex-wrap items-center gap-4">
              <ButtonLink href={lp('/contact')}>{m.common.hireMe}</ButtonLink>
              <ButtonLink href={lp('/work')} variant="secondary">
                {h.viewWork}
              </ButtonLink>
            </div>

            <p {...location.attrs} className="rise rise-5 mt-8 flex items-center gap-2 text-sm text-muted">
              <IconPin className="h-4 w-4 shrink-0 text-accent" />
              {fill('{location} · {timezone}', { location: location.text, timezone: site.personalInfo.timezone }, rtl)}
            </p>
          </div>

          <HeroStage className="rise rise-3 relative mx-auto aspect-square w-full max-w-md">
            <div aria-hidden="true" className="absolute inset-10 rounded-full bg-accent/15 blur-3xl" />
            <div className="crystal-float relative h-full w-full">
              <HeroGlobe label={location.text.split(/[,\u060c]/)[0].trim()} />
            </div>
          </HeroStage>
        </Container>
      </section>

      <section aria-label={h.numbers} className="reveal">
        <Container>
          <dl className="grid divide-y divide-line overflow-hidden rounded-3xl border border-line bg-surface/60 backdrop-blur sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="px-8 py-7">
              <dt className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
                {h.repos}
              </dt>
              <dd className="mt-2 font-display text-6xl font-medium text-accent"><CountUp value={stats.publicRepos} /></dd>
              {stats.repoSource === 'github' ? (
                <p className="mt-2 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                  <span aria-hidden="true" className="pulse-dot h-1.5 w-1.5 rounded-full bg-accent" />
                  {h.fromGithub}
                </p>
              ) : null}
            </div>
            <div className="px-8 py-7">
              <dt className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
                {h.deployments}
              </dt>
              <dd className="mt-2 font-display text-6xl font-medium text-accent"><CountUp value={stats.liveDeployments} /></dd>
            </div>
            {buildingSince ? (
              <div className="px-8 py-7">
                <dt className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
                  {h.since}
                </dt>
                <dd className="mt-2 font-display text-6xl font-medium text-accent">{buildingSince}</dd>
              </div>
            ) : null}
          </dl>
          <p className="mt-3 text-xs text-muted">{statsCaption(stats, { live: h.captionLive, owner: h.captionOwner }, rtl)}</p>
        </Container>
      </section>

      <section aria-label={h.technologies} className="reveal pt-16">
        <Marquee items={skills} label={h.technologiesLabel} />
      </section>

      <section className="pt-24">
        <Container>
          <div className="reveal flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              eyebrow={h.selectedEyebrow}
              title={h.selectedTitle}
              intro={h.selectedIntro}
            />
            <ButtonLink href={lp('/work')} variant="ghost">
              {h.allProjects} <IconArrowRight className="h-4 w-4" />
            </ButtonLink>
          </div>

          <SpotlightGrid className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((project, index) => (
              <li key={project.id} className={`reveal reveal-d${(index % 3) + 1}`}>
                <Link
                  href={lp(`/work/${project.id}`)}
                  data-spotlight=""
                  className="spotlight group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-surface/60 backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-accent/50"
                >
                  <ProjectCover
                    id={project.id}
                    category={project.category}
                    className="aspect-[5/3] w-full border-b border-line"
                  />
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-start justify-between gap-3">
                      <Data
                        lang={lang}
                        text={project.category}
                        as="p"
                        className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted"
                      />
                      <StatusBadge status={project.status} label={m.status[project.status]} />
                    </div>
                    <h3 className="mt-5 font-display text-3xl font-medium" lang="en">
                      {project.name}
                    </h3>
                    <Data
                      lang={lang}
                      text={project.tagline}
                      as="p"
                      className="mt-3 text-sm leading-relaxed text-muted"
                    />
                    {project.statusNote ? (
                      <Data
                        lang={lang}
                        text={project.statusNote}
                        as="p"
                        className="mt-4 rounded-xl bg-accent/10 px-3 py-2 text-xs leading-relaxed text-accent"
                      />
                    ) : null}
                    <ul className="mt-5 flex flex-wrap gap-2">
                      {project.stack.slice(0, 4).map((item) => (
                        <li
                          key={item}
                          className="rounded-full border border-line px-2.5 py-1 font-mono text-[10px] text-muted"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                    <span className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-medium">
                      {h.readCase}
                      <IconArrowRight className="h-4 w-4 transition group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </SpotlightGrid>
        </Container>
      </section>

      {proof.length > 0 ? (
        <section className="pt-24">
          <Container>
            <div className="reveal">
              <SectionHeading
                eyebrow={h.proofEyebrow}
                title={h.proofTitle}
                intro={h.proofIntro}
              />
            </div>

            <ul className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {proof.map((tile, index) => (
                <li key={`${tile.projectId}-${tile.label}`} className={`reveal reveal-d${(index % 3) + 1}`}>
                  <Link
                    href={lp(`/work/${tile.projectId}`)}
                    className="flex h-full flex-col justify-between rounded-3xl border border-line bg-surface/60 p-7 backdrop-blur transition duration-300 hover:border-accent/50"
                  >
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted" lang="en">
                      {tile.project}
                    </p>
                    <Data
                      lang={lang}
                      text={tile.value}
                      as="p"
                      className={`mt-6 text-balance font-display font-medium text-accent ${valueSize(translateData(lang, tile.value).text)}`}
                    />
                    <Data lang={lang} text={tile.label} as="p" className="mt-3 text-sm text-muted" />
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      ) : null}

      {live ? <GitHubSection live={live} lang={lang} /> : null}

      <section className="pt-24">
        <Container>
          <div className="reveal flex flex-wrap items-end justify-between gap-6">
            <SectionHeading eyebrow={h.experienceEyebrow} title={h.experienceTitle} />
            <ButtonLink href={lp('/experience')} variant="ghost">
              {h.fullTimeline} <IconArrowRight className="h-4 w-4" />
            </ButtonLink>
          </div>

          <ul className="mt-12 grid gap-5 md:grid-cols-3">
            {site.experience.map((entry, index) => (
              <li
                key={entry.id}
                className={`reveal reveal-d${(index % 3) + 1} rounded-3xl border border-line bg-surface/60 p-6 backdrop-blur`}
              >
                <Data
                  lang={lang}
                  text={entry.type}
                  as="p"
                  className="font-mono text-[11px] uppercase tracking-[0.28em] text-accent"
                />
                <Data
                  lang={lang}
                  text={entry.company}
                  as="h3"
                  className="mt-4 font-display text-2xl font-medium"
                  endIfEnglish
                />
                <ul className="mt-4 space-y-2">
                  {entry.roles.map((role) => (
                    <li key={role.title} className="text-sm text-muted">
                      <Data lang={lang} text={role.title} className="text-fg" />
                      <br />
                      {formatRange(role.start, role.end, labels)}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="pt-24">
        <Container>
          <div className="reveal relative overflow-hidden rounded-[2rem] border border-line bg-surface px-8 py-14 text-center sm:px-16">
            <div aria-hidden="true" className="absolute inset-x-0 -top-24 mx-auto h-48 w-2/3 rounded-full bg-accent/20 blur-3xl" />
            <Eyebrow className="relative">{h.ctaEyebrow}</Eyebrow>
            <h2 className="relative mt-4 font-display text-4xl font-medium tracking-tight sm:text-6xl">
              <Accent text={h.ctaTitle} />
            </h2>
            <p className="relative mx-auto mt-5 max-w-xl text-muted">{fill(h.ctaBody, { focus }, rtl)}</p>
            <div className="relative mt-9 flex flex-wrap justify-center gap-4">
              <ButtonLink href={lp('/contact')}>{h.ctaStart}</ButtonLink>
              <ButtonLink href={lp('/resume')} variant="secondary">
                {h.ctaResume}
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
