'use client';

import { ButtonLink, Container, Eyebrow } from '@/components/ui';
import { Accent } from '@/i18n/Accent';
import { useI18n } from '@/i18n/I18nProvider';

export default function NotFound() {
  const { messages, path } = useI18n();
  const t = messages.notFound;
  return (
    <Container className="flex min-h-[60vh] flex-col items-start justify-center py-24">
      <Eyebrow>{t.eyebrow}</Eyebrow>
      <h1 className="mt-4 font-display text-6xl font-medium tracking-tight sm:text-8xl">
        <Accent text={t.title} />
      </h1>
      <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">{t.body}</p>
      <div className="mt-10 flex flex-wrap gap-4">
        <ButtonLink href={path('/')}>{t.home}</ButtonLink>
        <ButtonLink href={path('/work')} variant="secondary">
          {t.work}
        </ButtonLink>
      </div>
    </Container>
  );
}
