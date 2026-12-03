import { createElement as h, type ReactElement } from 'react';
import { PALETTES } from '../theme/themes';
import { STATUS_LABELS } from './format';
import type { SiteData } from './sanitize';
import type { Project } from './work';

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

const C = PALETTES[0].night;

function titleSize(text: string): number {
  if (text.length <= 18) return 104;
  if (text.length <= 30) return 84;
  return 64;
}

/** Every element with more than one child is a flex box, which is what the image renderer needs. */
function frame(children: ReactElement[]): ReactElement {
  return h(
    'div',
    {
      style: {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        width: '100%',
        height: '100%',
        padding: 72,
        backgroundColor: C.bg,
        borderTop: `10px solid ${C.accent}`,
      },
    },
    ...children,
  );
}

function label(text: string, size = 24): ReactElement {
  return h(
    'div',
    { style: { display: 'flex', fontSize: size, letterSpacing: 6, color: C.muted, textTransform: 'uppercase' } },
    text,
  );
}

function chip(text: string): ReactElement {
  return h(
    'div',
    {
      style: {
        display: 'flex',
        padding: '10px 22px',
        border: `2px solid ${C.muted}`,
        borderRadius: 999,
        fontSize: 26,
        color: C.fg,
      },
    },
    text,
  );
}

/** The share image for a project page. */
export function ogProjectElement(project: Project, site: SiteData): ReactElement {
  return frame([
    label(`${site.personalInfo.name} · ${project.category}`),
    h(
      'div',
      { style: { display: 'flex', flexDirection: 'column' } },
      h(
        'div',
        { style: { display: 'flex', fontSize: titleSize(project.name), color: C.fg, lineHeight: 1.05 } },
        project.name,
      ),
      h(
        'div',
        { style: { display: 'flex', marginTop: 28, fontSize: 36, color: C.muted, maxWidth: 1000 } },
        project.tagline,
      ),
    ),
    h(
      'div',
      { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
      h(
        'div',
        { style: { display: 'flex', gap: 14 } },
        h(
          'div',
          {
            style: {
              display: 'flex',
              padding: '10px 22px',
              borderRadius: 999,
              backgroundColor: C.accent,
              fontSize: 26,
              color: C.accentContrast,
            },
          },
          STATUS_LABELS[project.status],
        ),
        ...project.stack.slice(0, 3).map(chip),
      ),
      label(site.links.portfolio.replace(/^https?:\/\//, ''), 22),
    ),
  ]);
}

/** The default share image for every other page. */
export function ogSiteElement(site: SiteData): ReactElement {
  return frame([
    label(site.personalInfo.location),
    h(
      'div',
      { style: { display: 'flex', flexDirection: 'column' } },
      h(
        'div',
        { style: { display: 'flex', fontSize: 40, letterSpacing: 8, color: C.accent, textTransform: 'uppercase' } },
        site.personalInfo.name,
      ),
      h(
        'div',
        { style: { display: 'flex', marginTop: 24, fontSize: 112, color: C.fg, lineHeight: 1.02 } },
        site.positioning.primaryTitle,
      ),
      h(
        'div',
        { style: { display: 'flex', marginTop: 28, fontSize: 36, color: C.muted } },
        site.tagline,
      ),
    ),
    label(site.links.portfolio.replace(/^https?:\/\//, ''), 22),
  ]);
}
