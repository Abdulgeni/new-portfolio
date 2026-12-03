import type { CSSProperties, ReactElement } from 'react';
import type { CoverScene } from '@/lib/cover';

/**
 * One small animated picture per project. Everything is drawn in a 400 by 240 box, in the
 * palette's accent (and a second color for contrast), and moves only through CSS classes, so
 * it stays still when the visitor asks for reduced motion.
 */
export type SceneProps = { u: string };

const LINE = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

function delay(seconds: number): CSSProperties {
  return { animationDelay: `${seconds}s` };
}

function Bars({ x, y, widths, gap = 14, h = 7, o = 0.5 }: { x: number; y: number; widths: number[]; gap?: number; h?: number; o?: number }) {
  return (
    <>
      {widths.map((w, i) => (
        <rect key={i} x={x} y={y + i * gap} width={w} height={h} rx={h / 2} fill="currentColor" fillOpacity={o} />
      ))}
    </>
  );
}

function Spark({ x, y, s = 1, className = '', style }: { x: number; y: number; s?: number; className?: string; style?: CSSProperties }) {
  const r = 9 * s;
  return (
    <path
      d={`M${x} ${y - r} C${x + 1.2 * s} ${y - 1.6 * s} ${x + 1.6 * s} ${y - 1.2 * s} ${x + r} ${y} C${x + 1.6 * s} ${y + 1.2 * s} ${x + 1.2 * s} ${y + 1.6 * s} ${x} ${y + r} C${x - 1.2 * s} ${y + 1.6 * s} ${x - 1.6 * s} ${y + 1.2 * s} ${x - r} ${y} C${x - 1.6 * s} ${y - 1.2 * s} ${x - 1.2 * s} ${y - 1.6 * s} ${x} ${y - r}Z`}
      fill="currentColor"
      className={className}
      style={style}
    />
  );
}

function Distill({ u }: SceneProps) {
  const widths = [96, 74, 104, 62, 88, 70];
  return (
    <g>
      {widths.map((w, i) => (
        <g key={i}>
          <rect x={34} y={48 + i * 24} width={w} height="7" rx="3.5" fill="currentColor" fillOpacity="0.35" />
          <path d={`M${34 + w + 6} ${51.5 + i * 24} C 190 ${51.5 + i * 24}, 196 120, 238 120`} {...LINE} strokeOpacity="0.5" className="cv-flow" style={delay(i * 0.18)} />
        </g>
      ))}
      <g className="cv-float">
        <rect x="238" y="74" width="132" height="92" rx="16" fill={`url(#${u}-acc)`} stroke="currentColor" strokeOpacity="0.8" strokeWidth="1.5" />
        <Bars x={256} y={96} widths={[92, 70, 82]} gap={16} h={8} o={0.85} />
        <rect x="256" y="146" width="40" height="6" rx="3" fill="currentColor" fillOpacity="0.4" />
        <Spark x={362} y={72} s={1.3} className="cv-pulse" />
      </g>
    </g>
  );
}

function Chat({ u }: SceneProps) {
  return (
    <g>
      <g className="cv-pop" style={delay(0)}>
        <rect x="46" y="40" width="150" height="38" rx="19" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.3" />
        <Bars x={64} y={55} widths={[84]} h={8} o={0.6} />
      </g>
      <g className="cv-pop" style={delay(1.2)}>
        <rect x="150" y="92" width="190" height="52" rx="22" fill={`url(#${u}-acc)`} stroke="currentColor" strokeOpacity="0.85" strokeWidth="1.5" />
        <Bars x={172} y={106} widths={[120, 78]} gap={15} h={8} o={0.85} />
      </g>
      <g className="cv-pop" style={delay(2.4)}>
        <rect x="46" y="158" width="92" height="36" rx="18" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.3" />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={68 + i * 16} cy="176" r="3.6" fill="currentColor" className="cv-blink" style={delay(i * 0.25)} />
        ))}
      </g>
      <g className="cv-b">
        <circle cx="338" cy="190" r="26" fill="currentColor" fillOpacity="0.2" className="cv-ping" />
        <circle cx="338" cy="190" r="22" fill="currentColor" fillOpacity="0.85" />
        <path d="M328 184 h20 a3 3 0 0 1 3 3 v9 a3 3 0 0 1 -3 3 h-10 l-6 5 v-5 h-4 a3 3 0 0 1 -3 -3 v-9 a3 3 0 0 1 3 -3z" fill="var(--bg)" />
      </g>
    </g>
  );
}

