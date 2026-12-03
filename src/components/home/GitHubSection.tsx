import { CountUp } from '@/components/CountUp';
import { Container, SectionHeading } from '@/components/ui';
import { IconArrowUpRight } from '@/components/icons';
import { dirOf, type Locale } from '@/i18n/config';
import { getMessages } from '@/i18n/messages';
import { fill } from '@/i18n/messages/shared';
import { dateLabels, formatMonth } from '@/lib/format';
import type { GitHubLive } from '@/lib/github-repos';

/**
 * Live numbers and recently updated repositories, read from GitHub's public API.
 * Repository names and descriptions are shown exactly as written on GitHub, so they stay English.
 */
export function GitHubSection({ live, lang }: { live: GitHubLive; lang: Locale }) {
  const m = getMessages(lang);
  const h = m.home;
  const rtl = dirOf(lang) === 'rtl';
  const labels = dateLabels(m.date);

  return (
    <section aria-label={h.liveEyebrow} className="pt-24">
      <Container>
        <div className="reveal flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow={h.liveEyebrow} title={h.liveTitle} intro={h.liveIntro} />
          <a
            href={live.profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-accent transition hover:bg-accent/10"
          >
            {h.liveOpen}
            <IconArrowUpRight className="h-4 w-4" />
          </a>
        </div>

        <dl className="reveal mt-10 grid divide-y divide-line overflow-hidden rounded-3xl border border-line bg-surface/60 backdrop-blur sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="px-8 py-6">
            <dt className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">{h.liveFollowers}</dt>
            <dd className="mt-2 font-display text-5xl font-medium text-accent"><CountUp value={live.followers} /></dd>
          </div>
          {live.complete ? (
            <div className="px-8 py-6">
              <dt className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">{h.liveStars}</dt>
              <dd className="mt-2 font-display text-5xl font-medium text-accent"><CountUp value={live.stars} /></dd>
            </div>
          ) : null}
          {live.complete && live.languages.length > 0 ? (
            <div className="px-8 py-6">
              <dt className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">{h.liveLanguages}</dt>
              <dd className="mt-3 flex flex-wrap gap-2" lang="en" dir="ltr">
                {live.languages.map((language) => (
                  <span
                    key={language.name}
                    className="rounded-full border border-line px-2.5 py-1 font-mono text-[11px] text-muted"
                  >
                    {language.name}
                  </span>
                ))}
              </dd>
            </div>
          ) : null}
        </dl>

        <h3 className="reveal mt-12 font-mono text-[11px] uppercase tracking-[0.22em] text-muted">{h.liveRecent}</h3>
        <ul className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {live.recent.map((repo, index) => (
            <li key={repo.name} className={`reveal reveal-d${(index % 3) + 1}`}>
              <a
                href={repo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col rounded-3xl border border-line bg-surface/60 p-6 backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-accent/50"
              >
                <span className="flex items-start justify-between gap-3">
                  <span className="break-all font-mono text-sm font-medium text-fg" lang="en" dir="ltr">
                    {repo.name}
                  </span>
                  <IconArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-muted transition group-hover:text-accent" />
                </span>
                <span className="mt-3 text-sm leading-relaxed text-muted" lang="en" dir="auto">
                  {repo.description ?? h.liveNoDescription}
                </span>
                <span className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-5 text-xs text-muted">
                  {repo.language ? (
                    <span className="font-mono" lang="en" dir="ltr">
                      {repo.language}
                    </span>
                  ) : null}
                  {repo.stars > 0 ? (
                    <span aria-label={fill(h.liveStarsAria, { count: repo.stars }, rtl)}>
                      <span aria-hidden="true">★ </span>
                      <span aria-hidden="true">{repo.stars}</span>
                    </span>
                  ) : null}
                  <span>{fill(h.liveUpdated, { date: formatMonth(repo.pushedAt.slice(0, 7), labels) }, rtl)}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
