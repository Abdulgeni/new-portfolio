'use client';

import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  /** 0.35 to 1: how close the particle feels. Closer ones are bigger, faster and brighter. */
  depth: number;
}

interface Comet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

const LINK_DISTANCE = 128;
const POINTER_REACH = 190;

function particleCount(width: number, height: number): number {
  return Math.max(30, Math.min(90, Math.round((width * height) / 19000)));
}

function makeParticles(width: number, height: number): Particle[] {
  return Array.from({ length: particleCount(width, height) }, () => {
    const depth = 0.35 + Math.random() * 0.65;
    const angle = Math.random() * Math.PI * 2;
    const speed = 0.08 + Math.random() * 0.16;
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      vx: Math.cos(angle) * speed * depth,
      vy: Math.sin(angle) * speed * depth,
      size: 0.8 + depth * 1.6,
      depth,
    };
  });
}

/**
 * The light behind every page: slow aurora clouds, a sweeping beam, and a field of drifting
 * stars that link up near the pointer and now and then send a comet across the sky.
 * The colors come from the active palette. With reduced motion it is drawn once and stays still.
 */
export function BackgroundFX() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const glow = glowRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !glow || !context) return;
    const ctx = context;

    const root = document.documentElement;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    let comets: Comet[] = [];
    let color = '#e0b25a';
    let frame = 0;
    let raf = 0;
    let nextComet = performance.now() + 5000 + Math.random() * 6000;
    const pointer = { x: 0, y: 0, active: false };
    let glowX = 0;
    let glowY = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      particles = makeParticles(width, height);
    };

    const readColor = () => {
      const value = getComputedStyle(root).getPropertyValue('--accent').trim();
      if (value) color = value;
    };

    const draw = (now: number, animate: boolean) => {
      const day = root.getAttribute('data-mode') === 'day';
      const strength = day ? 0.55 : 1;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = color;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.lineCap = 'round';

      for (const p of particles) {
        if (animate) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < -20) p.x = width + 20;
          else if (p.x > width + 20) p.x = -20;
          if (p.y < -20) p.y = height + 20;
          else if (p.y > height + 20) p.y = -20;
          if (pointer.active) {
            const dx = pointer.x - p.x;
            const dy = pointer.y - p.y;
            const distance = Math.hypot(dx, dy);
            if (distance < POINTER_REACH && distance > 1) {
              const pull = ((POINTER_REACH - distance) / POINTER_REACH) * 0.035 * p.depth;
              p.x += dx * pull;
              p.y += dy * pull;
            }
          }
        }
        ctx.globalAlpha = (0.3 + p.depth * 0.55) * strength;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < particles.length; i += 1) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j += 1) {
          const b = particles[j];
          const distance = Math.hypot(a.x - b.x, a.y - b.y);
          if (distance > LINK_DISTANCE) continue;
          ctx.globalAlpha = (1 - distance / LINK_DISTANCE) * 0.22 * Math.min(a.depth, b.depth) * strength;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        if (animate && pointer.active) {
          const distance = Math.hypot(a.x - pointer.x, a.y - pointer.y);
          if (distance < POINTER_REACH) {
            ctx.globalAlpha = (1 - distance / POINTER_REACH) * 0.5 * strength;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
      }

      if (animate) {
        if (now > nextComet) {
          const fromLeft = Math.random() < 0.5;
          comets.push({
            x: fromLeft ? -40 : width + 40,
            y: Math.random() * height * 0.5,
            vx: (fromLeft ? 1 : -1) * (7 + Math.random() * 4),
            vy: 2.4 + Math.random() * 2.2,
            life: 1,
          });
          nextComet = now + 9000 + Math.random() * 9000;
        }
        ctx.lineWidth = 1.8;
        comets = comets.filter((c) => c.life > 0);
        for (const c of comets) {
          c.x += c.vx;
          c.y += c.vy;
          c.life -= 0.0085;
          for (let k = 0; k < 6; k += 1) {
            ctx.globalAlpha = Math.max(0, c.life) * (1 - k / 6) * 0.7 * strength;
            ctx.beginPath();
            ctx.moveTo(c.x - c.vx * k * 2.2, c.y - c.vy * k * 2.2);
            ctx.lineTo(c.x - c.vx * (k + 1) * 2.2, c.y - c.vy * (k + 1) * 2.2);
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      if (reduce.matches) {
        draw(now, false);
        return;
      }
      frame += 1;
      if (frame % 24 === 0) readColor();
      draw(now, true);
      if (pointer.active) {
        glowX += (pointer.x - glowX) * 0.12;
        glowY += (pointer.y - glowY) * 0.12;
        glow.style.transform = `translate3d(${glowX}px, ${glowY}px, 0)`;
      }
      raf = window.requestAnimationFrame(tick);
    };

    const start = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(tick);
    };
    const stop = () => {
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
    };

    const onMove = (event: PointerEvent) => {
      if (!finePointer.matches) return;
      if (!pointer.active) {
        glowX = event.clientX;
        glowY = event.clientY;
        glow.style.opacity = '1';
      }
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
      glow.style.opacity = '0';
    };
    const onVisibility = () => {
      if (document.hidden) stop();
      else if (!reduce.matches) start();
    };
    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resize();
        if (reduce.matches) draw(performance.now(), false);
      }, 150);
    };

    readColor();
    resize();
    // Wait for the page to settle so the first paint is never delayed by the animation.
    const begin = () => {
      readColor();
      if (reduce.matches) draw(performance.now(), false);
      else start();
    };
    const idle = 'requestIdleCallback' in window;
    const handle = idle
      ? window.requestIdleCallback(begin, { timeout: 1200 })
      : window.setTimeout(begin, 300);

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('resize', onResize);

    return () => {
      if (idle) window.cancelIdleCallback(handle);
      else window.clearTimeout(handle);
      stop();
      window.clearTimeout(resizeTimer);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      data-chrome=""
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div className="fx-orb fx-orb-a" />
      <div className="fx-orb fx-orb-b" />
      <div className="fx-orb fx-orb-c" />
      <div className="fx-beam" />
      <canvas ref={canvasRef} className="fx-canvas" />
      <div ref={glowRef} className="fx-pointer" />
    </div>
  );
}
