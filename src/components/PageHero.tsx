import type { ReactNode } from 'react';
import { Container, Eyebrow } from './ui';

/** The opening block shared by the content pages. */
export function PageHero({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  children?: ReactNode;
}) {
  return (
    <section className="pb-12 pt-16 sm:pb-16 sm:pt-24">
      <Container>
        <Eyebrow className="rise rise-1">{eyebrow}</Eyebrow>
        <h1 className="page-title rise rise-2 mt-4 break-words font-display text-6xl font-medium tracking-tight sm:text-8xl">
          {title}
        </h1>
        <p className="rise rise-3 mt-6 max-w-2xl text-lg leading-relaxed text-muted">{intro}</p>
        {children}
      </Container>
    </section>
  );
}
