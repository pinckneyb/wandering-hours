import { useMemo } from 'react';
import { computeMedusa, markPhase, projectRing } from '@/lib/medusa-math';
import { gearPath } from './parts';

const CX = 210;
const f = (n: number) => n.toFixed(2);

// Ring geometry
const H_Y = 96; // hour ring top-edge centre
const M_Y = 146;
const H_RX = 112, M_RX = 124, RY_K = 0.2, BAND = 34;

const BELL = 'M210 18 C120 18 34 52 26 138 C20 196 54 226 102 238 C150 248 270 248 318 238 C366 226 400 196 394 138 C386 52 300 18 210 18Z';
const SKIRT = 'M84 240 C58 252 52 290 78 306 C120 326 300 326 342 306 C368 290 362 252 336 240 C280 252 140 252 84 240Z';

const G_A = gearPath(40, 34, 31);
const G_B = gearPath(18, 15, 12.6);
const G_C = gearPath(28, 24, 21.5);
const PINION = gearPath(8, 6, 4.2);

function Defs() {
  return (
    <defs>
      <radialGradient id="md-glass" cx=".5" cy=".5" r=".56">
        <stop offset="0" stopColor="#bfe2ff" stopOpacity=".05" />
        <stop offset=".55" stopColor="#2f7fe8" stopOpacity=".07" />
        <stop offset=".82" stopColor="#1556d0" stopOpacity=".3" />
        <stop offset="1" stopColor="#06248a" stopOpacity=".7" />
      </radialGradient>
      <radialGradient id="md-glass-cut" cx=".5" cy=".5" r=".56">
        <stop offset="0" stopColor="#bfe2ff" stopOpacity="0" />
        <stop offset=".75" stopColor="#2f7fe8" stopOpacity=".04" />
        <stop offset="1" stopColor="#0b3aa6" stopOpacity=".4" />
      </radialGradient>
      <linearGradient id="md-rim" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#0a2a8a" stopOpacity=".9" />
        <stop offset=".07" stopColor="#3d8cff" stopOpacity=".35" />
        <stop offset=".16" stopColor="#3d8cff" stopOpacity="0" />
        <stop offset=".84" stopColor="#3d8cff" stopOpacity="0" />
        <stop offset=".93" stopColor="#3d8cff" stopOpacity=".35" />
        <stop offset="1" stopColor="#0a2a8a" stopOpacity=".9" />
      </linearGradient>
      <linearGradient id="md-shine" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f2f8ff" stopOpacity=".85" />
        <stop offset="1" stopColor="#f2f8ff" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="md-tent" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2a7bff" stopOpacity=".9" />
        <stop offset="1" stopColor="#1650d0" stopOpacity=".55" />
      </linearGradient>
      <linearGradient id="md-band" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#050608" />
        <stop offset=".35" stopColor="#23262c" />
        <stop offset=".5" stopColor="#3a3e46" />
        <stop offset=".65" stopColor="#1c1f24" />
        <stop offset="1" stopColor="#050608" />
      </linearGradient>
      <linearGradient id="md-steel" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#4c5058" />
        <stop offset=".38" stopColor="#f1f3f6" />
        <stop offset=".6" stopColor="#9ba0a8" />
        <stop offset="1" stopColor="#3a3e45" />
      </linearGradient>
      <linearGradient id="md-brass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f6dea0" />
        <stop offset=".45" stopColor="#b98d3e" />
        <stop offset=".75" stopColor="#ecc97f" />
        <stop offset="1" stopColor="#7d5a22" />
      </linearGradient>
      <radialGradient id="md-ruby" cx=".4" cy=".35" r=".7">
        <stop offset="0" stopColor="#ff9aa2" />
        <stop offset=".45" stopColor="#c0142f" />
        <stop offset="1" stopColor="#4a0010" />
      </radialGradient>
      <radialGradient id="md-floor" cx=".5" cy=".5" r=".5">
        <stop offset="0" stopColor="#0d3a9a" stopOpacity=".28" />
        <stop offset="1" stopColor="#0d3a9a" stopOpacity="0" />
      </radialGradient>
      <clipPath id="md-bell-clip"><path d={BELL} /></clipPath>
      <clipPath id="md-skirt-clip"><path d={SKIRT} /></clipPath>
    </defs>
  );
}

function Jewel({ x, y, r = 2 }: { x: number; y: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r + 1.4} fill="url(#md-brass)" />
      <circle r={r} fill="url(#md-ruby)" />
      <circle cx={-r * 0.35} cy={-r * 0.4} r={r * 0.3} fill="#fff" opacity=".8" />
    </g>
  );
}