function Gem({ u }: SceneProps) {
  const cx = 200;
  const cy = 120;
  const ring = (r: number, offset: number) =>
    Array.from({ length: 8 }, (_, i) => {
      const a = ((i * 45 + offset) * Math.PI) / 180;
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.86] as const;
    });
  const outer = ring(88, -22.5);
  const mid = ring(56, 0);
  const inner = ring(26, -22.5);
  const pts = (list: ReadonlyArray<readonly [number, number]>) => list.map((p) => p.join(',')).join(' ');
  return (
    <g>
      <g className="cv-spin" style={{ animationDuration: '70s' }} opacity="0.35">
        {Array.from({ length: 16 }, (_, i) => (
          <line key={i} x1={cx} y1={cy} x2={cx + Math.cos((i * Math.PI) / 8) * 150} y2={cy + Math.sin((i * Math.PI) / 8) * 150} stroke="currentColor" strokeOpacity={i % 2 ? 0.12 : 0.28} strokeWidth="1" />
        ))}
      </g>
      <polygon points={pts(outer)} fill={`url(#${u}-acc)`} stroke="currentColor" strokeWidth="1.6" strokeOpacity="0.9" />
      <polygon points={pts(mid)} fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.2" />
      <polygon points={pts(inner)} fill="currentColor" fillOpacity="0.28" stroke="currentColor" strokeOpacity="0.9" strokeWidth="1.2" />
      {outer.map((p, i) => (
        <g key={i}>
          <line x1={p[0]} y1={p[1]} x2={mid[i][0]} y2={mid[i][1]} stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
          <line x1={mid[i][0]} y1={mid[i][1]} x2={inner[i][0]} y2={inner[i][1]} stroke="currentColor" strokeOpacity="0.4" strokeWidth="1" />
          <polygon points={`${mid[i].join(',')} ${inner[i].join(',')} ${mid[(i + 1) % 8].join(',')}`} fill="currentColor" className="cv-glint" style={delay(i * 0.35)} />
        </g>
      ))}
      <Spark x={cx + 96} y={cy - 70} s={1.5} className="cv-pulse" />
      <Spark x={cx - 108} y={cy + 52} s={1} className="cv-pulse" style={delay(1.1)} />
      <Spark x={cx + 24} y={cy + 96} s={0.8} className="cv-pulse" style={delay(2)} />
    </g>
  );
}

function Hub({ u }: SceneProps) {
  const nodes = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4 - Math.PI / 2;
    return { x: 200 + Math.cos(a) * 112, y: 120 + Math.sin(a) * 78 };
  });
  return (
    <g>
      <ellipse cx="200" cy="120" rx="112" ry="78" {...LINE} strokeOpacity="0.28" strokeDasharray="3 6" className="cv-spin" style={{ animationDuration: '90s' }} />
      {nodes.map((n, i) => (
        <path key={i} d={`M200 120 L${n.x} ${n.y}`} {...LINE} strokeOpacity="0.55" className="cv-flow" style={delay(i * 0.15)} />
      ))}
      {nodes.map((n, i) => (
        <g key={i} className="cv-pop" style={delay(i * 0.45)}>
          <rect x={n.x - 15} y={n.y - 12} width="30" height="24" rx="7" fill={i % 3 === 0 ? `url(#${u}-acc)` : 'currentColor'} fillOpacity={i % 3 === 0 ? 1 : 0.1} stroke="currentColor" strokeOpacity="0.8" strokeWidth="1.3" />
          <rect x={n.x - 8} y={n.y - 3} width="16" height="3.5" rx="1.75" fill="currentColor" fillOpacity="0.8" />
        </g>
      ))}
      <circle cx="200" cy="120" r="30" fill="currentColor" fillOpacity="0.12" className="cv-ping" />
      <circle cx="200" cy="120" r="24" fill={`url(#${u}-acc)`} stroke="currentColor" strokeWidth="1.6" />
      <circle cx="200" cy="120" r="7" fill="currentColor" />
    </g>
  );
}

function Notify({ u }: SceneProps) {
  return (
    <g>
      <rect x="150" y="16" width="100" height="208" rx="20" fill={`url(#${u}-acc)`} stroke="currentColor" strokeOpacity="0.85" strokeWidth="1.5" />
      <rect x="186" y="26" width="28" height="5" rx="2.5" fill="currentColor" fillOpacity="0.7" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i} className="cv-pop" style={delay(i * 0.7)}>
          <rect x="162" y={48 + i * 42} width="76" height="32" rx="10" fill="currentColor" fillOpacity="0.14" />
          <circle cx="177" cy={64 + i * 42} r="6" fill="currentColor" fillOpacity="0.7" />
          <Bars x={190} y={58 + i * 42} widths={[40, 26]} gap={10} h={5} o={0.6} />
        </g>
      ))}
      <g className="cv-b">
        <circle cx="272" cy="52" r="26" fill="currentColor" fillOpacity="0.2" className="cv-ping" />
        <circle cx="272" cy="52" r="19" fill="currentColor" />
        <path d="M272 41 c-6 0 -8 5 -8 9 v5 l-3 3 h22 l-3 -3 v-5 c0 -4 -2 -9 -8 -9z M268 62 a4 4 0 0 0 8 0z" fill="var(--bg)" className="cv-sway" />
      </g>
      <path d="M92 118 h40" {...LINE} strokeOpacity="0.5" className="cv-flow" />
      <rect x="40" y="96" width="54" height="44" rx="12" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.3" />
      <path d="M52 118 l8 8 l16 -16" {...LINE} strokeWidth="2.2" />
    </g>
  );
}

function Pay({ u }: SceneProps) {
  const pills = [
    [40, 62],
    [160, 62],
    [280, 62],
    [280, 150],
    [160, 150],
    [40, 150],
  ] as const;
  const links = ['M120 76 H160', 'M240 76 H280', 'M320 90 V150', 'M280 164 H240', 'M160 164 H120', 'M80 150 V90'];
  return (
    <g>
      {links.map((d, i) => (
        <path key={i} d={d} {...LINE} strokeOpacity="0.5" className="cv-flow" />
      ))}
      {pills.map((p, i) => (
        <g key={i} className="cv-state" style={delay(i - 6)}>
          <rect x={p[0]} y={p[1]} width="80" height="28" rx="14" fill={`url(#${u}-acc)`} stroke="currentColor" strokeOpacity="0.8" strokeWidth="1.4" />
          <circle cx={p[0] + 16} cy={p[1] + 14} r="5" fill="currentColor" />
          <rect x={p[0] + 28} y={p[1] + 11} width="36" height="6" rx="3" fill="currentColor" fillOpacity="0.7" />
        </g>
      ))}
      <g className="cv-b cv-token">
        <circle cx="80" cy="76" r="14" fill="currentColor" fillOpacity="0.3" />
        <circle cx="80" cy="76" r="8" fill="currentColor" stroke="var(--bg)" strokeWidth="1.5" />
      </g>
    </g>
  );
}

