'use client';

import { useEffect, useRef } from 'react';

const HOT = 'a, button, [role="button"], input, textarea, select, summary, label';

/**
 * A soft ring that trails the pointer and swells over anything clickable, plus a small burst
 * wherever you click. Only on devices with a real pointer, never with reduced motion, and it
 * is purely decorative: the normal cursor stays visible.
 */
export function CursorFX() {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!ring || !dot) return;

    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!fine.matches || reduce.matches) return;

    const root = document.documentElement;
    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let raf = 0;
    let seen = false;

    const loop = () => {
      ringX += (targetX - ringX) * 0.18;
      ringY += (targetY - ringY) * 0.18;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      dot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      raf = window.requestAnimationFrame(loop);
    };

    const onMove = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
      if (!seen) {
        seen = true;
        ringX = targetX;
        ringY = targetY;
        root.classList.add('has-cursor-fx');
      }
    };
    const onOver = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      ring.dataset.hot = target?.closest(HOT) ? '1' : '0';
    };
    const onLeave = () => root.classList.remove('has-cursor-fx');
    const onEnter = () => {
      if (seen) root.classList.add('has-cursor-fx');
    };
    const onDown = (event: PointerEvent) => {
      const burst = document.createElement('div');
      burst.className = 'click-burst';
      burst.setAttribute('aria-hidden', 'true');
      burst.setAttribute('data-chrome', '');
      burst.style.left = `${event.clientX}px`;
      burst.style.top = `${event.clientY}px`;
      for (let i = 0; i < 7; i += 1) {
        const spark = document.createElement('span');
        spark.style.setProperty('--a', `${i * (360 / 7) + Math.random() * 20}deg`);
        spark.style.setProperty('--d', `${26 + Math.random() * 22}px`);
        burst.appendChild(spark);
      }
      document.body.appendChild(burst);
      window.setTimeout(() => burst.remove(), 800);
    };

    raf = window.requestAnimationFrame(loop);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerover', onOver, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    document.documentElement.addEventListener('pointerenter', onEnter);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerover', onOver);
      window.removeEventListener('pointerdown', onDown);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      document.documentElement.removeEventListener('pointerenter', onEnter);
      root.classList.remove('has-cursor-fx');
    };
  }, []);

  return (
    <>
      <div ref={ringRef} aria-hidden="true" data-chrome="" className="cursor-ring" />
      <div ref={dotRef} aria-hidden="true" data-chrome="" className="cursor-dot" />
    </>
  );
}
