'use client';

import { useRef, type PointerEvent, type ReactNode } from 'react';
import { CELEBRATE_EVENT } from './EasterEggs';

const MAX_TILT = 11;

/**
 * Wraps the hero crystal. With a mouse, the crystal leans toward the pointer and catches a little
 * light. Three quick clicks on it throw confetti. Touch screens and reduced motion get no tilt.
 */
export function HeroStage({ className = '', children }: { className?: string; children: ReactNode }) {
  const tiltRef = useRef<HTMLDivElement>(null);
  const clicks = useRef<number[]>([]);

  const lean = (event: PointerEvent<HTMLDivElement>) => {
    const tilt = tiltRef.current;
    if (!tilt || event.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    tilt.style.setProperty('--hs-ry', `${(x * MAX_TILT * 2).toFixed(2)}deg`);
    tilt.style.setProperty('--hs-rx', `${(-y * MAX_TILT * 2).toFixed(2)}deg`);
    tilt.style.setProperty('--hs-gx', `${((x + 0.5) * 100).toFixed(1)}%`);
    tilt.style.setProperty('--hs-gy', `${((y + 0.5) * 100).toFixed(1)}%`);
    tilt.dataset.hover = '1';
  };

  const rest = () => {
    const tilt = tiltRef.current;
    if (!tilt) return;
    tilt.style.setProperty('--hs-ry', '0deg');
    tilt.style.setProperty('--hs-rx', '0deg');
    delete tilt.dataset.hover;
  };

  const count = () => {
    const now = Date.now();
    clicks.current = [...clicks.current.filter((at) => now - at < 700), now];
    if (clicks.current.length >= 3) {
      clicks.current = [];
      window.dispatchEvent(new Event(CELEBRATE_EVENT));
    }
  };

  return (
    <div className={className} onPointerMove={lean} onPointerLeave={rest} onClick={count}>
      <div ref={tiltRef} className="hero-tilt h-full w-full">
        {children}
        <span aria-hidden="true" className="hero-glare" />
      </div>
    </div>
  );
}
