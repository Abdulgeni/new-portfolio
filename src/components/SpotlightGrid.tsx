'use client';

import type { PointerEvent, ReactNode } from 'react';

/**
 * A list whose cards glow where the pointer is. Cards opt in with data-spotlight.
 * It only sets two CSS variables, so nothing re-renders while the pointer moves.
 */
export function SpotlightGrid({ children, className = '' }: { children: ReactNode; className?: string }) {
  const onPointerMove = (event: PointerEvent<HTMLUListElement>) => {
    const card = (event.target as HTMLElement).closest<HTMLElement>('[data-spotlight]');
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    card.style.setProperty('--my', `${event.clientY - rect.top}px`);
  };

  return (
    <ul className={className} onPointerMove={onPointerMove}>
      {children}
    </ul>
  );
}
