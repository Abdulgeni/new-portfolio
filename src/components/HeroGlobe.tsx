'use client';

import { useEffect, useRef } from 'react';
import { ADDIS_ABABA, ROUTE_CITIES, arcPoints, landDots, rotator, toVec, type Vec3 } from '@/lib/globe';

type Rgb = readonly [number, number, number];

interface Ring {
  /** Tilt of the ring toward the viewer, in radians. */
  tilt: number;
  /** Turn of the tilted ring around the line of sight, in radians. */
  roll: number;
  /** Distance from the centre, as a multiple of the globe's radius. */
  radius: number;
  /** Radians per second. The sign sets the direction. */
  speed: number;
  phase: number;
  tags: readonly string[];
}

/** What he builds, drawn as tags circling the world he builds it for. */
const RINGS: readonly Ring[] = [
  { tilt: 1.12, roll: -0.38, radius: 1.5, speed: 0.2, phase: 0.4, tags: ['RAG', 'MCP', 'Mobile'] },
  { tilt: 0.58, roll: 0.46, radius: 1.68, speed: -0.15, phase: 2.2, tags: ['Agents', 'SaaS', 'Security'] },
];

const LIGHT: Vec3 = (() => {
  const length = Math.hypot(-0.42, 0.5, 0.76);
  return [-0.42 / length, 0.5 / length, 0.76 / length];
})();

const DOTS = landDots(2.6);
const GRATICULE: Vec3[][] = (() => {
  const lines: Vec3[][] = [];
  for (let lon = -180; lon < 180; lon += 30) {
    const line: Vec3[] = [];
    for (let lat = -90; lat <= 90; lat += 6) line.push(toVec(lon, lat));
    lines.push(line);
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    const line: Vec3[] = [];
    for (let lon = -180; lon <= 180; lon += 6) line.push(toVec(lon, lat));
    lines.push(line);
  }
  return lines;
})();
const ROUTES = ROUTE_CITIES.map((city) => ({ at: city.at, points: arcPoints(ADDIS_ABABA, city.at, 56) }));
const ADDIS_VEC = toVec(ADDIS_ABABA[0], ADDIS_ABABA[1]);