function Sync({ u }: SceneProps) {
  return (
    <g>
      <rect x="40" y="48" width="78" height="144" rx="16" fill={`url(#${u}-acc)`} stroke="currentColor" strokeOpacity="0.85" strokeWidth="1.5" />
      <Bars x={52} y={70} widths={[54, 40, 48]} gap={16} h={7} o={0.55} />
      <path d="M72 150 v-8 a7 7 0 0 1 14 0 v8" {...LINE} />
      <rect x="66" y="150" width="26" height="20" rx="5" fill="currentColor" fillOpacity="0.8" />
      <g className="cv-b">
        <path d="M278 156 h-8 a22 22 0 0 1 -2 -43 a30 30 0 0 1 58 6 a19 19 0 0 1 0 37z" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.9" className="cv-float" />
      </g>
      <g className="cv-spin" style={{ animationDuration: '9s' }}>
        <path d="M170 106 a30 30 0 0 1 52 -6" {...LINE} strokeWidth="2" />
        <path d="M222 100 l2 -12 l-11 6z" fill="currentColor" />
        <path d="M230 134 a30 30 0 0 1 -52 6" {...LINE} strokeWidth="2" />
        <path d="M178 140 l-2 12 l11 -6z" fill="currentColor" />
      </g>
      <path d="M124 120 h38 M240 120 h26" {...LINE} strokeOpacity="0.55" strokeDasharray="3 6" className="cv-flow" />
      <g className="cv-blink-slow" opacity="0.8">
        <path d="M60 36 a28 28 0 0 1 38 0 M67 43 a18 18 0 0 1 24 0" {...LINE} strokeOpacity="0.6" />
        <path d="M58 50 L100 22" {...LINE} strokeWidth="2" />
      </g>
    </g>
  );
}

function Voice({ u }: SceneProps) {
  return (
    <g>
      <g className="cv-pop" style={delay(0)}>
        <rect x="170" y="34" width="190" height="46" rx="20" fill={`url(#${u}-acc)`} stroke="currentColor" strokeOpacity="0.85" strokeWidth="1.5" />
        <path d="M342 52 q-8 -4 -16 0 t-16 0 t-16 0 t-16 0 t-16 0 t-16 0" {...LINE} strokeWidth="2" strokeOpacity="0.9" />
        <path d="M300 64 q-6 -3 -12 0 t-12 0 t-12 0" {...LINE} strokeWidth="2" strokeOpacity="0.6" />
      </g>
      <g className="cv-b">
        {Array.from({ length: 29 }, (_, i) => {
          const h = 10 + Math.abs(Math.sin(i * 0.7) * 34) + ((i * 7) % 11);
          return (
            <rect key={i} x={46 + i * 10} y={150 - h / 2} width="4.5" height={h} rx="2.25" fill="currentColor" fillOpacity={0.35 + (i % 4) * 0.15} className="cv-bar" style={delay(i * 0.07)} />
          );
        })}
      </g>
      <circle cx="58" cy="52" r="14" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeOpacity="0.8" strokeWidth="1.4" />
      <path d="M52 50 a6 6 0 0 1 12 0 v4 a6 6 0 0 1 -12 0z M50 58 q8 8 16 0 M58 64 v4" {...LINE} strokeWidth="1.4" transform="translate(0 -3) scale(1)" />
      <path d="M110 200 H360" {...LINE} strokeOpacity="0.2" />
    </g>
  );
}

function Scan({ u }: SceneProps) {
  return (
    <g>
      <g className="cv-float">
        <rect x="120" y="30" width="130" height="180" rx="10" fill={`url(#${u}-acc)`} stroke="currentColor" strokeOpacity="0.85" strokeWidth="1.5" />
        <Bars x={136} y={50} widths={[60, 40]} gap={12} h={7} o={0.8} />
        <Bars x={136} y={92} widths={[98, 90, 98, 76, 98]} gap={14} h={5} o={0.35} />
        <line x1="136" y1="176" x2="234" y2="176" stroke="currentColor" strokeOpacity="0.5" />
        <rect x="190" y="184" width="44" height="9" rx="4.5" fill="currentColor" fillOpacity="0.8" />
      </g>
      <g stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" fill="none" className="cv-pulse">
        <path d="M104 52 V30 H126" />
        <path d="M266 30 H244 M266 30 V52" />
        <path d="M104 188 V210 H126" />
        <path d="M266 188 V210 H244 M266 210 V188" />
      </g>
      <rect x="112" y="30" width="146" height="26" rx="4" fill={`url(#${u}-beam)`} className="cv-scan" />
      {[0, 1, 2].map((i) => (
        <g key={i} className="cv-b cv-pop" style={delay(1 + i * 1.1)}>
          <rect x={292} y={64 + i * 38} width="72" height="26" rx="13" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeOpacity="0.85" strokeWidth="1.3" />
          <circle cx={306} cy={77 + i * 38} r="4.5" fill="currentColor" />
          <rect x={317} y={74 + i * 38} width={30 - i * 4} height="6" rx="3" fill="currentColor" fillOpacity="0.8" />
        </g>
      ))}
    </g>
  );
}

