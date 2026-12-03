'use client';

import { useMemo, useState, type ChangeEvent } from 'react';
import { SpotlightGrid } from '@/components/SpotlightGrid';
import type { DataText } from '@/i18n/glossary';
import { useI18n } from '@/i18n/I18nProvider';
import { fill } from '@/i18n/messages/shared';
import { ALL, categoriesOf, filterProjects, statusesOf, type ProjectCardData } from '@/lib/work';
import { ProjectCard } from './ProjectCard';

function Chip({
  active,
  onClick,
  children,
  attrs,
}: {
  active: boolean;
  onClick: () => void;
  children: string;
  attrs?: DataText['attrs'];
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      {...attrs}
      className={`rounded-full border px-4 py-2 text-xs font-medium transition ${
        active
          ? 'border-accent bg-accent text-accent-contrast'
          : 'border-line text-muted hover:border-accent/60 hover:text-fg'
      }`}
    >
      {children}
    </button>
  );
}

/** Filter, search and browse every project. The full list is in the page, so it works fast. */
export function WorkExplorer({
  projects,
  categoryLabels = {},
}: {
  projects: ProjectCardData[];
  /** Each category as the page shows it, keyed by its English name. English pages leave this out. */
  categoryLabels?: Record<string, DataText>;
}) {
  const { messages, dir } = useI18n();
  const w = messages.work;
  const rtl = dir === 'rtl';
  const [category, setCategory] = useState(ALL);
  const [status, setStatus] = useState(ALL);
  const [query, setQuery] = useState('');

  const categories = useMemo(() => categoriesOf(projects), [projects]);
  const statuses = useMemo(() => statusesOf(projects), [projects]);
  const visible = useMemo(
    () => filterProjects(projects, { category, status, query }),
    [projects, category, status, query],
  );
  const filtered = category !== ALL || status !== ALL || query.trim() !== '';

  const reset = () => {
    setCategory(ALL);
    setStatus(ALL);
    setQuery('');
  };

  return (
    <div>
      <div className="space-y-6 rounded-3xl border border-line bg-surface/60 p-6 backdrop-blur">
        <div>
          <label htmlFor="work-search" className="font-mono text-[11px] uppercase tracking-[0.25em] text-accent">
            {w.search}
          </label>
          <input
            id="work-search"
            type="search"
            value={query}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setQuery(event.target.value)}
            placeholder={w.placeholder}
            autoComplete="off"
            className="mt-3 w-full rounded-2xl border border-line bg-bg/60 px-5 py-3 text-sm text-fg placeholder:text-muted focus:border-accent focus:outline-none"
          />
        </div>

        <div role="group" aria-label={w.filterCategory}>
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-accent">{w.category}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Chip active={category === ALL} onClick={() => setCategory(ALL)}>
              {w.all}
            </Chip>
            {categories.map((item) => (
              <Chip
                key={item}
                active={category === item}
                onClick={() => setCategory(item)}
                attrs={categoryLabels[item]?.attrs}
              >
                {categoryLabels[item]?.text ?? item}
              </Chip>
            ))}
          </div>
        </div>

        <div role="group" aria-label={w.filterStatus}>
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-accent">{w.status}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Chip active={status === ALL} onClick={() => setStatus(ALL)}>
              {w.all}
            </Chip>
            {statuses.map((item) => (
              <Chip key={item} active={status === item} onClick={() => setStatus(item)}>
                {messages.status[item]}
              </Chip>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-sm text-muted">
          {fill(w.showing, { shown: visible.length, total: projects.length }, rtl)}
        </p>
        {filtered ? (
          <button
            type="button"
            onClick={reset}
            className="rounded-full border border-line px-4 py-2 text-xs font-medium text-muted transition hover:border-accent/60 hover:text-fg"
          >
            {w.clear}
          </button>
        ) : null}
      </div>

      {visible.length > 0 ? (
        <SpotlightGrid className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((project) => (
            <li key={project.id}>
              <ProjectCard project={project} />
            </li>
          ))}
        </SpotlightGrid>
      ) : (
        <div className="mt-6 rounded-3xl border border-dashed border-line p-12 text-center">
          <p className="font-display text-3xl">{w.none}</p>
          <p className="mt-2 text-sm text-muted">{w.noneHint}</p>
          <button
            type="button"
            onClick={reset}
            className="mt-6 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-contrast"
          >
            {w.clear}
          </button>
        </div>
      )}
    </div>
  );
}
