'use client';

import { useEffect, useRef, useState } from 'react';
import { useI18n } from '@/i18n/I18nProvider';

/** The classic code: up up down down left right left right B A. */
const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

export const CELEBRATE_EVENT = 'portfolio:celebrate';

interface Piece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  spin: number;
  angle: number;
  color: string;
}

function isTyping(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && target.matches('input, textarea, select, [contenteditable="true"]');
}

/**
 * Hidden surprises: the Konami code, or three quick clicks on the hero crystal, throws confetti
 * in the palette colors. A short note in the browser console greets anyone who looks there.
 */
export function EasterEggs() {
  const { messages } = useI18n();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [toast, setToast] = useState(false);

  useEffect(() => {
    console.info(
      '%cHello, curious one.%c\nThe code is on github.com/Abdulgeni. I am open to remote work: abdulgeniabdulaziz@gmail.com',
      'font-size:15px;font-weight:700;color:#e0b25a',
      'font-size:12px',
    );
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;
    const ctx = context;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

    let progress = 0;
    let raf = 0;
    let toastTimer = 0;
    let pieces: Piece[] = [];

    const colors = () => {
      const style = getComputedStyle(document.documentElement);
      const list = ['--accent', '--glow-b', '--glow-a', '--fg']
        .map((name) => style.getPropertyValue(name).trim())
        .filter(Boolean);
      return list.length > 0 ? list : ['#e0b25a', '#4f5bd5', '#ffffff'];
    };

    const frame = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces = pieces.filter((p) => p.y < canvas.height + 40);
      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.16;
        p.vx *= 0.992;
        p.angle += p.spin;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      }
      if (pieces.length > 0) raf = window.requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    };

    const celebrate = () => {
      setToast(true);
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => setToast(false), 4800);
      if (reduce.matches) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const palette = colors();
      const burst = (originX: number) =>
        Array.from({ length: 90 }, (): Piece => {
          const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.5;
          const speed = 9 + Math.random() * 11;
          return {
            x: originX,
            y: canvas.height * 0.95,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: 7 + Math.random() * 8,
            spin: (Math.random() - 0.5) * 0.4,
            angle: Math.random() * Math.PI,
            color: palette[Math.floor(Math.random() * palette.length)],
          };
        });
      pieces = [...burst(canvas.width * 0.2), ...burst(canvas.width * 0.8)];
      window.cancelAnimationFrame(raf);
      raf = window.requestAnimationFrame(frame);
    };

    const onKey = (event: KeyboardEvent) => {
      if (isTyping(event.target)) return;
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      progress = key === KONAMI[progress] ? progress + 1 : key === KONAMI[0] ? 1 : 0;
      if (progress === KONAMI.length) {
        progress = 0;
        celebrate();
      }
    };

    window.addEventListener('keydown', onKey);
    window.addEventListener(CELEBRATE_EVENT, celebrate);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener(CELEBRATE_EVENT, celebrate);
      window.cancelAnimationFrame(raf);
      window.clearTimeout(toastTimer);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        data-chrome=""
        className="pointer-events-none fixed inset-0 z-[9999] h-full w-full"
      />
      {toast ? (
        <div role="status" data-chrome="" className="egg-toast">
          {messages.fx.eggFound}
        </div>
      ) : null}
    </>
  );
}