/** Black cylindrical ring with numerals travelling past the fixed index. */
function Ring({ y, rx, angle, unit, count, labels, ticks, testid }: {
  y: number; rx: number; angle: number; unit: number; count: number;
  labels: (i: number) => string | null; ticks: number; testid: string;
}) {
  const ry = rx * RY_K;
  const band = `M${CX - rx} ${y} A${rx} ${ry} 0 0 0 ${CX + rx} ${y} L${CX + rx} ${y + BAND} A${rx} ${ry} 0 0 1 ${CX - rx} ${y + BAND}Z`;
  const marks = [];
  for (let i = 0; i < count; i++) {
    const txt = labels(i);
    if (!txt) continue;
    const p = projectRing(markPhase(i, unit, angle), CX, y + BAND * 0.62, rx, ry);
    if (!p.visible) continue;
    marks.push(
      <text key={i} transform={`translate(${f(p.x)} ${f(p.y + 6.5)}) scale(${f(p.scaleX)} 1)`} textAnchor="middle"
        fontFamily="'Fraunces', Georgia, serif" fontSize="19" fontWeight="600" fill="#f7f9fc" opacity={f(0.25 + 0.75 * p.depth)}>{txt}</text>,
    );
  }
  const tk = [];
  for (let i = 0; i < ticks; i++) {
    const p = projectRing(markPhase(i, 360 / ticks, angle), CX, y + 2, rx, ry);
    if (!p.visible) continue;
    const big = ticks === 60 && i % 5 === 0;
    tk.push(<line key={i} x1={f(p.x)} x2={f(p.x)} y1={f(p.y + 1)} y2={f(p.y + (big ? 7 : 4))} stroke="#dfe5ee" strokeWidth={big ? 1.2 : 0.6} opacity={f(p.depth)} />);
  }
  return (
    <g data-testid={testid}>
      <ellipse cx={CX} cy={y} rx={rx} ry={ry} fill="#0b0d11" />
      <ellipse cx={CX} cy={y} rx={rx - 8} ry={ry - 1.6} fill="#1a1d23" />
      <path d={band} fill="url(#md-band)" />
      <path d={`M${CX - rx} ${y} A${rx} ${ry} 0 0 0 ${CX + rx} ${y}`} fill="none" stroke="#9aa4b4" strokeWidth=".7" opacity=".7" />
      <path d={`M${CX - rx} ${y + BAND} A${rx} ${ry} 0 0 0 ${CX + rx} ${y + BAND}`} fill="none" stroke="#000" strokeWidth="1" />
      {tk}
      {marks}
    </g>
  );
}

interface Props { time: number; balanceAngle: number; cutaway: boolean; reduced: boolean }

