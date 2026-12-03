import { ButtonLink, Container, Eyebrow } from './ui';

/** Holds a route's place until its own loop builds the real page. */
export function PagePlaceholder({
  eyebrow,
  title,
  intro,
  loop,
  plans,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  loop: number;
  plans: string[];
}) {
  return (
    <Container className="py-20 sm:py-28">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h1 className="mt-4 font-display text-5xl font-medium tracking-tight sm:text-7xl">{title}</h1>
      <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">{intro}</p>

      <div className="mt-10 max-w-2xl rounded-3xl border border-line bg-surface/60 p-6 backdrop-blur">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-accent">
          Built in Loop {loop}
        </p>
        <ul className="mt-4 space-y-2 text-sm text-muted">
          {plans.map((plan) => (
            <li key={plan} className="flex gap-3">
              <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
              {plan}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-10">
        <ButtonLink href="/" variant="secondary">
          Back home
        </ButtonLink>
      </div>
    </Container>
  );
}