function Rings({ u }: SceneProps) {
  const gates = [0, 72, 144, 216, 288];
  return (
    <g>
      <circle cx="200" cy="120" r="102" {...LINE} strokeOpacity="0.22" strokeDasharray="2 8" className="cv-spin" style={{ animationDuration: '80s' }} />
      <circle cx="200" cy="120" r="76" {...LINE} strokeOpacity="0.4" strokeDasharray="14 10" className="cv-spin-r" style={{ animationDuration: '50s' }} />
      <circle cx="200" cy="120" r="52" {...LINE} strokeOpacity="0.6" className="cv-ring" />
      {gates.map((a, i) => (
        <g key={a} className="cv-spin" style={{ animationDuration: `${40 + i * 6}s`, transformOrigin: '200px 120px', transformBox: 'view-box' }}>
          <g transform={`rotate(${a} 200 120)`}>
            <circle cx="200" cy="44" r="6.5" className="cv-b" fill="currentColor" />
            <circle cx="200" cy="44" r="11" className="cv-b cv-ping" fill="currentColor" fillOpacity="0.3" />
          </g>
        </g>
      ))}
      <path d="M200 84 L228 95 V122 C228 140 215 150 200 156 C185 150 172 140 172 122 V95 Z" fill={`url(#${u}-acc)`} stroke="currentColor" strokeWidth="1.8" />
      <path d="M187 120 l9 9 l17 -19" {...LINE} strokeWidth="2.6" />
    </g>
  );
}

function Cubes({ u }: SceneProps) {
  const cube = (x: number, y: number, s: number, key: string, i: number) => {
    const w = s * 0.87;
    return (
      <g key={key} className="cv-float" style={delay(i * 0.8)}>
        <polygon points={`${x},${y - s} ${x + w},${y - s / 2} ${x},${y} ${x - w},${y - s / 2}`} fill="currentColor" fillOpacity="0.32" stroke="currentColor" strokeWidth="1.3" />
        <polygon points={`${x - w},${y - s / 2} ${x},${y} ${x},${y + s} ${x - w},${y + s / 2}`} fill={`url(#${u}-acc)`} stroke="currentColor" strokeWidth="1.3" />
        <polygon points={`${x + w},${y - s / 2} ${x},${y} ${x},${y + s} ${x + w},${y + s / 2}`} fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.3" />
      </g>
    );
  };
  return (
    <g>
      {cube(150, 100, 38, 'a', 0)}
      {cube(214, 134, 38, 'b', 1)}
      {cube(116, 160, 30, 'c', 2)}
      <rect x="50" y="60" width="210" height="3" rx="1.5" fill={`url(#${u}-beam)`} className="cv-scan-y" />
      <g className="cv-b cv-spin" style={{ animationDuration: '28s' }}>
        <polygon points="320,52 345,66 345,94 320,108 295,94 295,66" {...LINE} strokeOpacity="0.9" />
        {Array.from({ length: 7 }, (_, i) => (
          <line key={i} x1="320" y1="80" x2={320 + Math.cos((i * 2 * Math.PI) / 7) * 23} y2={80 + Math.sin((i * 2 * Math.PI) / 7) * 23} stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" />
        ))}
        <circle cx="320" cy="80" r="5" fill="currentColor" />
      </g>
      <g className="cv-pop" style={delay(1)}>
        <rect x="270" y="150" width="86" height="26" rx="13" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeOpacity="0.8" strokeWidth="1.3" />
        <path d="M284 163 l6 6 l11 -12" {...LINE} strokeWidth="2.2" />
        <rect x="308" y="160" width="36" height="6" rx="3" fill="currentColor" fillOpacity="0.7" />
      </g>
    </g>
  );
}

function Tree({ u }: SceneProps) {
  const root = [200, 40] as const;
  const mid = [
    [110, 98],
    [200, 98],
    [290, 98],
  ] as const;
  const leaf = [
    [70, 170],
    [140, 170],
    [200, 170],
    [260, 170],
    [330, 170],
  ] as const;
  const edges: Array<[readonly [number, number], readonly [number, number]]> = [
    [root, mid[0]],
    [root, mid[1]],
    [root, mid[2]],
    [mid[0], leaf[0]],
    [mid[0], leaf[1]],
    [mid[1], leaf[2]],
    [mid[2], leaf[3]],
    [mid[2], leaf[4]],
  ];
  return (
    <g>
      {edges.map(([a, b], i) => (
        <path key={i} d={`M${a[0]} ${a[1]} C ${a[0]} ${(a[1] + b[1]) / 2}, ${b[0]} ${(a[1] + b[1]) / 2}, ${b[0]} ${b[1]}`} {...LINE} strokeOpacity="0.45" />
      ))}
      {[root, ...mid, ...leaf].map((n, i) => (
        <circle key={i} cx={n[0]} cy={n[1]} r={i === 0 ? 14 : 10} fill={i === 0 ? `url(#${u}-acc)` : 'currentColor'} fillOpacity={i === 0 ? 1 : 0.25} stroke="currentColor" strokeWidth="1.4" strokeOpacity="0.9" />
      ))}
      <g className="cv-b">
        <circle cx={leaf[3][0]} cy={leaf[3][1]} r="18" fill="currentColor" fillOpacity="0.25" className="cv-ping" />
        <circle cx={leaf[3][0]} cy={leaf[3][1]} r="10" fill="currentColor" className="cv-fixme" />
        <path d={`M${leaf[3][0] - 4} ${leaf[3][1]} h8 M${leaf[3][0]} ${leaf[3][1] - 4} v8`} stroke="var(--bg)" strokeWidth="2" strokeLinecap="round" />
      </g>
      <g className="cv-pop" style={delay(1.4)}>
        <rect x="236" y="196" width="72" height="22" rx="11" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeOpacity="0.9" strokeWidth="1.3" />
        <path d="M248 207 l5 5 l9 -10" {...LINE} strokeWidth="2" />
        <rect x="270" y="204" width="28" height="6" rx="3" fill="currentColor" fillOpacity="0.8" />
      </g>
    </g>
  );
}

