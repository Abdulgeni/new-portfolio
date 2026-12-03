'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

/**
 * The frame around a project picture. It only lets the picture move while it is on screen,
 * so a page with many cards does not animate the ones nobody can see.
 */
export function CoverStage({
  className = '',
  style,
  children,
}: {
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      el.dataset.live = '1';
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) el.dataset.live = '1';
          else delete el.dataset.live;
        }
      },
      { rootMargin: '60px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} style={style} className={`cv-stage ${className}`}>
      {children}
    </div>
  );
}
