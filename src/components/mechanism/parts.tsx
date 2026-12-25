// Static procedural parts: gradients, textures, screws, jewels, gear profiles.

export const CX = 210;
export const CY = 235;
export const ORBIT = 88;

export function polar(r: number, deg: number): [number, number] {
  const a = (deg * Math.PI) / 180;
  return [CX + r * Math.sin(a), CY - r * Math.cos(a)];
}

export function gearPath(n: number, ro: number, ri: number) {
  const step = (Math.PI * 2) / n;
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = i * step;
    const pts: [number, number][] = [
      [ri, a],
      [ro, a + step * 0.2],
      [ro, a + step * 0.48],
      [ri, a + step * 0.68],
    ];
    pts.forEach(([r, t], j) => {
      const x = (r * Math.sin(t)).toFixed(2);
      const y = (-r * Math.cos(t)).toFixed(2);
      d += i === 0 && j === 0 ? `M${x} ${y}` : `L${x} ${y}`;
    });
  }
  return d + 'Z';
}

export function Defs() {
  return (
    <defs>
      <linearGradient id="wh-case" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#6f747c" />
        <stop offset=".28" stopColor="#3b3f46" />
        <stop offset=".55" stopColor="#5a5f67" />
        <stop offset=".8" stopColor="#25282d" />
        <stop offset="1" stopColor="#474b52" />
      </linearGradient>
      <linearGradient id="wh-bevel" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f2f0ea" />
        <stop offset=".18" stopColor="#8a8d93" />
        <stop offset=".45" stopColor="#d9dade" />
        <stop offset=".7" stopColor="#3f4248" />
        <stop offset="1" stopColor="#b6b8bd" />
      </linearGradient>
      <linearGradient id="wh-cover" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#3e4248" />
        <stop offset=".5" stopColor="#24272c" />
        <stop offset="1" stopColor="#34373d" />
      </linearGradient>
      <radialGradient id="wh-plate" cx=".5" cy=".4" r=".7">
        <stop offset="0" stopColor="#cfc9bb" />
        <stop offset="1" stopColor="#8f897c" />
      </radialGradient>
      <radialGradient id="wh-perl" cx=".38" cy=".35" r=".7">
        <stop offset="0" stopColor="#fff" stopOpacity=".55" />
        <stop offset=".55" stopColor="#fff" stopOpacity=".05" />
        <stop offset="1" stopColor="#000" stopOpacity=".18" />
      </radialGradient>
      <pattern id="wh-perlage" width="11" height="11" patternUnits="userSpaceOnUse">
        <rect width="11" height="11" fill="url(#wh-plate)" />
        {[[0, 0], [11, 0], [0, 11], [11, 11], [5.5, 5.5]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="6.4" fill="url(#wh-perl)" />
        ))}
      </pattern>
      <linearGradient id="wh-brass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f0d79a" />
        <stop offset=".4" stopColor="#b98d3e" />
        <stop offset=".7" stopColor="#e6c57c" />
        <stop offset="1" stopColor="#7d5a22" />
      </linearGradient>
      <linearGradient id="wh-steel" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#5f646c" />
        <stop offset=".35" stopColor="#e7e8ea" />
        <stop offset=".55" stopColor="#9da1a8" />
        <stop offset="1" stopColor="#4b4f56" />
      </linearGradient>
      <radialGradient id="wh-blued" cx=".35" cy=".3" r=".85">
        <stop offset="0" stopColor="#3f6fd6" />
        <stop offset=".45" stopColor="#1b3c95" />
        <stop offset="1" stopColor="#0a1640" />
      </radialGradient>
      <radialGradient id="wh-screw" cx=".35" cy=".3" r=".8">
        <stop offset="0" stopColor="#6d92ea" />
        <stop offset=".5" stopColor="#1e3f9a" />
        <stop offset="1" stopColor="#081333" />
      </radialGradient>
      <radialGradient id="wh-ruby" cx=".4" cy=".35" r=".7">
        <stop offset="0" stopColor="#ff9a9f" />
        <stop offset=".4" stopColor="#c0142f" />
        <stop offset="1" stopColor="#4a0010" />
      </radialGradient>
      <radialGradient id="wh-shadow" cx=".5" cy=".5" r=".5">
        <stop offset=".6" stopColor="#000" stopOpacity=".55" />
        <stop offset="1" stopColor="#000" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="wh-cup" cx=".5" cy=".45" r=".6">
        <stop offset="0" stopColor="#3a3d43" />
        <stop offset=".85" stopColor="#141619" />
        <stop offset="1" stopColor="#050607" />
      </radialGradient>
      <linearGradient id="wh-glass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity=".28" />
        <stop offset=".45" stopColor="#fff" stopOpacity=".04" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <filter id="wh-drop" x="-20%" y="-20%" width="140%" height="150%">
        <feDropShadow dx="0" dy="14" stdDeviation="14" floodColor="#1a1408" floodOpacity=".45" />
      </filter>
      <filter id="wh-lift" x="-10%" y="-10%" width="120%" height="130%">
        <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#000" floodOpacity=".55" />
      </filter>
      <filter id="wh-brushed" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.004 0.9" numOctaves="2" seed="4" />
        <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .22 0" />
      </filter>
      <filter id="wh-lume" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="1.4" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  );
}

export function Screw({ x, y, r = 4, angle = 30 }: { x: number; y: number; r?: number; angle?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r + 1.2} fill="#121418" opacity=".55" />
      <circle r={r} fill="url(#wh-screw)" stroke="#0a0f20" strokeWidth=".5" />
      <rect x={-r} y={-r * 0.14} width={r * 2} height={r * 0.28} fill="#06091a" transform={`rotate(${angle})`} />
      <ellipse cx={-r * 0.35} cy={-r * 0.45} rx={r * 0.35} ry={r * 0.18} fill="#c9d8ff" opacity=".45" />
    </g>
  );
}

export function Jewel({ x, y, r = 3.4 }: { x: number; y: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r + 2.2} fill="url(#wh-brass)" stroke="#5c4316" strokeWidth=".4" />
      <circle r={r} fill="url(#wh-ruby)" />
      <circle r={r * 0.32} fill="#2a0008" />
      <circle cx={-r * 0.4} cy={-r * 0.45} r={r * 0.25} fill="#fff" opacity=".8" />
    </g>
  );
}
