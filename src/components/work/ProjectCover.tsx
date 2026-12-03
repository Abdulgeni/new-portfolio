import type { CSSProperties } from 'react';
import { coverScene, seededRandom } from '@/lib/cover';
import { SCENES } from './CoverScenes';
import { CoverStage } from './CoverStage';

const W = 400;
const H = 240;

/**
 * Artwork for a project: a small animated picture of what the project does, on a soft aurora.
 * Each project has its own scene. The same id always draws the same picture.
 */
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
  const Scene = SCENES[coverScene(id, category)];
  const u = `cv-${id}`;
  const rand = seededRandom(id);
  // Where the two light clouds sit behind the picture differs a little for every project.
  const style = {
    '--cv-x1': `${Math.round(8 + rand() * 30)}%`,
    '--cv-y1': `${Math.round(10 + rand() * 40)}%`,
    '--cv-x2': `${Math.round(60 + rand() * 32)}%`,
    '--cv-y2': `${Math.round(50 + rand() * 40)}%`,
  } as CSSProperties;
  const dots = Array.from({ length: 16 }, () => ({
    x: 12 + rand() * 376,
    y: 10 + rand() * 220,
    r: 0.8 + rand() * 1.6,
    d: rand() * 4,
  }));

  return (
    <CoverStage className={className} style={style}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        aria-hidden="true"
        focusable="false"
        preserveAspectRatio={fit === 'whole' ? 'xMidYMid meet' : 'xMidYMid slice'}
        className="cv-art h-full w-full text-accent"
      >
        <defs>
          <linearGradient id={`${u}-acc`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" style={{ stopColor: 'var(--accent)', stopOpacity: 0.34 }} />
            <stop offset="1" style={{ stopColor: 'var(--accent)', stopOpacity: 0.07 }} />
          </linearGradient>
          <linearGradient id={`${u}-beam`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: 'var(--accent)', stopOpacity: 0 }} />
            <stop offset="0.5" style={{ stopColor: 'var(--accent)', stopOpacity: 0.55 }} />
            <stop offset="1" style={{ stopColor: 'var(--accent)', stopOpacity: 0 }} />
          </linearGradient>
        </defs>
        {dots.map((dot, i) => (
          <circle key={i} cx={dot.x} cy={dot.y} r={dot.r} fill="currentColor" className="cv-twinkle" style={{ animationDelay: `${dot.d}s` }} />
        ))}
        <Scene u={u} />
      </svg>
    </CoverStage>
  );
}