function Hook({ u }: SceneProps) {
  return (
    <g>
      <rect x="44" y="132" width="312" height="46" rx="23" fill={`url(#${u}-acc)`} stroke="currentColor" strokeOpacity="0.8" strokeWidth="1.5" />
      <circle cx="70" cy="155" r="8" fill="currentColor" fillOpacity="0.25" />
      <rect x="104" y="150" width="76" height="8" rx="4" fill="currentColor" fillOpacity="0.7" />
      <rect x="184" y="150" width="86" height="8" rx="4" fill="currentColor" fillOpacity="0.28" className="cv-bad" />
      <rect x="274" y="150" width="50" height="8" rx="4" fill="currentColor" fillOpacity="0.7" />
      <g className="cv-b">
        <rect x="178" y="141" width="98" height="28" rx="14" fill="none" stroke="currentColor" strokeWidth="1.6" className="cv-ping" />
      </g>
      <g className="cv-sway" style={{ transformOrigin: '256px 0px', transformBox: 'view-box' }}>
        <path d="M256 -4 V50" {...LINE} strokeOpacity="0.7" />
        <path d="M256 50 v22 a14 14 0 1 1 -14 -14" {...LINE} strokeWidth="2.4" />
        <g transform="translate(224 66)">
          <rect x="0" y="0" width="38" height="26" rx="5" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.3" />
          <path d="M2 3 l17 12 l17 -12" {...LINE} strokeWidth="1.3" />
        </g>
      </g>
      <g className="cv-b cv-pop" style={delay(1)}>
        <path d="M96 48 L128 100 H64 Z" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M96 66 v16 M96 90 v.5" {...LINE} strokeWidth="2.4" />
      </g>
    </g>
  );
}

function Eye({ u }: SceneProps) {
  return (
    <g>
      <path d="M40 104 C 100 38, 300 38, 360 104 C 300 170, 100 170, 40 104Z" fill={`url(#${u}-acc)`} stroke="currentColor" strokeWidth="1.8" strokeOpacity="0.9" />
      <g className="cv-look">
        <circle cx="200" cy="104" r="40" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="200" cy="104" r="24" fill="currentColor" fillOpacity="0.5" />
        <circle cx="200" cy="104" r="11" fill="var(--bg)" />
        <circle cx="193" cy="97" r="4" fill="currentColor" />
      </g>
      {Array.from({ length: 9 }, (_, i) => {
        const a = (-160 + i * 17.5) * (Math.PI / 180);
        return <line key={i} x1={200 + Math.cos(a) * 118} y1={104 + Math.sin(a) * 74} x2={200 + Math.cos(a) * 136} y2={104 + Math.sin(a) * 86} stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.4" strokeLinecap="round" />;
      })}
      <polyline points="40,198 80,198 100,190 120,200 150,196 178,198 190,168 200,224 214,190 232,198 270,196 296,202 330,198 360,198" {...LINE} strokeWidth="1.8" pathLength={100} className="cv-b cv-trace" />
    </g>
  );
}

function Loop({ u }: SceneProps) {
  const nodes = [
    [200, 36],
    [296, 120],
    [200, 204],
    [104, 120],
  ] as const;
  return (
    <g>
      <circle cx="200" cy="120" r="84" {...LINE} strokeOpacity="0.4" strokeDasharray="4 8" className="cv-spin" style={{ animationDuration: '40s' }} />
      <g className="cv-spin" style={{ animationDuration: '7s', transformOrigin: '200px 120px', transformBox: 'view-box' }}>
        <circle cx="200" cy="36" r="5" className="cv-b" fill="currentColor" />
        <circle cx="200" cy="36" r="10" className="cv-b" fill="currentColor" fillOpacity="0.3" />
      </g>
      {nodes.map((n, i) => (
        <g key={i} className="cv-pop" style={delay(i * 1.3)}>
          <circle cx={n[0]} cy={n[1]} r="20" fill={`url(#${u}-acc)`} stroke="currentColor" strokeWidth="1.5" />
          <circle cx={n[0]} cy={n[1]} r={i === 3 ? 6 : 4} fill="currentColor" />
        </g>
      ))}
      <path d="M222 48 a84 84 0 0 1 62 56" {...LINE} strokeWidth="2" />
      <path d="M284 140 a84 84 0 0 1 -62 56" {...LINE} strokeWidth="2" />
      <path d="M178 192 a84 84 0 0 1 -62 -56" {...LINE} strokeWidth="2" />
      <path d="M116 100 a84 84 0 0 1 62 -56" {...LINE} strokeWidth="2" />
      <Spark x={200} y={120} s={2.4} className="cv-pulse" />
    </g>
  );
}

