'use client';

import Link from 'next/link';
import { IconArrowRight } from '@/components/icons';
import { StatusBadge } from '@/components/ui';
import { useI18n } from '@/i18n/I18nProvider';
import { Shown } from '@/i18n/Shown';
import type { ProjectCardData } from '@/lib/work';
import { ProjectCover } from './ProjectCover';

/** One project on the Work page. The whole card is the link to its case study. */
export function ProjectCard({ project }: { project: ProjectCardData }) {
  const { messages, path } = useI18n();
  const category = project.shown?.category ?? { text: project.category, attrs: {} };
  const tagline = project.shown?.tagline ?? { text: project.tagline, attrs: {} };
  const statusNote = project.shown?.statusNote ?? (project.statusNote ? { text: project.statusNote, attrs: {} } : null);

  return (
    <Link
      href={path(`/work/${project.id}`)}
      data-spotlight=""
      className="spotlight group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-surface/60 backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-accent/50"
    >
      <div className="h-36 overflow-hidden border-b border-line bg-surface-strong/50">
        <ProjectCover
          id={project.id}
          category={project.category}
          className="h-full w-full transition duration-700 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-3">
          <Shown
            value={category}
            as="p"
            className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted"
          />
          <StatusBadge status={project.status} label={messages.status[project.status]} />
        </div>
        <h3 className="mt-4 font-display text-3xl font-medium" lang="en">
          {project.name}
        </h3>
        <Shown value={tagline} as="p" className="mt-3 text-sm leading-relaxed text-muted" />
        {statusNote ? (
          <Shown
            value={statusNote}
            as="p"
            className="mt-4 rounded-xl bg-accent/10 px-3 py-2 text-xs leading-relaxed text-accent"
          />
        ) : null}
        <ul className="mt-5 flex flex-wrap gap-2">
          {project.stack.slice(0, 4).map((item) => (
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
        <span className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-medium">
          {messages.work.readCase}
          <IconArrowRight className="h-4 w-4 transition group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
