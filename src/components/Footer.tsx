import Link from 'next/link';
import { dirOf, localePath, type Locale } from '@/i18n/config';
import { Data } from '@/i18n/Data';
import { translateData } from '@/i18n/glossary';
import { getMessages } from '@/i18n/messages';
import { fill } from '@/i18n/messages/shared';
import { PRIMARY_NAV, SECONDARY_NAV } from '@/lib/nav';
import { getSiteData } from '@/lib/site-data';
import { IconGithub, IconLinkedin, IconMail } from './icons';
import { Container, Eyebrow } from './ui';

const YEAR = new Date().getFullYear();

export function Footer({ lang }: { lang: Locale }) {
  const site = getSiteData();
  const m = getMessages(lang);
  const rtl = dirOf(lang) === 'rtl';
  const year = YEAR;
  const pages = [...PRIMARY_NAV, ...SECONDARY_NAV, { href: '/contact', key: 'contact' as const }];
  const from = translateData(lang, site.availability.from);
  const mode = translateData(lang, site.availability.mode);
  const location = translateData(lang, site.personalInfo.location);

  return (
    <footer data-chrome="" className="mt-24 border-t border-line">
      <Container className="grid gap-12 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-display text-3xl font-semibold">{site.personalInfo.name}</p>
          <Data lang={lang} text={site.positioning.primaryTitle} as="p" className="mt-2 text-accent" />
          <Data
            lang={lang}
            text={site.positioning.oneLine}
            as="p"
            className="mt-4 max-w-sm text-sm leading-relaxed text-muted"
          />
          <p className="mt-6 inline-flex items-center gap-2 text-sm text-muted">
            <span aria-hidden="true" className="pulse-dot h-2 w-2 rounded-full bg-accent" />
            {fill(m.common.available, { from: from.text, hours: site.availability.hoursPerWeek, mode: mode.text }, rtl)}
          </p>
        </div>

        <nav aria-label={m.footer.pages}>
          <Eyebrow>{m.footer.pages}</Eyebrow>
          <ul className="mt-3 space-y-0.5 text-sm">
            {pages.map((page) => (
              <li key={page.href}>
                <Link
                  href={localePath(lang, page.href)}
                  className="inline-block py-1 text-muted transition hover:text-fg"
                >
                  {m.nav[page.key]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <Eyebrow>{m.footer.elsewhere}</Eyebrow>
          <ul className="mt-3 space-y-0.5 text-sm">
            <li>
              <a
                href={site.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2.5 py-1 text-muted transition hover:text-fg"
              >
                <IconGithub className="h-4 w-4 text-accent" />
                GitHub
              </a>
            </li>
            <li>
              <a
                href={site.links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2.5 py-1 text-muted transition hover:text-fg"
              >
                <IconLinkedin className="h-4 w-4 text-accent" />
                LinkedIn
              </a>
            </li>
            <li>
              <a
                href={`mailto:${site.contact.email}`}
                className="group inline-flex items-center gap-2.5 py-1 text-muted transition hover:text-fg"
              >
                <IconMail className="h-4 w-4 text-accent" />
                {site.contact.email}
              </a>
            </li>
          </ul>
        </div>
      </Container>

      <div className="hairline" />
      <Container className="flex flex-col items-start justify-between gap-3 py-6 text-xs text-muted sm:flex-row sm:items-center">
        <p>
          {fill(
            m.footer.copyright,
            { year, name: site.personalInfo.name, location: location.text, timezone: site.personalInfo.timezone },
            rtl,
          )}
        </p>
        <a href="#top" className="inline-block py-1 transition hover:text-fg">
          {m.common.backToTop}
        </a>
      </Container>
    </footer>
  );
}