function Bell({ u }: SceneProps) {
  return (
    <g>
      <g className="cv-b">
        {[0, 1, 2].map((i) => (
          <circle key={i} cx="120" cy="116" r="30" fill="none" stroke="currentColor" strokeWidth="1.5" className="cv-ping" style={delay(i * 1)} />
        ))}
      </g>
      <g className="cv-sway" style={{ transformOrigin: '120px 70px', transformBox: 'view-box' }}>
        <path d="M120 74 c-24 0 -34 18 -34 40 v22 l-12 14 h92 l-12 -14 v-22 c0 -22 -10 -40 -34 -40z" fill={`url(#${u}-acc)`} stroke="currentColor" strokeWidth="1.8" />
        <path d="M108 154 a12 12 0 0 0 24 0" {...LINE} strokeWidth="1.8" />
        <circle cx="120" cy="66" r="5" fill="currentColor" />
      </g>
      <path d="M176 118 H250" {...LINE} strokeWidth="2" strokeDasharray="5 7" className="cv-flow" />
      <path d="M246 108 l12 10 l-12 10" {...LINE} strokeWidth="2" />
      <g className="cv-pop" style={delay(0.6)}>
        <rect x="266" y="82" width="104" height="72" rx="16" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeOpacity="0.85" strokeWidth="1.5" />
        <path d="M290 100 l-6 40 M306 100 l-6 40 M280 112 h36 M278 128 h36" {...LINE} strokeWidth="2" className="cv-b" />
        <Bars x={326} y={100} widths={[32, 24, 32]} gap={12} h={5} o={0.6} />
      </g>
      <g transform="translate(300 184)">
        <circle cx="0" cy="0" r="14" {...LINE} strokeOpacity="0.5" />
        <path d="M0 -8 V0 L6 4" {...LINE} strokeWidth="1.8" />
        <rect x="22" y="-4" width="40" height="8" rx="4" fill="currentColor" fillOpacity="0.6" />
      </g>
    </g>
  );
}

function Diff({ u }: SceneProps) {
  const rows = [
    { w: 120, s: ' ' },
    { w: 90, s: ' ' },
    { w: 150, s: '-' },
    { w: 134, s: '+' },
    { w: 110, s: '+' },
    { w: 100, s: ' ' },
  ];
  return (
    <g>
      <rect x="40" y="26" width="236" height="188" rx="14" fill={`url(#${u}-acc)`} stroke="currentColor" strokeOpacity="0.8" strokeWidth="1.5" />
      {rows.map((r, i) => (
        <g key={i}>
          {r.s === '+' ? <rect x="41" y={46 + i * 26} width="234" height="22" fill="currentColor" fillOpacity="0.14" /> : null}
          {r.s === '-' ? <rect x="41" y={46 + i * 26} width="234" height="22" fill="var(--cv-b)" fillOpacity="0.16" /> : null}
          <text x="52" y={62 + i * 26} fontSize="13" fontFamily="monospace" fill={r.s === '-' ? 'var(--cv-b)' : 'currentColor'} fillOpacity={r.s === ' ' ? 0.3 : 0.95}>
            {r.s === ' ' ? '' : r.s}
          </text>
          <rect x="70" y={52 + i * 26} width={r.w} height="7" rx="3.5" fill={r.s === '-' ? 'var(--cv-b)' : 'currentColor'} fillOpacity={r.s === ' ' ? 0.3 : 0.8} />
        </g>
      ))}
      <g className="cv-pop" style={delay(0.8)}>
        <path d="M258 128 l-40 -2" {...LINE} strokeOpacity="0.5" strokeDasharray="3 4" />
        <rect x="256" y="96" width="120" height="64" rx="16" fill="var(--surface-strong)" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.9" />
        <circle cx="276" cy="116" r="8" fill="currentColor" className="cv-b" />
        <Bars x={292} y={110} widths={[62, 40]} gap={12} h={5} o={0.75} />
        <Bars x={272} y={134} widths={[88]} h={5} o={0.45} />
      </g>
      <g className="cv-b cv-pop" style={delay(2)}>
        <circle cx="340" cy="190" r="22" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.6" />
        <path d="M330 190 l7 7 l14 -15" {...LINE} strokeWidth="2.6" />
      </g>
    </g>
  );
}

function Plug({ u }: SceneProps) {
  return (
    <g>
      <rect x="36" y="72" width="76" height="96" rx="10" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.4" />
      <Bars x={48} y={88} widths={[40, 52, 30, 52]} gap={16} h={6} o={0.5} />
      <path d="M112 120 H150" {...LINE} strokeDasharray="4 6" className="cv-flow" strokeOpacity="0.8" />
      <g className="cv-plug">
        <rect x="150" y="96" width="50" height="48" rx="12" fill={`url(#${u}-acc)`} stroke="currentColor" strokeWidth="1.6" />
        <rect x="200" y="106" width="22" height="7" rx="3.5" fill="currentColor" />
        <rect x="200" y="127" width="22" height="7" rx="3.5" fill="currentColor" />
      </g>
      <rect x="226" y="96" width="30" height="48" rx="8" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="256" cy="120" r="14" className="cv-b cv-ping" fill="currentColor" fillOpacity="0.3" />
      <path d="M256 120 H290" {...LINE} strokeDasharray="4 6" className="cv-flow" strokeOpacity="0.8" />
      <g className="cv-b">
        <rect x="290" y="76" width="76" height="88" rx="22" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.6" />
        <Spark x={328} y={120} s={2.4} className="cv-pulse" />
      </g>
    </g>
  );
}

