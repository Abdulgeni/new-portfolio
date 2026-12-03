import { PageHero } from '@/components/PageHero';
import { Container, Eyebrow } from '@/components/ui';
import { dirOf, type Locale } from '@/i18n/config';
import { translateData } from '@/i18n/glossary';
import { getMessages } from '@/i18n/messages';
import { fill } from '@/i18n/messages/shared';
import type { SiteData } from '@/lib/sanitize';
import { ContactForm } from './ContactForm';

export function ContactView({ site, lang, endpoint }: { site: SiteData; lang: Locale; endpoint?: string }) {
  const { availability } = site;
  const m = getMessages(lang);
  const c = m.contact;
  const rtl = dirOf(lang) === 'rtl';
  const from = translateData(lang, availability.from);
  const mode = translateData(lang, availability.mode);
  const location = translateData(lang, site.personalInfo.location);

  return (
    <>
      <PageHero eyebrow={m.nav.contact} title={c.title} intro={c.intro} />

      <Container className="grid gap-10 pb-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="reveal rounded-3xl border border-line bg-surface/60 p-7 backdrop-blur sm:p-10">
          <ContactForm toEmail={site.contact.email} endpoint={endpoint} />
        </div>

        <aside className="space-y-5">
          <div className="reveal reveal-d1 rounded-3xl border border-line bg-surface/60 p-7 backdrop-blur">
            <Eyebrow>{c.direct}</Eyebrow>
            <a
              href={`mailto:${site.contact.email}`}
              dir="ltr"
              className="mt-4 block break-all font-display text-2xl font-medium transition hover:text-accent rtl:text-end"
            >
              {site.contact.email}
            </a>
            <p {...location.attrs} className="mt-3 text-sm text-muted">
              {fill('{location} · {timezone}', { location: location.text, timezone: site.personalInfo.timezone }, rtl)}
            </p>
          </div>

          <div className="reveal reveal-d2 rounded-3xl border border-line bg-surface/60 p-7 backdrop-blur">
            <Eyebrow>{m.terms.availability}</Eyebrow>
            <p className="mt-4 flex items-center gap-2 font-medium">
              <span aria-hidden="true" className="pulse-dot h-2 w-2 rounded-full bg-accent" />
              {fill(m.terms.availableFrom, { from: from.text })}
            </p>
            <p className="mt-2 text-sm text-muted">
              {fill(c.capacityLine, { hours: availability.hoursPerWeek, mode: mode.text }, rtl)}
            </p>
          </div>

          <div className="reveal reveal-d3 rounded-3xl border border-line bg-surface/60 p-7 backdrop-blur">
            <Eyebrow>{m.footer.elsewhere}</Eyebrow>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <a href={site.links.github} target="_blank" rel="noopener noreferrer" className="text-muted transition hover:text-fg">
                  GitHub ↗
                </a>
              </li>
              <li>
                <a href={site.links.linkedin} target="_blank" rel="noopener noreferrer" className="text-muted transition hover:text-fg">
                  LinkedIn ↗
                </a>
              </li>
            </ul>
          </div>

          <div className="reveal rounded-3xl border border-dashed border-line p-7">
            <Eyebrow>{c.tipsTitle}</Eyebrow>
            <ul className="mt-4 space-y-2 text-sm leading-relaxed text-muted">
              <li>{c.tip1}</li>
              <li>{c.tip2}</li>
              <li>{c.tip3}</li>
            </ul>
          </div>
        </aside>
      </Container>
    </>
  );
}