export function MedusaMovement({ time, balanceAngle, cutaway, reduced }: Props) {
  const s = computeMedusa(time);
  const g = reduced ? 0 : s.gearAngle;
  const bal = reduced ? 0 : balanceAngle;

  const tentacles = useMemo(() => {
    const out: { d: string; w: number; o: number }[] = [];
    const xs = [96, 128, 160, 190, 230, 260, 292, 324];
    xs.forEach((x0, i) => {
      const dir = x0 < CX ? -1 : 1;
      const spread = (Math.abs(x0 - CX) / 114) * 30;
      const len = 120 + ((i * 37) % 30);
      const y0 = 306;
      out.push({
        d: `M${x0} ${y0} C${x0 + dir * spread} ${y0 + len * 0.35} ${x0 - dir * 14} ${y0 + len * 0.65} ${x0 + dir * (spread * 0.6 + 8)} ${y0 + len}`,
        w: 10 - Math.abs(i - 3.5) * 0.8,
        o: 0.85,
      });
    });
    return out;
  }, []);

  const pillars = [-62, -30, 30, 62];
  const glassFill = cutaway ? 'url(#md-glass-cut)' : 'url(#md-glass)';

  return (
    <svg viewBox="0 0 420 470" className="w-full h-auto select-none" role="img" aria-label={s.label} data-testid="svg-medusa">
      <Defs />
      <ellipse cx={CX} cy={448} rx={170} ry={18} fill="url(#md-floor)" />
      {/* suspension cord */}
      <line x1={CX} y1={0} x2={CX} y2={20} stroke="url(#md-steel)" strokeWidth="2.4" />

      {/* Tentacles behind skirt */}
      {tentacles.map((t, i) => (
        <g key={i}>
          <path d={t.d} fill="none" stroke="#061c6e" strokeWidth={t.w + 3} strokeLinecap="round" opacity={t.o} />
          <path d={t.d} fill="none" stroke="url(#md-tent)" strokeWidth={t.w} strokeLinecap="round" />
          <path d={t.d} fill="none" stroke="#7fbcff" strokeWidth={t.w * 0.35} strokeLinecap="round" opacity=".5" transform="translate(1.4 0)" />
          <path d={t.d} fill="none" stroke="#f2f8ff" strokeWidth="1" strokeLinecap="round" opacity=".85" transform={`translate(${f(-t.w * 0.28)} 0)`} />
        </g>
      ))}

      {/* Exposed coaxial movement */}
      <g data-testid="layer-medusa-movement">
        <rect x={CX - 3.5} y={60} width={7} height={334} fill="url(#md-steel)" stroke="#1a1d22" strokeWidth=".4" />
        {/* columns spanning ring cage to lower plate */}
        {[-92, -58, 58, 92].map((x) => (
          <g key={x}>
            <rect x={CX + x - 3.5} y={186} width={7} height={x * x > 4000 ? 36 : 52} fill="url(#md-steel)" stroke="#1a1d22" strokeWidth=".4" />
            <rect x={CX + x - 5} y={186} width={10} height={3} rx={1} fill="url(#md-steel)" />
          </g>
        ))}
        {[{ y: 212, r: 104 }, { y: 238, r: 76 }, { y: 262, r: 54 }].map(({ y, r }) => (
          <g key={y}>
            <ellipse cx={CX} cy={y + 4} rx={r} ry={r * 0.18} fill="#1b1e24" />
            <ellipse cx={CX} cy={y} rx={r} ry={r * 0.18} fill="url(#md-steel)" />
            <ellipse cx={CX} cy={y} rx={r - 6} ry={(r - 6) * 0.18} fill="none" stroke="#5a606a" strokeWidth=".5" />
            {[-1, 1].map((sd) => <Jewel key={sd} x={CX + sd * (r - 14)} y={y} r={1.7} />)}
          </g>
        ))}
        <g transform={`translate(${CX - 40} 228) scale(1 .3) rotate(${f(g)})`}><path d={G_A} fill="url(#md-brass)" stroke="#5c4316" strokeWidth="1" /><circle r="24" fill="none" stroke="#5c4316" strokeWidth="2" /></g>
        <g transform={`translate(${CX + 40} 227) scale(1 .3) rotate(${f(-g * 1.9)})`}><path d={G_C} fill="url(#md-brass)" stroke="#5c4316" strokeWidth="1" /></g>
        <g transform={`translate(${CX + 6} 252) scale(1 .3) rotate(${f(g * 4.2)})`}><path d={G_B} fill="url(#md-steel)" /><path d={PINION} fill="#2b2f36" /></g>
        <Jewel x={CX - 40} y={228} r={2.2} />
        <Jewel x={CX + 40} y={227} r={2} />
        <g transform={`translate(${CX} 292)`}>
          <g transform={`scale(1 .26) rotate(${f(bal)})`}>
            <circle r={42} fill="none" stroke="#3a2a10" strokeWidth="8" />
            <circle r={42} fill="none" stroke="url(#md-brass)" strokeWidth="6" />
            {[0, 90, 180, 270].map((a) => <rect key={a} x={-1.6} y={-42} width={3.2} height={42} fill="url(#md-brass)" transform={`rotate(${a})`} />)}
            {[45, 135, 225, 315].map((a) => <circle key={a} cx={f(42 * Math.sin((a * Math.PI) / 180))} cy={f(-42 * Math.cos((a * Math.PI) / 180))} r={3.4} fill="#efe8d2" />)}
          </g>
          <ellipse rx={13} ry={3.4} fill="none" stroke="#3a66d8" strokeWidth=".9" />
          <Jewel x={0} y={0} r={2.4} />
        </g>
        <path d={`M${CX - 54} 318 L${CX + 54} 318 L${CX + 22} 331 L${CX - 22} 331Z`} fill="url(#md-steel)" stroke="#1a1d22" strokeWidth=".4" />
        <Jewel x={CX} y={324} r={2} />
      </g>

      {/* Rings: hours above minutes */}
      <Ring y={M_Y} rx={M_RX} angle={s.minuteRingAngle} unit={6} count={60} ticks={60}
        labels={(i) => (i % 5 === 0 ? String(i).padStart(2, '0') : null)} testid="ring-medusa-minutes" />
      <Ring y={H_Y} rx={H_RX} angle={s.hourRingAngle} unit={30} count={12} ticks={12}
        labels={(i) => String(i === 0 ? 12 : i)} testid="ring-medusa-hours" />

      {/* Fixed hairline index with side bracket */}
      <g data-testid="indicator-medusa">
        <path d={`M${CX + 4} ${H_Y + 10} h10 v${M_Y - H_Y + BAND + 18} h-10`} fill="none" stroke="url(#md-steel)" strokeWidth="2.2" />
        <line x1={CX} x2={CX} y1={H_Y + 8} y2={M_Y + BAND + 28} stroke="#0b0d11" strokeWidth="1.6" opacity=".6" />
        <line x1={CX} x2={CX} y1={H_Y + 8} y2={M_Y + BAND + 28} stroke="#f2f4f7" strokeWidth=".8" />
        <line x1={CX} x2={CX + 14} y1={H_Y + 10} y2={H_Y + 10} stroke="url(#md-steel)" strokeWidth="1.4" />
        <line x1={CX} x2={CX + 14} y1={M_Y + BAND + 28} y2={M_Y + BAND + 28} stroke="url(#md-steel)" strokeWidth="1.4" />
      </g>

      {/* Top plate & crown hub */}
      <ellipse cx={CX} cy={H_Y - 6} rx={34} ry={7} fill="url(#md-steel)" opacity=".85" />
      <Jewel x={CX} y={H_Y - 6} r={2.2} />

      {/* Glass bell: clear centre, refraction gathered in thick rim */}
      <path d={BELL} fill={glassFill} style={{ transition: 'fill .6s' }} />
      <path d={BELL} fill="url(#md-rim)" opacity={cutaway ? 0.45 : 0.85} />
      <g clipPath="url(#md-bell-clip)" pointerEvents="none">
        <path d={BELL} fill="none" stroke="#0b3cb8" strokeWidth="30" opacity={cutaway ? 0.3 : 0.5} />
        <path d={BELL} fill="none" stroke="#2f86ff" strokeWidth="14" opacity=".45" />
        <path d={BELL} fill="none" stroke="#9fd0ff" strokeWidth="3" opacity=".55" />
        <path d="M34 150 C40 80 110 36 200 30" fill="none" stroke="#eef6ff" strokeWidth="5" strokeLinecap="round" opacity=".6" />
        <path d="M48 160 C54 100 100 64 150 50" fill="none" stroke="#eef6ff" strokeWidth="1.2" opacity=".7" />
        <path d="M376 100 C390 130 392 170 380 200" fill="none" stroke="#e6f2ff" strokeWidth="2.5" strokeLinecap="round" opacity=".55" />
        <path d="M40 210 C120 248 300 248 380 210" fill="none" stroke="#0a2f9a" strokeWidth="16" opacity=".45" />
        <path d="M50 222 C130 250 290 250 370 222" fill="none" stroke="#a8d6ff" strokeWidth="1.2" opacity=".6" />
      </g>
      <path d={BELL} fill="none" stroke="#cfe7ff" strokeWidth="1" opacity=".7" />

      {/* Skirt collar */}
      <path d={SKIRT} fill={glassFill} />
      <g clipPath="url(#md-skirt-clip)" pointerEvents="none">
        <path d={SKIRT} fill="none" stroke="#0b3cb8" strokeWidth="24" opacity={cutaway ? 0.3 : 0.55} />
        <path d={SKIRT} fill="none" stroke="#2f86ff" strokeWidth="9" opacity=".5" />
      </g>
      <path d="M92 258 C116 266 150 270 186 271" fill="none" stroke="#eef6ff" strokeWidth="2.4" opacity=".7" strokeLinecap="round" />
      <path d={SKIRT} fill="none" stroke="#cfe7ff" strokeWidth=".9" opacity=".65" />

      {/* Propeller winding key */}
      <g transform={`translate(${CX} 400)`}>
        <rect x={-3} y={-12} width={6} height={18} fill="url(#md-steel)" />
        <path d="M0 0 C-14 -6 -42 -4 -48 4 C-40 10 -14 8 0 4 C14 8 40 10 48 4 C42 -4 14 -6 0 0Z" fill="url(#md-steel)" stroke="#2b2f36" strokeWidth=".5" />
        <ellipse cx={0} cy={4} rx={7} ry={3} fill="url(#md-brass)" />
      </g>

      <text x={CX} y={462} textAnchor="middle" fontFamily="'Fraunces', serif" fontSize="7" letterSpacing="3" fill="#2f5bb8" opacity=".75">
        MEDUSA · 7 DAYS · 23 JEWELS · 18,000 VPH
      </text>
    </svg>
  );
}

export default MedusaMovement;
