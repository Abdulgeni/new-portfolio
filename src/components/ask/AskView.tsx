import Link from 'next/link';
import { PageHero } from '@/components/PageHero';
import { Container, SectionHeading } from '@/components/ui';
import { localePath, type Locale } from '@/i18n/config';
import { getMessages } from '@/i18n/messages';
import { localizedQuickAnswers, localizedStarters } from '@/i18n/quick-answers';
import type { SiteData } from '@/lib/sanitize';
import { AskChat } from './AskChat';

export function AskView({
  site,
  enabled,
  endpoint,
  lang = 'en',
}: {
  site: SiteData;
  /** True when the Gemini key and model are set on the server. */
  enabled: boolean;
  endpoint?: string;
  lang?: Locale;
}) {
  const a = getMessages(lang).ask;
  const answers = localizedQuickAnswers(site, lang);

  return (
    <>
      <PageHero eyebrow={a.eyebrow} title={a.title} intro={a.intro} />

      <section>
        <Container>
          <div className="reveal">
            <SectionHeading eyebrow={a.quickEyebrow} title={a.quickTitle} />
          </div>
          <ul className="mt-10 space-y-3">
            {answers.map((item) => (
              <li key={item.id} className="reveal">
                <details className="group rounded-3xl border border-line bg-surface/60 backdrop-blur open:border-accent/50">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 font-display text-2xl font-medium">
                    {item.question}
                    <span aria-hidden="true" className="text-accent transition group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <div className="px-6 pb-6">
                    <p className="leading-relaxed text-muted">{item.answer}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {item.sources.map((source) => (
                        <Link
                          key={source.href}
                          href={localePath(lang, source.href)}
                          className="rounded-full border border-line px-3 py-1 text-xs text-muted transition hover:border-accent/60 hover:text-fg"
                        >
                          {source.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                </details>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="pt-24">
        <Container>
          <div className="reveal">
            <SectionHeading eyebrow={a.chatEyebrow} title={a.chatTitle} intro={a.chatIntro} />
          </div>
          <div className="reveal mt-10 max-w-3xl">
            <AskChat
              enabled={enabled}
              starters={localizedStarters(lang)}
              email={site.contact.email}
              endpoint={endpoint}
            />
          </div>
        </Container>
      </section>
    </>
  );
}
