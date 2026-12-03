import Link from 'next/link';
import type { ReactNode } from 'react';
import type { ProjectStatus } from '@/lib/constants';
import { STATUS_LABELS } from '@/lib/format';
import { IconArrowUpRight } from './icons';

export function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-6xl px-5 sm:px-8 ${className}`}>{children}</div>;
}

export function Eyebrow({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <p className={`font-mono text-[11px] uppercase tracking-[0.28em] text-accent ${className}`}>
      {children}
    </p>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
}) {
  return (
    <div className="max-w-2xl">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="mt-3 font-display text-4xl font-medium tracking-tight sm:text-5xl">{title}</h2>
      {intro ? <p className="mt-4 leading-relaxed text-muted">{intro}</p> : null}
    </div>
  );
}

type ButtonVariant = 'primary' | 'secondary' | 'ghost';

const BUTTON_BASE =
  'group inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition duration-300';

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'btn-shine bg-accent text-accent-contrast shadow-[0_10px_40px_-12px_var(--accent)] hover:-translate-y-0.5 hover:shadow-[0_16px_50px_-10px_var(--accent)]',
  secondary:
    'border border-line bg-surface/60 text-fg backdrop-blur hover:-translate-y-0.5 hover:border-accent/60',
  ghost: 'text-muted hover:text-fg',
};

export function ButtonLink({
  href,
  children,
  variant = 'primary',
  external = false,
  className = '',
}: {
  href: string;
  children: ReactNode;
  variant?: ButtonVariant;
  external?: boolean;
  className?: string;
}) {
  const classes = `${BUTTON_BASE} ${BUTTON_VARIANTS[variant]} ${className}`;
  if (external) {
    return (
      <a href={href} className={classes} target="_blank" rel="noopener noreferrer">
        {children}
        <IconArrowUpRight className="h-4 w-4" />
      </a>
    );
  }
  return (
    <Link href={href} className={classes}>
      {children}
    </Link>
  );
}

export function StatusBadge({ status, label }: { status: ProjectStatus; label?: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-accent/40 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${status === 'live' ? 'pulse-dot bg-accent' : 'border border-accent'}`}
      />
      {label ?? STATUS_LABELS[status]}
    </span>
  );
}