function Extract({ u }: SceneProps) {
  return (
    <g>
      <g className="cv-float">
        <rect x="36" y="38" width="108" height="164" rx="10" fill={`url(#${u}-acc)`} stroke="currentColor" strokeOpacity="0.8" strokeWidth="1.5" />
        <Bars x={50} y={56} widths={[56, 34]} gap={12} h={7} o={0.8} />
        <Bars x={50} y={98} widths={[80, 70, 80, 60]} gap={14} h={5} o={0.35} />
        <rect x="92" y="170" width="38" height="9" rx="4.5" fill="currentColor" fillOpacity="0.85" />
      </g>
      <path d="M150 120 H196" {...LINE} strokeWidth="2" strokeDasharray="5 7" className="cv-flow" />
      <path d="M192 110 l12 10 l-12 10" {...LINE} strokeWidth="2" />
      <g className="cv-b">
        <path d="M218 62 c-8 0 -10 4 -10 10 v14 c0 4 -3 6 -7 6 c4 0 7 2 7 6 v14 c0 6 2 10 10 10" {...LINE} strokeWidth="2" />
      </g>
      {[0, 1, 2].map((row) =>
        [0, 1, 2].map((col) => (
          <rect
            key={`${row}-${col}`}
            x={228 + col * 46}
            y={70 + row * 36}
            width={col === 0 ? 38 : 38}
            height="26"
            rx="8"
            fill="currentColor"
            fillOpacity={row === 0 ? 0.32 : 0.12}
            stroke="currentColor"
            strokeOpacity="0.7"
            strokeWidth="1.2"
            className="cv-cell"
            style={delay((row * 3 + col) * 0.3)}
          />
        )),
      )}
      <path d="M372 62 c8 0 10 4 10 10 v14 c0 4 3 6 7 6 c-4 0 -7 2 -7 6 v14 c0 6 -2 10 -10 10" {...LINE} strokeWidth="2" className="cv-b" />
    </g>
  );
}

function Support({ u }: SceneProps) {
  return (
    <g>
      <g className="cv-pop" style={delay(0)}>
        <rect x="40" y="36" width="150" height="40" rx="20" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.3" />
        <Bars x={58} y={51} widths={[96]} h={8} o={0.6} />
      </g>
      <g className="cv-pop" style={delay(1.2)}>
        <rect x="150" y="92" width="200" height="54" rx="22" fill={`url(#${u}-acc)`} stroke="currentColor" strokeOpacity="0.85" strokeWidth="1.5" />
        <Bars x={170} y={106} widths={[130, 90]} gap={16} h={8} o={0.85} />
      </g>
      <g className="cv-b">
        <path d="M46 168 a24 24 0 0 1 48 0 v34 h-48z" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeOpacity="0.8" strokeWidth="1.4" />
        <rect x="52" y="164" width="36" height="20" rx="6" fill="currentColor" fillOpacity="0.5" />
      </g>
      <path d="M200 150 C 240 190, 140 190, 98 178" {...LINE} strokeDasharray="4 6" className="cv-flow" strokeOpacity="0.8" />
      <g className="cv-pop" style={delay(2.4)}>
        <rect x="236" y="168" width="124" height="36" rx="18" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.3" />
        <path d="M252 186 l7 7 l13 -14" {...LINE} strokeWidth="2.2" />
        <Bars x={284} y={182} widths={[60]} h={8} o={0.6} />
      </g>
    </g>
  );
}

function Docs({ u }: SceneProps) {
  return (
    <g>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`rotate(${(i - 1) * 9} ${100 + i * 16} 130)`}>
          <g className="cv-float" style={delay(i * 0.9)}>
          <rect x={64 + i * 22} y={52 + i * 6} width="92" height="124" rx="9" fill={i === 1 ? `url(#${u}-acc)` : 'currentColor'} fillOpacity={i === 1 ? 1 : 0.1} stroke="currentColor" strokeOpacity={0.5 + i * 0.2} strokeWidth="1.4" />
          <Bars x={78 + i * 22} y={70 + i * 6} widths={[50, 62, 40]} gap={14} h={5} o={0.5} />
          </g>
        </g>
      ))}
      <g className="cv-b cv-lens">
        <circle cx="200" cy="112" r="30" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="2.4" />
        <path d="M222 134 L246 158" {...LINE} strokeWidth="5" />
      </g>
      <path d="M262 112 H292" {...LINE} strokeDasharray="4 6" className="cv-flow" strokeOpacity="0.8" />
      <g className="cv-pop" style={delay(1)}>
        <rect x="294" y="72" width="82" height="80" rx="14" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.9" />
        <Bars x={306} y={88} widths={[58, 46, 54]} gap={14} h={6} o={0.8} />
        {[0, 1].map((i) => (
          <circle key={i} cx={312 + i * 16} cy={136} r="5" fill="currentColor" fillOpacity="0.7" />
        ))}
      </g>
    </g>
  );
}

