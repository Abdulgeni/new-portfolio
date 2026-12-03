import type { ReactElement } from 'react';
import { coverMotif, seededRandom, type CoverMotif } from '@/lib/cover';

const W = 400;
const H = 240;

type Rand = () => number;

function Layers({ rand }: { rand: Rand }) {
  return (
    <g fill="none" stroke="currentColor" strokeWidth="1.4">
      {[0, 1, 2].map((i) => {
        const y = 158 - i * 36;
        return (
          <path
            key={i}
            d={`M200 ${y - 58} L318 ${y} L200 ${y + 58} L82 ${y} Z`}
            fill="currentColor"
            fillOpacity={0.05 + i * 0.05}
            strokeOpacity={0.35 + i * 0.3}
          />
        );
      })}
      {Array.from({ length: 16 }, (_, i) => (
        <circle
          key={i}
          cx={30 + rand() * 340}
          cy={20 + rand() * 200}
          r={1.2 + rand() * 2.2}
          fill="currentColor"
          stroke="none"
          fillOpacity={0.35}
        />
      ))}
    </g>
  );
}

function Graph({ rand }: { rand: Rand }) {
  const nodes = Array.from({ length: 10 }, () => ({ x: 40 + rand() * 320, y: 30 + rand() * 180 }));
  return (
    <g stroke="currentColor" strokeWidth="1.2" fill="currentColor">
      {nodes.map((a, i) =>
        [1, 3].map((step) => {
          const b = nodes[(i + step) % nodes.length];
          return (
            <line key={`${i}-${step}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeOpacity={0.3} fill="none" />
          );
        }),
      )}
      {nodes.map((n, i) => (
        <circle key={i} cx={n.x} cy={n.y} r={i % 4 === 0 ? 7 : 4} fillOpacity={i % 4 === 0 ? 0.9 : 0.55} stroke="none" />
      ))}
    </g>
  );
}

function Shield({ rand }: { rand: Rand }) {
  return (
    <g fill="none" stroke="currentColor" strokeWidth="1.4">
      {Array.from({ length: 5 }, (_, row) =>
        Array.from({ length: 12 }, (_, col) => (
          <circle
            key={`${row}-${col}`}
            cx={32 + col * 30}
            cy={28 + row * 44}
            r="1.6"
            fill="currentColor"
            stroke="none"
            fillOpacity={0.12 + rand() * 0.25}
          />
        )),
      )}
      <path
        d="M200 28 L296 62 V124 C296 172 254 200 200 216 C146 200 104 172 104 124 V62 Z"
        fill="currentColor"
        fillOpacity="0.07"
        strokeOpacity="0.85"
      />
      <path d="M200 52 L276 78 V124 C276 160 244 182 200 196" strokeOpacity="0.3" />
      <circle cx="200" cy="112" r="14" strokeOpacity="0.9" />
      <path d="M200 126 V150" strokeOpacity="0.9" strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}

function Phone({ rand }: { rand: Rand }) {
  return (
    <g fill="none" stroke="currentColor" strokeWidth="1.4">
      <g transform="rotate(-9 120 130)" opacity="0.35">
        <rect x="70" y="40" width="96" height="180" rx="16" />
      </g>
      <g transform="rotate(9 290 130)" opacity="0.35">
        <rect x="236" y="40" width="96" height="180" rx="16" />
      </g>
      <rect x="150" y="20" width="100" height="204" rx="18" fill="currentColor" fillOpacity="0.07" />
      <path d="M186 34 H214" strokeLinecap="round" strokeWidth="3" strokeOpacity="0.8" />
      {Array.from({ length: 5 }, (_, i) => (
        <rect
          key={i}
          x="164"
          y={58 + i * 30}
          width={50 + rand() * 56}
          height="14"
          rx="7"
          fill="currentColor"
          fillOpacity={0.18 + rand() * 0.25}
          stroke="none"
        />
      ))}
    </g>
  );
}

function Browser({ rand }: { rand: Rand }) {
  return (
    <g fill="none" stroke="currentColor" strokeWidth="1.4">
      <rect x="48" y="34" width="304" height="172" rx="14" fill="currentColor" fillOpacity="0.06" />
      <path d="M48 64 H352" strokeOpacity="0.5" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={68 + i * 16} cy="49" r="3.5" fill="currentColor" stroke="none" fillOpacity="0.7" />
      ))}
      {Array.from({ length: 5 }, (_, i) => (
        <rect
          key={i}
          x="68"
          y={82 + i * 24}
          width={90 + rand() * 170}
          height="12"
          rx="6"
          fill="currentColor"
          fillOpacity={0.15 + rand() * 0.25}
          stroke="none"
        />
      ))}
    </g>
  );
}

function Orbit({ rand }: { rand: Rand }) {
  const sats = Array.from({ length: 6 }, () => rand() * Math.PI * 2);
  return (
    <g fill="none" stroke="currentColor" strokeWidth="1.3">
      <ellipse cx="200" cy="120" rx="140" ry="48" transform="rotate(-20 200 120)" strokeOpacity="0.5" />
      <ellipse cx="200" cy="120" rx="104" ry="40" transform="rotate(32 200 120)" strokeOpacity="0.4" />
      <circle cx="200" cy="120" r="24" fill="currentColor" fillOpacity="0.2" strokeOpacity="0.9" />
      <circle cx="200" cy="120" r="6" fill="currentColor" stroke="none" />
      {sats.map((angle, i) => (
        <circle
          key={i}
          cx={200 + Math.cos(angle) * (70 + (i % 3) * 30)}
          cy={120 + Math.sin(angle) * (34 + (i % 3) * 16)}
          r={4 + (i % 2) * 2}
          fill="currentColor"
          stroke="none"
          fillOpacity="0.8"
        />
      ))}
    </g>
  );
}

function Flow({ rand }: { rand: Rand }) {
  const boxes = [
    { x: 30, y: 92 },
    { x: 140, y: 40 },
    { x: 140, y: 144 },
    { x: 262, y: 92 },
  ];
  const arrows: Array<[number, number]> = [
    [0, 1],
    [0, 2],
    [1, 3],
    [2, 3],
  ];
  return (
    <g fill="none" stroke="currentColor" strokeWidth="1.4">
      {arrows.map(([from, to]) => (
        <path
          key={`${from}-${to}`}
          d={`M${boxes[from].x + 90} ${boxes[from].y + 28} C ${boxes[from].x + 125} ${boxes[from].y + 28}, ${boxes[to].x - 35} ${boxes[to].y + 28}, ${boxes[to].x} ${boxes[to].y + 28}`}
          strokeOpacity="0.5"
        />
      ))}
      {boxes.map((box, i) => (
        <g key={i}>
          <rect x={box.x} y={box.y} width="90" height="56" rx="14" fill="currentColor" fillOpacity="0.08" strokeOpacity="0.85" />
          <rect x={box.x + 14} y={box.y + 18} width={30 + rand() * 30} height="8" rx="4" fill="currentColor" stroke="none" fillOpacity="0.6" />
          <rect x={box.x + 14} y={box.y + 34} width={20 + rand() * 40} height="6" rx="3" fill="currentColor" stroke="none" fillOpacity="0.3" />
        </g>
      ))}
    </g>
  );
}

const MOTIFS: Record<CoverMotif, (props: { rand: Rand }) => ReactElement> = {
  layers: Layers,
  graph: Graph,
  shield: Shield,
  phone: Phone,
  browser: Browser,
  orbit: Orbit,
  flow: Flow,
};

/** Generated artwork for a project. The same id always draws the same picture. */
export function ProjectCover({
  id,
  category,
  className = '',
  fit = 'fill',
}: {
  id: string;
  category: string;
  className?: string;
  /** "fill" crops to cover the box (cards). "whole" always shows the entire picture. */
  fit?: 'fill' | 'whole';
}) {
  const Motif = MOTIFS[coverMotif(category)];
  const glow = `cover-glow-${id}`;
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio={fit === 'whole' ? 'xMidYMid meet' : 'xMidYMid slice'}
      className={`text-accent ${className}`}
    >
      <defs>
        <radialGradient id={glow} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.2" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${glow})`} />
      <Motif rand={seededRandom(id)} />
    </svg>
  );
}
