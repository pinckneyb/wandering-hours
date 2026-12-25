import { useMemo } from 'react';
import { computePapillon } from '@/lib/papillon-math';
import { gearPath } from './parts';

const CX = 210;
const CY = 235;
const R_DIAL = 150;
const R_SCALE = 132;

function pt(r: number, deg: number, cx = CX, cy = CY): [number, number] {
  const a = (deg * Math.PI) / 180;
  return [cx + r * Math.sin(a), cy - r * Math.cos(a)];
}
const f = (n: number) => n.toFixed(2);

function octagon(r: number) {
  return Array.from({ length: 8 }, (_, i) => pt(r, 22.5 + i * 45)).map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)} ${f(y)}`).join(' ') + 'Z';
}

const GEAR_BIG = gearPath(72, 58, 55.5);
const GEAR_MID = gearPath(36, 30, 27.6);
const GEAR_SM = gearPath(14, 12, 9.8);
const TB_GEAR = gearPath(48, 40, 38);
const ESC = gearPath(15, 7, 4.8);

function hairspring() {
  let d = '';
  for (let i = 0; i <= 200; i++) {
    const t = (i / 200) * Math.PI * 2 * 7;
    const r = 2.5 + (i / 200) * 10;
    d += `${i ? 'L' : 'M'}${f(r * Math.cos(t))} ${f(r * Math.sin(t))}`;
  }
  return d;
}

function Defs() {
  return (
    <defs>
      <linearGradient id="pp-rg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f6cdb3" />
        <stop offset=".25" stopColor="#c47d5e" />
        <stop offset=".5" stopColor="#efb999" />
        <stop offset=".75" stopColor="#8d4f38" />
        <stop offset="1" stopColor="#d59a7c" />
      </linearGradient>
      <linearGradient id="pp-rg-dark" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#a3604a" />
        <stop offset="1" stopColor="#5a2e20" />
      </linearGradient>
      <linearGradient id="pp-hand" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#8a4c35" />
        <stop offset=".48" stopColor="#f3c7aa" />
        <stop offset=".52" stopColor="#b36f52" />
        <stop offset="1" stopColor="#6c3726" />
      </linearGradient>
      <radialGradient id="pp-bezel" cx=".5" cy=".5" r=".5">
        <stop offset=".86" stopColor="#7c4431" />
        <stop offset=".92" stopColor="#f1c1a3" />
        <stop offset="1" stopColor="#6e3a28" />
      </radialGradient>
      <radialGradient id="pp-dial" cx=".5" cy=".38" r=".7">
        <stop offset="0" stopColor="#1d1b1c" />
        <stop offset=".7" stopColor="#100f10" />
        <stop offset="1" stopColor="#070607" />
      </radialGradient>
      <radialGradient id="pp-well" cx=".5" cy=".5" r=".5">
        <stop offset=".7" stopColor="#050405" />
        <stop offset="1" stopColor="#1c1615" />
      </radialGradient>
      <linearGradient id="pp-steel" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#4e4f54" />
        <stop offset=".4" stopColor="#dcdde0" />
        <stop offset=".6" stopColor="#8b8d92" />
        <stop offset="1" stopColor="#3b3c40" />
      </linearGradient>
      <radialGradient id="pp-ruby" cx=".4" cy=".35" r=".7">
        <stop offset="0" stopColor="#ff9aa0" />
        <stop offset=".45" stopColor="#b0122b" />
        <stop offset="1" stopColor="#3e000c" />
      </radialGradient>
      <linearGradient id="pp-glass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff4ee" stopOpacity=".22" />
        <stop offset=".5" stopColor="#fff" stopOpacity=".03" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="pp-strap" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#0d0b0b" />
        <stop offset=".5" stopColor="#221c1b" />
        <stop offset="1" stopColor="#0d0b0b" />
      </linearGradient>
      <filter id="pp-drop" x="-20%" y="-20%" width="140%" height="150%">
        <feDropShadow dx="0" dy="14" stdDeviation="13" floodColor="#2a120a" floodOpacity=".5" />
      </filter>
      <filter id="pp-lift" x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="1" dy="3" stdDeviation="2.2" floodColor="#000" floodOpacity=".7" />
      </filter>
      <filter id="pp-brush" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9 0.006" numOctaves="2" seed="7" />
        <feColorMatrix values="0 0 0 0 1  0 0 0 0 .9  0 0 0 0 .85  0 0 0 .18 0" />
      </filter>
      <filter id="pp-grain" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="1" seed="3" />
        <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .05 0" />
      </filter>
      <clipPath id="pp-dial-clip">
        <circle cx={CX} cy={CY} r={R_DIAL} />
      </clipPath>
      <clipPath id="pp-case-clip"><path d={octagon(186)} /></clipPath>
      <clipPath id="pp-bezel-clip">
        <path d={`M${CX - 172} ${CY}a172 172 0 1 0 344 0a172 172 0 1 0 -344 0 M${CX - 160} ${CY}a160 160 0 1 0 320 0a160 160 0 1 0 -320 0`} clipRule="evenodd" />
      </clipPath>
    </defs>
  );
}

function Jewel({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r + 1.8} fill="url(#pp-rg)" />
      <circle r={r} fill="url(#pp-ruby)" />
      <circle cx={-r * 0.35} cy={-r * 0.4} r={r * 0.25} fill="#fff" opacity=".75" />
    </g>
  );
}

function Hand({ angle, pivot, ext, active }: { angle: number; pivot: number; ext: number; active: boolean }) {
  // Hand pivot sits on carrier at radius 88; lozenge points outward by default.
  const [px, py] = pt(88, angle);
  const L = 44 * ext;
  return (
    <g transform={`translate(${f(px)} ${f(py)}) rotate(${f(angle + pivot)})`} filter="url(#pp-lift)">
      <path d={`M0 ${-L} L5.5 ${-L * 0.45} L0 6 L-5.5 ${-L * 0.45}Z`} fill="url(#pp-hand)" stroke="#3a1a10" strokeWidth=".5" />
      <path d={`M0 ${-L + 3} L0 2`} stroke="#ffe6d4" strokeWidth=".5" opacity=".7" />
      <path d={`M0 ${-L * 0.86} L2.2 ${-L * 0.5} L0 ${-L * 0.2} L-2.2 ${-L * 0.5}Z`} fill="#141012" opacity={active ? 0.9 : 0.7} />
      <circle r="4.2" fill="url(#pp-rg)" stroke="#3a1a10" strokeWidth=".5" />
      <circle r="1.4" fill="#2b1209" />
    </g>
  );
}

interface Props {
  time: number;
  balanceAngle: number;
  cutaway: boolean;
  reduced: boolean;
}

export function PapillonMovement({ time, balanceAngle, cutaway, reduced }: Props) {
  const s = computePapillon(time);
  const spring = useMemo(hairspring, []);
  const tb = reduced ? 0 : s.tourbillonAngle;
  const bal = reduced ? 0 : balanceAngle;

  const ticks = useMemo(
    () =>
      Array.from({ length: 61 }, (_, m) => {
        const a = 90 + m * 3;
        const major = m % 15 === 0;
        const mid = m % 5 === 0;
        const [x0, y0] = pt(major ? R_SCALE - 9 : mid ? R_SCALE - 6 : R_SCALE - 3, a);
        const [x1, y1] = pt(R_SCALE + 2, a);
        return { m, a, x0, y0, x1, y1, major, mid };
      }),
    [],
  );
  const facets = useMemo(() => Array.from({ length: 8 }, (_, i) => {
    const [a1, b1] = pt(208, 22.5 + i * 45);
    const [a2, b2] = pt(208, 67.5 + i * 45);
    const [c1, d1] = pt(186, 22.5 + i * 45);
    const [c2, d2] = pt(186, 67.5 + i * 45);
    return { d: `M${f(a1)} ${f(b1)} L${f(a2)} ${f(b2)} L${f(c2)} ${f(d2)} L${f(c1)} ${f(d1)}Z`, shade: 0.12 + 0.5 * Math.abs(Math.cos(((i * 45 + 45 - 315) * Math.PI) / 180)) };
  }), []);
  const hourText = String(s.hour24).padStart(2, '0');
  const [arcX, arcY] = pt(R_SCALE + 6, s.minuteAngle);

  return (
    <svg viewBox="0 0 420 470" className="w-full h-auto select-none" role="img" aria-label={s.label} data-testid="svg-papillon">
      <Defs />
      {/* Strap lugs */}
      <rect x="140" y="0" width="140" height="40" rx="6" fill="url(#pp-strap)" />
      <rect x="140" y="430" width="140" height="40" rx="6" fill="url(#pp-strap)" />
      {/* Case */}
      <g filter="url(#pp-drop)">
        <path d={octagon(210)} fill="url(#pp-rg)" transform={`rotate(0 ${CX} ${CY})`} />
      </g>
      {facets.map((fc, i) => (
        <path key={i} d={fc.d} fill={i % 2 ? '#2a0f06' : '#fff1e6'} opacity={fc.shade * 0.55} />
      ))}
      <path d={octagon(186)} fill="url(#pp-rg-dark)" />
      <g clipPath="url(#pp-case-clip)"><path d={octagon(186)} fill="#fff" filter="url(#pp-brush)" opacity=".6" /></g>
      <path d={octagon(209)} fill="none" stroke="#ffe0cc" strokeOpacity=".6" strokeWidth=".8" />
      {/* Crown */}
      <g>
        <rect x="404" y="217" width="12" height="36" rx="3" fill="url(#pp-rg)" stroke="#5a2e20" strokeWidth=".5" />
        {Array.from({ length: 8 }, (_, i) => <line key={i} x1="405" x2="415" y1={221 + i * 4} y2={221 + i * 4} stroke="#5a2e20" strokeWidth=".7" />)}
        <circle cx="410" cy="235" r="3" fill="#0c0a0a" />
      </g>
      {/* Bezel */}
      <circle cx={CX} cy={CY} r="172" fill="url(#pp-bezel)" />
      <g clipPath="url(#pp-bezel-clip)"><circle cx={CX} cy={CY} r="172" fill="#fff" filter="url(#pp-brush)" opacity=".35" /></g>
      <circle cx={CX} cy={CY} r="160" fill="#2a120a" />
      <circle cx={CX} cy={CY} r="157" fill="url(#pp-rg)" />
      {/* Dial */}
      <circle cx={CX} cy={CY} r={R_DIAL} fill="url(#pp-dial)" />
      <rect x={CX - R_DIAL} y={CY - R_DIAL} width={R_DIAL * 2} height={R_DIAL * 2} filter="url(#pp-grain)" clipPath="url(#pp-dial-clip)" />

      {/* Cutaway gearwork */}
      <g clipPath="url(#pp-dial-clip)" style={{ opacity: cutaway ? 0.85 : 0, transition: 'opacity .6s' }} data-testid="layer-cutaway">
        <g transform={`translate(${CX - 70} ${CY - 60}) rotate(${f(s.minute * 6)})`}><path d={GEAR_BIG} fill="url(#pp-rg)" opacity=".55" /><circle r="44" fill="#0c0a0a" opacity=".6" /></g>
        <g transform={`translate(${CX + 84} ${CY - 50}) rotate(${f(-s.minute * 14)})`}><path d={GEAR_MID} fill="url(#pp-rg)" opacity=".6" /><circle r="20" fill="#0c0a0a" opacity=".55" /></g>
        <g transform={`translate(${CX + 40} ${CY + 92}) rotate(${f(s.carrierAngle)})`}><path d={GEAR_MID} fill="url(#pp-steel)" opacity=".45" /></g>
        <g transform={`translate(${CX - 96} ${CY + 40}) rotate(${f(tb * 3)})`}><path d={GEAR_SM} fill="url(#pp-rg)" opacity=".6" /></g>
        <circle cx={CX} cy={CY} r="88" fill="none" stroke="#f0b494" strokeOpacity=".25" strokeDasharray="2 3" />
      </g>

      {/* Hour aperture at noon */}
      <g>
        <rect x={CX - 26} y={CY - 128} width="52" height="34" rx="5" fill="#1a0c07" />
        <rect x={CX - 24} y={CY - 126} width="48" height="30" rx="4" fill="#080707" stroke="url(#pp-rg)" strokeWidth="1.6" />
        <text x={CX} y={CY - 103.5} textAnchor="middle" fontFamily="Georgia, serif" fontSize="22" fontWeight="600" fill="#f1c3a5" data-testid="text-papillon-hour">{hourText}</text>
        <rect x={CX - 24} y={CY - 126} width="48" height="8" rx="4" fill="#fff" opacity=".06" />
      </g>
      <text x={CX} y={CY - 66} textAnchor="middle" fontFamily="'Fraunces', serif" fontSize="7" letterSpacing="1.5" textLength="84" lengthAdjust="spacingAndGlyphs" fill="#d79c7c">BVLGARI · STUDY</text>

      {/* Minute semicircle */}
      <path d={`M${f(pt(R_SCALE + 2, 90)[0])} ${f(pt(R_SCALE + 2, 90)[1])} A${R_SCALE + 2} ${R_SCALE + 2} 0 0 1 ${f(pt(R_SCALE + 2, 270)[0])} ${f(pt(R_SCALE + 2, 270)[1])}`} fill="none" stroke="url(#pp-rg)" strokeWidth="1.2" />
      {ticks.map((t) => (
        <line key={t.m} x1={f(t.x0)} y1={f(t.y0)} x2={f(t.x1)} y2={f(t.y1)} stroke="#e7ae8e" strokeWidth={t.major ? 2 : t.mid ? 1.2 : 0.5} opacity={t.major || t.mid ? 1 : 0.65} />
      ))}
      {ticks.filter((t) => t.mid).map((t) => {
        const [x, y] = pt(R_SCALE - 20, t.a);
        return <text key={t.m} x={f(x)} y={f(y + 3.5)} textAnchor="middle" fontFamily="'Fraunces', serif" fontSize={t.major ? 11 : 8.5} fontWeight={t.major ? 600 : 400} fill="#f0c0a2">{t.m}</text>;
      })}
      <circle cx={f(arcX)} cy={f(arcY)} r="2.2" fill="#ffd9c2" />

      {/* Carrier ring & hands */}
      <g transform={`rotate(${f(s.carrierAngle)} ${CX} ${CY})`}>
        <circle cx={CX} cy={CY} r="88" fill="none" stroke="#2a1510" strokeWidth="5" />
        <circle cx={CX} cy={CY} r="88" fill="none" stroke="url(#pp-rg)" strokeWidth="1.2" opacity=".55" />
      </g>
      {s.hands.map((h) => (
        <Hand key={h.index} angle={h.angle} pivot={h.pivotAngle} ext={h.extension} active={h.active} />
      ))}

      {/* Central tourbillon */}
      <circle cx={CX} cy={CY} r="54" fill="url(#pp-well)" />
      <circle cx={CX} cy={CY} r="54" fill="none" stroke="url(#pp-rg)" strokeWidth="2.5" />
      <g transform={`translate(${CX} ${CY})`}>
        <path d={TB_GEAR} fill="url(#pp-rg)" opacity=".35" />
        <g transform={`rotate(${f(tb)})`}>
          {[0, 120, 240].map((a) => (
            <g key={a} transform={`rotate(${a})`}>
              <path d="M-4 -6 L-6 -42 Q0 -48 6 -42 L4 -6Z" fill="url(#pp-steel)" stroke="#1d1d20" strokeWidth=".5" filter="url(#pp-lift)" />
              <circle cy="-42" r="2" fill="#0b2a7a" />
            </g>
          ))}
          <g transform="translate(0 26)">
            <path d={ESC} fill="url(#pp-steel)" transform={`rotate(${f(-tb * 4)})`} />
            <Jewel x={0} y={0} r={1.4} />
          </g>
          <g>
            <path d={spring} fill="none" stroke="#2a4fb0" strokeWidth=".6" transform={`rotate(${f(bal * 0.35)})`} />
            <g transform={`rotate(${f(bal)})`}>
              <circle r="19" fill="none" stroke="url(#pp-rg)" strokeWidth="3" />
              <path d="M-19 0H19" stroke="url(#pp-rg)" strokeWidth="2" />
              {[0, 90, 180, 270].map((a) => {
                const [x, y] = [19 * Math.sin((a * Math.PI) / 180), -19 * Math.cos((a * Math.PI) / 180)];
                return <circle key={a} cx={f(x)} cy={f(y)} r="1.6" fill="#ffd2b8" stroke="#5a2e20" strokeWidth=".3" />;
              })}
            </g>
          </g>
          <path d="M-36 -3 H36 V3 H-36Z" fill="url(#pp-steel)" stroke="#1d1d20" strokeWidth=".4" filter="url(#pp-lift)" />
          <Jewel x={0} y={0} r={2.2} />
        </g>
      </g>

      {/* Engraved signature, kept clear of the jumping-hour window. */}
      <text x={CX} y={CY - 58} textAnchor="middle" fontFamily="Georgia, serif" fontSize="5" letterSpacing="2" fill="#b47a5e" opacity=".8">PAPILLON</text>

      {/* Sapphire */}
      <path d={`M${CX - 140} ${CY - 30} A150 150 0 0 1 ${CX + 50} ${CY - 145} A170 170 0 0 0 ${CX - 140} ${CY - 30}Z`} fill="url(#pp-glass)" pointerEvents="none" />
      <circle cx={CX} cy={CY} r={R_DIAL} fill="none" stroke="#fff" strokeOpacity=".06" strokeWidth="8" pointerEvents="none" />
    </svg>
  );
}

export default PapillonMovement;