function Multi({ u }: SceneProps) {
  const docDots = [
    [160, 72],
    [186, 96],
    [152, 108],
    [182, 58],
  ] as const;
  const imgDots = [
    [248, 150],
    [276, 130],
    [262, 172],
    [234, 126],
  ] as const;
  return (
    <g>
      <g className="cv-float">
        <rect x="30" y="38" width="68" height="84" rx="9" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeOpacity="0.8" strokeWidth="1.4" />
        <Bars x={40} y={54} widths={[40, 48, 34, 44]} gap={14} h={5} o={0.55} />
      </g>
      <g className="cv-b cv-float" style={delay(1.2)}>
        <rect x="300" y="118" width="74" height="84" rx="9" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeOpacity="0.85" strokeWidth="1.4" />
        <circle cx="322" cy="144" r="8" fill="currentColor" />
        <path d="M304 196 l22 -28 l14 16 l12 -10 l18 22z" fill="currentColor" fillOpacity="0.55" />
      </g>
      <path d="M100 82 C130 82, 140 82, 156 80" {...LINE} strokeDasharray="4 6" className="cv-flow" strokeOpacity="0.7" />
      <path d="M298 160 C280 162, 280 160, 278 150" {...LINE} strokeDasharray="4 6" className="cv-flow cv-b" strokeOpacity="0.7" />
      {docDots.map((d, i) => (
        <circle key={i} cx={d[0]} cy={d[1]} r={i === 0 ? 8 : 5.5} fill={i === 0 ? `url(#${u}-acc)` : 'currentColor'} stroke="currentColor" strokeWidth="1.3" fillOpacity={i === 0 ? 1 : 0.55} />
      ))}
      <g className="cv-b">
        {imgDots.map((d, i) => (
          <circle key={i} cx={d[0]} cy={d[1]} r={i === 0 ? 8 : 5.5} fill="currentColor" fillOpacity={i === 0 ? 0.9 : 0.55} stroke="currentColor" strokeWidth="1.3" />
        ))}
      </g>
      <path d="M186 96 L234 126" {...LINE} strokeWidth="2" strokeDasharray="6 5" className="cv-flow" />
      <circle cx="210" cy="111" r="16" fill="currentColor" fillOpacity="0.2" className="cv-ping" />
      <path d="M160 72 L182 58 M160 72 L152 108 M248 150 L276 130 M248 150 L262 172" {...LINE} strokeOpacity="0.35" />
    </g>
  );
}

function Mail({ u }: SceneProps) {
  return (
    <g>
      <g className="cv-float">
        <rect x="36" y="66" width="100" height="72" rx="10" fill={`url(#${u}-acc)`} stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.9" />
        <path d="M38 70 l48 36 l48 -36" {...LINE} strokeWidth="1.6" />
      </g>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <path d={`M138 102 C 170 102, 170 ${64 + i * 44}, 198 ${64 + i * 44}`} {...LINE} strokeOpacity="0.5" strokeDasharray="4 6" className="cv-flow" style={delay(i * 0.2)} />
          <g className="cv-pop" style={delay(i * 0.8)}>
            <rect x="198" y={52 + i * 44} width="68" height="24" rx="12" fill="currentColor" fillOpacity={i === 1 ? 0.3 : 0.12} stroke="currentColor" strokeOpacity="0.75" strokeWidth="1.3" />
            <circle cx="212" cy={64 + i * 44} r="4.5" fill="currentColor" />
            <rect x="223" y={61 + i * 44} width="32" height="6" rx="3" fill="currentColor" fillOpacity="0.7" />
          </g>
        </g>
      ))}
      <path d="M270 96 H292" {...LINE} strokeDasharray="4 6" className="cv-flow" strokeOpacity="0.8" />
      <g className="cv-b">
        <rect x="294" y="62" width="82" height="70" rx="12" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.5" />
        <rect x="306" y="78" width="58" height="6" rx="3" fill="currentColor" fillOpacity="0.85" className="cv-type" />
        <rect x="306" y="94" width="46" height="6" rx="3" fill="currentColor" fillOpacity="0.55" className="cv-type" style={delay(0.6)} />
        <rect x="306" y="110" width="30" height="6" rx="3" fill="currentColor" fillOpacity="0.55" className="cv-type" style={delay(1.2)} />
      </g>
    </g>
  );
}

function Calendar({ u }: SceneProps) {
  return (
    <g>
      <rect x="40" y="34" width="224" height="172" rx="14" fill={`url(#${u}-acc)`} stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.85" />
      <path d="M40 66 H264" stroke="currentColor" strokeOpacity="0.5" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={58 + i * 14} cy="50" r="3.5" fill="currentColor" fillOpacity="0.8" />
      ))}
      {Array.from({ length: 4 }, (_, row) =>
        Array.from({ length: 5 }, (_, col) => {
          const hot = (row * 5 + col) % 4 === 1;
          return (
            <rect
              key={`${row}-${col}`}
              x={52 + col * 42}
              y={78 + row * 30}
              width="34"
              height="22"
              rx="6"
              fill="currentColor"
              fillOpacity={hot ? 0.55 : 0.1}
              stroke="currentColor"
              strokeOpacity={hot ? 0.9 : 0.3}
              strokeWidth="1.1"
              className={hot ? 'cv-cell' : undefined}
              style={hot ? delay(((row * 5 + col) % 7) * 0.5) : undefined}
            />
          );
        }),
      )}
      {[0, 1].map((i) => (
        <g key={i} className="cv-b cv-post" style={delay(i * 1.8)}>
          <rect x="290" y={52 + i * 70} width="76" height="56" rx="12" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.4" />
          <rect x="298" y={60 + i * 70} width="60" height="26" rx="6" fill="currentColor" fillOpacity="0.4" />
          <Bars x={298} y={94 + i * 70} widths={[44]} h={5} o={0.7} />
        </g>
      ))}
    </g>
  );
}

export const SCENES: Record<CoverScene, (props: SceneProps) => ReactElement> = {
  distill: Distill,
  chat: Chat,
  gem: Gem,
  hub: Hub,
  notify: Notify,
  pay: Pay,
  sync: Sync,
  voice: Voice,
  scan: Scan,
  rings: Rings,
  cubes: Cubes,
  tree: Tree,
  hook: Hook,
  eye: Eye,
  loop: Loop,
  bell: Bell,
  diff: Diff,
  plug: Plug,
  extract: Extract,
  support: Support,
  docs: Docs,
  multi: Multi,
  mail: Mail,
  calendar: Calendar,
};
