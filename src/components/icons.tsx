interface IconProps {
  className?: string;
}

/*
 * The icon set. Every icon is drawn as a clean line plus a soft see-through fill of the same color,
 * so it stays crisp on any palette and in day or night mode. A few have a part that moves a little
 * when the button or link around them is hovered (see the .ic-* rules in globals.css).
 */
const base = {
  width: 20,
  height: 20,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: false,
} as const;

const SOFT = { fill: 'currentColor', fillOpacity: 0.18 } as const;
const SOLID = { fill: 'currentColor', stroke: 'none' } as const;

export function IconMenu({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M4 7h16M4 12h9M4 17h16" />
      <circle cx="18.2" cy="12" r="1.15" {...SOLID} />
    </svg>
  );
}

export function IconClose({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <circle cx="12" cy="12" r="9" strokeOpacity="0.4" {...SOFT} />
      <path d="M9 9l6 6M15 9l-6 6" />
    </svg>
  );
}

export function IconSun({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <circle cx="12" cy="12" r="4.2" {...SOFT} />
      <g className="ic-spin">
        <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
      </g>
    </svg>
  );
}

export function IconMoon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <g className="ic-swing">
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" {...SOFT} />
      </g>
      <path d="M17.6 2.8v3.2M16 4.4h3.2" strokeWidth="1.4" />
      <circle cx="21" cy="7.6" r="0.7" {...SOLID} />
    </svg>
  );
}

export function IconMonitor({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <rect x="3" y="4" width="18" height="12" rx="2.2" {...SOFT} />
      <path d="M8 20h8M12 16v4" />
      <path d="M7 8.5h4" strokeOpacity="0.6" />
    </svg>
  );
}

export function IconPalette({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path
        d="M12 3a9 9 0 1 0 0 18c1.1 0 1.8-.8 1.8-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.8-1.7 1.7-1.7H17a4 4 0 0 0 4-4c0-4.4-4-8.2-9-8.2z"
        {...SOFT}
      />
      <circle cx="7.5" cy="11" r="1.15" {...SOLID} />
      <circle cx="10.5" cy="7.5" r="1.15" {...SOLID} />
      <circle cx="15" cy="7.5" r="1.15" {...SOLID} />
    </svg>
  );
}

export function IconPause({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <rect x="6.5" y="5" width="3.6" height="14" rx="1.4" {...SOLID} />
      <rect x="13.9" y="5" width="3.6" height="14" rx="1.4" {...SOLID} />
    </svg>
  );
}

export function IconPlay({ className }: IconProps) {
  return (
    <svg {...base} strokeWidth={2.2} className={className}>
      <path d="M8 5.2v13.6l11-6.8z" fill="currentColor" />
    </svg>
  );
}

/** Points toward the end of a line, so it is mirrored in right-to-left languages. */
export function IconArrowRight({ className }: IconProps) {
  return (
    <svg {...base} strokeWidth={2} className={`${className ?? ''} rtl:-scale-x-100`.trim()}>
      <path d="M4.5 12h14.5M13 6.2l5.8 5.8-5.8 5.8" />
    </svg>
  );
}

export function IconArrowUpRight({ className }: IconProps) {
  return (
    <svg {...base} strokeWidth={2} className={className}>
      <g className="ic-lift">
        <path d="M7 17L17 7M8.5 7H17v8.5" />
      </g>
    </svg>
  );
}

export function IconSparkle({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <g className="ic-pop">
        <path d="M11 3l2.1 5.9L19 11l-5.9 2.1L11 19l-2.1-5.9L3 11l5.9-2.1z" {...SOFT} />
      </g>
      <path d="M19 3v4M17 5h4" strokeWidth="1.5" />
      <circle cx="19.2" cy="18.6" r="1.2" {...SOLID} />
    </svg>
  );
}

export function IconGlobe({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <circle cx="12" cy="12" r="9" {...SOFT} />
      <path d="M3 12h18" />
      <path d="M4.2 7.5h15.6M4.2 16.5h15.6" strokeOpacity="0.5" />
      <path
        className="ic-flip"
        d="M12 3c2.6 2.7 3.9 5.7 3.9 9s-1.3 6.3-3.9 9c-2.6-2.7-3.9-5.7-3.9-9S9.4 5.7 12 3Z"
      />
    </svg>
  );
}

export function IconSearch({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <g className="ic-zoom">
        <circle cx="11" cy="11" r="6.5" {...SOFT} />
        <path d="M8 9.4a3.5 3.5 0 0 1 2.3-1.7" strokeOpacity="0.7" />
      </g>
      <path d="M16 16l4.5 4.5" />
    </svg>
  );
}

export function IconGithub({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path
        d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"
        {...SOLID}
      />
    </svg>
  );
}

export function IconLinkedin({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <rect x="3" y="3" width="18" height="18" rx="4.5" {...SOFT} />
      <path d="M8 10.5V17M8 7.4v.1M12 17v-6.5M12 13.3c0-1.7 1.2-2.9 2.8-2.9s2.7 1.1 2.7 3V17" />
    </svg>
  );
}

export function IconMail({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <rect x="3" y="5" width="18" height="14" rx="3" {...SOFT} />
      <path d="M4.5 7.8L12 13.2l7.5-5.4" />
    </svg>
  );
}

export function IconPin({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M12 21s6.5-5.6 6.5-11a6.5 6.5 0 0 0-13 0c0 5.4 6.5 11 6.5 11z" {...SOFT} />
      <circle cx="12" cy="10" r="2.3" />
    </svg>
  );
}