const TAU = Math.PI * 2;
const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));
const smooth = (edge0: number, edge1: number, n: number) => {
  const t = clamp((n - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};
const rgba = (c: Rgb, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

function ringPoint(ring: Ring, angle: number): Vec3 {
  const x = Math.cos(angle) * ring.radius;
  const z = Math.sin(angle) * ring.radius;
  const y1 = -z * Math.sin(ring.tilt);
  const z1 = z * Math.cos(ring.tilt);
  const cr = Math.cos(ring.roll);
  const sr = Math.sin(ring.roll);
  return [x * cr - y1 * sr, x * sr + y1 * cr, z1];
}

/**
 * A slowly turning dotted Earth that keeps Addis Ababa in view. A pin pulses at home, routes fly out to
 * the rest of the world, and tags for what he builds orbit around it. Drag to spin it; it swings back.
 * The colors follow the active palette. With reduced motion it is drawn once and stays still.
 */
export function HeroGlobe({ label }: { label: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!wrap || !canvas || !context) return;
    const ctx = context;

    const root = document.documentElement;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const probe = document.createElement('canvas');
    probe.width = 1;
    probe.height = 1;
    const probeCtx = probe.getContext('2d', { willReadFrequently: true });

    let accent: Rgb = [224, 178, 90];
    let glow: Rgb = [120, 160, 255];
    let fg: Rgb = [240, 240, 240];
    let bg: Rgb = [10, 12, 20];
    let size = 0;
    let dpr = 1;
    let raf = 0;
    let frame = 0;
    let seconds = 0;
    let last = 0;
    let onScreen = true;
    let font = 'system-ui, sans-serif';

    // Drag state: the globe follows the pointer, then eases back to its own sweep.
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let moved = 0;
    let swallowClick = false;
    let offLon = 0;
    let offPitch = 0;

    const parse = (value: string, fallback: Rgb): Rgb => {
      if (!value || !probeCtx) return fallback;
      probeCtx.clearRect(0, 0, 1, 1);
      probeCtx.fillStyle = rgba(fallback, 1);
      probeCtx.fillStyle = value;
      probeCtx.fillRect(0, 0, 1, 1);
      const d = probeCtx.getImageData(0, 0, 1, 1).data;
      return [d[0], d[1], d[2]];
    };

    const readColors = () => {
      const style = getComputedStyle(root);
      accent = parse(style.getPropertyValue('--accent').trim(), accent);
      glow = parse(style.getPropertyValue('--glow-b').trim(), glow);
      fg = parse(style.getPropertyValue('--fg').trim(), fg);
      bg = parse(style.getPropertyValue('--bg').trim(), bg);
      font = getComputedStyle(canvas).fontFamily || font;
    };

    const measure = () => {
      const box = wrap.getBoundingClientRect();
      size = Math.max(0, Math.floor(Math.min(box.width, box.height)));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const pill = (x: number, y: number, w: number, h: number) => {
      const r = h / 2;
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    };

    const draw = (t: number) => {
      if (size < 8) return;
      const day = root.getAttribute('data-mode') === 'day';
      const cx = size / 2;
      const cy = size / 2;
      const R = size * 0.29;
      const unit = size / 448;
      const centerLon = ADDIS_ABABA[0] + 36 * Math.sin(t * 0.17) + offLon;
      const pitch = 0.3 + offPitch + 0.035 * Math.sin(t * 0.23);
      const rot = rotator(centerLon, pitch);
      const sx = (v: Vec3) => cx + v[0] * R;
      const sy = (v: Vec3) => cy - v[1] * R;

      ctx.clearRect(0, 0, size, size);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Halo behind everything.
      const halo = ctx.createRadialGradient(cx, cy, R * 0.8, cx, cy, R * 2.3);
      halo.addColorStop(0, rgba(accent, day ? 0.08 : 0.26));
      halo.addColorStop(0.45, rgba(glow, day ? 0.05 : 0.1));
      halo.addColorStop(1, rgba(glow, 0));
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, size, size);

      // Orbit rings: the half behind the globe first, the half in front after it.
      const strokeRing = (ring: Ring, front: boolean) => {
        const steps = 120;
        ctx.lineWidth = 1 * Math.max(1, unit);
        ctx.strokeStyle = rgba(accent, front ? 0.34 : 0.14);
        ctx.beginPath();
        let pen = false;
        for (let i = 0; i <= steps; i += 1) {
          const p = ringPoint(ring, (i / steps) * TAU);
          const q = rot(p);
          if (q[2] >= 0 === front) {
            if (!pen) ctx.moveTo(sx(q), sy(q));
            else ctx.lineTo(sx(q), sy(q));
            pen = true;
          } else pen = false;
        }
        ctx.stroke();
      };

      const fontSize = clamp(size * 0.027, 10, 13);
      const drawChips = (front: boolean) => {
        ctx.font = `600 ${fontSize}px ${font}`;
        ctx.textBaseline = 'middle';
        for (const ring of RINGS) {
          ring.tags.forEach((tag, j) => {
            const q = rot(ringPoint(ring, ring.phase + t * ring.speed + (j * TAU) / ring.tags.length));
            if (q[2] >= 0 !== front) return;
            const depth = q[2] / ring.radius;
            const scale = 0.92 + depth * 0.14;
            const w = (ctx.measureText(tag).width + fontSize * 1.9) * scale;
            const h = fontSize * 1.85 * scale;
            const x = sx(q) - w / 2;
            const y = sy(q) - h / 2;
            ctx.globalAlpha = front ? 1 : 0.42;
            pill(x, y, w, h);
            ctx.fillStyle = rgba(bg, day ? 0.88 : 0.74);
            ctx.fill();
            ctx.lineWidth = 1;
            ctx.strokeStyle = rgba(accent, front ? 0.7 : 0.4);
            ctx.stroke();
            ctx.fillStyle = rgba(glow, 1);
            ctx.beginPath();
            ctx.arc(x + h * 0.52, y + h / 2, h * 0.13, 0, TAU);
            ctx.fill();
            ctx.fillStyle = rgba(fg, 1);
            ctx.textAlign = 'left';
            ctx.font = `600 ${fontSize * scale}px ${font}`;
            ctx.fillText(tag, x + h * 0.82, y + h / 2 + 0.5);
            ctx.font = `600 ${fontSize}px ${font}`;
            ctx.globalAlpha = 1;
          });
        }
      };

      for (const ring of RINGS) strokeRing(ring, false);
      drawChips(false);

      // The globe: a glassy body with an atmosphere and a bright rim.
      const atmosphere = ctx.createRadialGradient(cx, cy, R * 0.96, cx, cy, R * 1.24);
      atmosphere.addColorStop(0, rgba(accent, day ? 0.16 : 0.4));
      atmosphere.addColorStop(1, rgba(accent, 0));
      ctx.fillStyle = atmosphere;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.24, 0, TAU);
      ctx.fill();

      const body = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
      body.addColorStop(0, rgba(accent, day ? 0.2 : 0.22));
      body.addColorStop(0.55, rgba(bg, day ? 0.5 : 0.62));
      body.addColorStop(1, rgba(bg, day ? 0.78 : 0.9));
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, TAU);
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = rgba(accent, 0.55);
      ctx.stroke();

      // Graticule: faint latitude and longitude lines on the near side.
      ctx.lineWidth = 0.8;
      ctx.strokeStyle = rgba(accent, day ? 0.2 : 0.13);
      ctx.beginPath();
      for (const line of GRATICULE) {
        let pen = false;
        for (const v of line) {
          const q = rot(v);
          if (q[2] > 0) {
            if (!pen) ctx.moveTo(sx(q), sy(q));
            else ctx.lineTo(sx(q), sy(q));
            pen = true;
          } else pen = false;
        }
      }
      ctx.stroke();

      // Land, as a cloud of dots. Dots on the lit side glow, and a soft band sweeps across now and then.
      const sweep = Math.sin(t * 0.5) * 1.15;
      const base = Math.max(1, unit * 1.35);
      for (let i = 0; i < DOTS.length; i += 1) {
        const q = rot(DOTS[i]);
        let alpha: number;
        if (q[2] < 0) alpha = day ? 0.1 : 0.06;
        else {
          const lit = Math.max(0, q[0] * LIGHT[0] + q[1] * LIGHT[1] + q[2] * LIGHT[2]);
          alpha = 0.3 + 0.55 * lit + 0.35 * Math.max(0, 1 - Math.abs(q[0] - sweep) / 0.2);
          if (i % 11 === 0) alpha *= 0.65 + 0.35 * Math.sin(t * 2.2 + i);
        }
        ctx.globalAlpha = Math.min(1, alpha);
        ctx.fillStyle = q[2] < 0 || alpha < 0.55 ? rgba(accent, 1) : rgba(fg, 1);
        const d = q[2] < 0 ? base * 0.8 : base * (0.7 + 0.5 * q[2]);
        ctx.fillRect(sx(q) - d / 2, sy(q) - d / 2, d, d);
      }
      ctx.globalAlpha = 1;

      // Routes from Addis Ababa. A bright pulse flies along each one.
      ROUTES.forEach((route, index) => {
        const points = route.points.map(rot);
        const visible = (q: Vec3) => q[2] >= 0 || q[0] * q[0] + q[1] * q[1] > 1;
        ctx.lineWidth = 1;
        ctx.strokeStyle = rgba(glow, 0.3);
        ctx.beginPath();
        let pen = false;
        for (const q of points) {
          if (visible(q)) {
            if (!pen) ctx.moveTo(sx(q), sy(q));
            else ctx.lineTo(sx(q), sy(q));
            pen = true;
          } else pen = false;
        }
        ctx.stroke();

        const head = (t / 3.4 + index / ROUTES.length) % 1;
        const lastIndex = points.length - 1;
        const tail = 14;
        const headAt = Math.floor(head * lastIndex);
        for (let k = 0; k < tail; k += 1) {
          const a = points[headAt - k];
          const b = points[headAt - k - 1];
          if (!a || !b || !visible(a) || !visible(b)) continue;
          ctx.lineWidth = 2.2 * (1 - k / tail) + 0.4;
          ctx.strokeStyle = rgba(glow, (1 - k / tail) * 0.95);
          ctx.beginPath();
          ctx.moveTo(sx(a), sy(a));
          ctx.lineTo(sx(b), sy(b));
          ctx.stroke();
        }
        const h = points[headAt];
        if (h && visible(h)) {
          const spark = ctx.createRadialGradient(sx(h), sy(h), 0, sx(h), sy(h), 6 * unit + 2);
          spark.addColorStop(0, rgba(glow, 0.9));
          spark.addColorStop(1, rgba(glow, 0));
          ctx.fillStyle = spark;
          ctx.beginPath();
          ctx.arc(sx(h), sy(h), 6 * unit + 2, 0, TAU);
          ctx.fill();
        }
        const end = points[lastIndex];
        if (visible(end)) {
          ctx.fillStyle = rgba(glow, 1);
          ctx.beginPath();
          ctx.arc(sx(end), sy(end), Math.max(1.8, 2.4 * unit), 0, TAU);
          ctx.fill();
          const arrived = head > 0.93 ? (head - 0.93) / 0.07 : 0;
          if (arrived > 0) {
            ctx.lineWidth = 1.2;
            ctx.strokeStyle = rgba(glow, 1 - arrived);
            ctx.beginPath();
            ctx.arc(sx(end), sy(end), (3 + arrived * 12) * Math.max(0.8, unit), 0, TAU);
            ctx.stroke();
          }
        }
      });

      // Home: a pin that pulses, with its name.
      const home = rot(ADDIS_VEC);
      if (home[2] > 0.05) {
        const px = sx(home);
        const py = sy(home);
        const fade = smooth(0.05, 0.45, home[2]);
        ctx.globalAlpha = fade;
        for (let k = 0; k < 3; k += 1) {
          const phase = (t * 0.7 + k / 3) % 1;
          ctx.lineWidth = 1.4;
          ctx.strokeStyle = rgba(accent, (1 - phase) * 0.85);
          ctx.beginPath();
          ctx.arc(px, py, (3 + phase * 24) * Math.max(0.8, unit), 0, TAU);
          ctx.stroke();
        }
        const flare = ctx.createRadialGradient(px, py, 0, px, py, 14 * unit + 4);
        flare.addColorStop(0, rgba(accent, 0.9));
        flare.addColorStop(1, rgba(accent, 0));
        ctx.fillStyle = flare;
        ctx.beginPath();
        ctx.arc(px, py, 14 * unit + 4, 0, TAU);
        ctx.fill();
        ctx.fillStyle = rgba(fg, 1);
        ctx.beginPath();
        ctx.arc(px, py, Math.max(2.4, 3.2 * unit), 0, TAU);
        ctx.fill();

        // The name sits to the upper right, tied to the pin by a short line.
        ctx.font = `700 ${fontSize}px ${font}`;
        ctx.textBaseline = 'middle';
        const w = ctx.measureText(label).width + fontSize * 1.8;
        const h = fontSize * 1.9;
        const lx = px + R * 0.3;
        const ly = py - R * 0.34;
        ctx.lineWidth = 1;
        ctx.strokeStyle = rgba(accent, 0.8);
        ctx.beginPath();
        ctx.moveTo(px + 3, py - 3);
        ctx.lineTo(lx, ly + h / 2);
        ctx.stroke();
        pill(lx, ly, w, h);
        ctx.fillStyle = rgba(accent, 1);
        ctx.fill();
        ctx.fillStyle = rgba(bg, 1);
        ctx.textAlign = 'left';
        ctx.fillText(label, lx + fontSize * 0.9, ly + h / 2 + 0.5);
        ctx.globalAlpha = 1;
      }

      for (const ring of RINGS) strokeRing(ring, true);
      drawChips(true);
    };

    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      seconds += dt;
      frame += 1;
      if (frame % 24 === 0) readColors();
      if (!dragging) {
        const ease = Math.exp(-dt * 1.7);
        offLon *= ease;
        offPitch *= ease;
      }
      draw(seconds);
      raf = window.requestAnimationFrame(tick);
    };

    const running = () => !reduce.matches && onScreen && !document.hidden;
    const sync = () => {
      if (running()) {
        if (!raf) {
          last = 0;
          raf = window.requestAnimationFrame(tick);
        }
      } else {
        if (raf) window.cancelAnimationFrame(raf);
        raf = 0;
        if (reduce.matches) draw(0);
      }
    };

    const onDown = (event: PointerEvent) => {
      if (reduce.matches || (event.pointerType === 'mouse' && event.button !== 0)) return;
      dragging = true;
      swallowClick = false;
      moved = 0;
      lastX = event.clientX;
      lastY = event.clientY;
      canvas.setPointerCapture(event.pointerId);
      canvas.style.cursor = 'grabbing';
    };
    const onMove = (event: PointerEvent) => {
      if (!dragging) return;
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      lastX = event.clientX;
      lastY = event.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      offLon -= dx * 0.42;
      offPitch = clamp(offPitch + dy * 0.004, -0.55, 0.55);
    };
    const onUp = (event: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
      canvas.style.cursor = 'grab';
      // A drag must not count as a click, or it would feed the triple-click surprise on the hero.
      if (moved > 5) swallowClick = true;
    };
    const onClick = (event: MouseEvent) => {
      if (!swallowClick) return;
      swallowClick = false;
      event.stopPropagation();
    };

    const onResize = () => {
      measure();
      if (!raf) draw(reduce.matches ? 0 : seconds);
    };
    const resizeObserver = new ResizeObserver(onResize);
    const intersection = new IntersectionObserver((entries) => {
      onScreen = entries.some((entry) => entry.isIntersecting);
      sync();
    });

    readColors();
    measure();
    canvas.style.cursor = reduce.matches ? 'default' : 'grab';
    resizeObserver.observe(wrap);
    intersection.observe(wrap);
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    canvas.addEventListener('click', onClick);
    document.addEventListener('visibilitychange', sync);
    reduce.addEventListener('change', sync);
    sync();

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      intersection.disconnect();
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      canvas.removeEventListener('click', onClick);
      document.removeEventListener('visibilitychange', sync);
      reduce.removeEventListener('change', sync);
    };
  }, [label]);

  return (
    <div ref={wrapRef} aria-hidden="true" className="flex h-full w-full items-center justify-center">
      <canvas ref={canvasRef} className="block shrink-0 touch-pan-y select-none" />
    </div>
  );
}
