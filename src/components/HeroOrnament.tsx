/** Decorative crystal for the home hero. Pure SVG, colored by the active palette. */
export function HeroOrnament() {
  return (
    <svg
      viewBox="0 0 400 400"
      aria-hidden="true"
      focusable="false"
      className="h-full w-full text-accent"
    >
      <defs>
        <linearGradient id="crystal-top" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.55" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.05" />
        </linearGradient>
        <linearGradient id="crystal-bottom" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.28" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.02" />
        </linearGradient>
      </defs>

      <g className="orbit orbit-a">
        <ellipse
          cx="200"
          cy="200"
          rx="172"
          ry="64"
          transform="rotate(-24 200 200)"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.55"
          strokeWidth="1.2"
        />
      </g>
      <g className="orbit orbit-b">
        <ellipse
          cx="200"
          cy="200"
          rx="150"
          ry="58"
          transform="rotate(36 200 200)"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.4"
          strokeWidth="1"
        />
      </g>

      <polygon points="200,56 322,200 200,200" fill="url(#crystal-top)" />
      <polygon points="200,56 78,200 200,200" fill="url(#crystal-top)" fillOpacity="0.6" />
      <polygon points="200,344 322,200 200,200" fill="url(#crystal-bottom)" />
      <polygon points="200,344 78,200 200,200" fill="url(#crystal-bottom)" fillOpacity="0.7" />
      <polygon
        points="200,56 322,200 200,344 78,200"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.75"
        strokeWidth="1.2"
      />
      <path
        d="M200 56V344M78 200H322"
        stroke="currentColor"
        strokeOpacity="0.35"
        strokeWidth="1"
      />
      <circle cx="200" cy="200" r="3.5" fill="currentColor" />
    </svg>
  );
}
