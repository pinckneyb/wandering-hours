import { useMemo } from 'react';
import type { MovementState } from '@/lib/wandering-math';
import { CX, CY, Defs, Jewel, ORBIT, Screw, gearPath, polar } from './parts';
import { Satellite } from './satellite';

const R_AP = 178;
const W_IN = 46;
const W_OUT = 140;
const W_ANG = 76;
const BX = CX;
const BY = CY + 104;

const p = (r: number, a: number) => polar(r, a).map((v) => v.toFixed(2)).join(' ');

const COVER_PATH = [
  `M${CX - R_AP} ${CY} a${R_AP} ${R_AP} 0 1 0 ${R_AP * 2} 0 a${R_AP} ${R_AP} 0 1 0 ${-R_AP * 2} 0Z`,
  `M${p(W_IN, -W_ANG)} L${p(W_OUT, -W_ANG)} A${W_OUT} ${W_OUT} 0 0 1 ${p(W_OUT, W_ANG)} L${p(W_IN, W_ANG)} A${W_IN} ${W_IN} 0 0 0 ${p(W_IN, -W_ANG)}Z`,
  `M${BX - 36} ${BY} a36 36 0 1 0 72 0 a36 36 0 1 0 -72 0Z`,
].join(' ');

const CAROUSEL_GEAR = gearPath(96, 70, 67.2);
const ENGRAVE_ARC = `M${p(160, -112)} A160 160 0 0 0 ${p(160, 112)}`;

function hairspring() {
  let d = '';
  for (let i = 0; i <= 220; i++) {
    const t = (i / 220) * Math.PI * 2 * 6;
    const r = 3.5 + (i / 220) * 13;
    d += `${i ? 'L' : 'M'}${(r * Math.cos(t)).toFixed(2)} ${(r * Math.sin(t)).toFixed(2)}`;
  }
  return d;
}

interface Props {
  state: MovementState;
  cutaway: boolean;
  balanceAngle: number;
  label: string;
}

export function Movement({ state, cutaway, balanceAngle, label }: Props) {
  const spring = useMemo(hairspring, []);
  const active = state.satellites[state.activeIndex];
  const ticks = useMemo(
    () =>
      Array.from({ length: 61 }, (_, m) => {
        const a = -60 + m * 2;
        const major = m % 15 === 0;
        const mid = m % 5 === 0;
        return { m, a, r0: major ? 144 : mid ? 147 : 150, major, mid };
      }),
    [],
  );
  const arcEnd = polar(153, active.angle);
  const arcLarge = active.angle + 60 > 180 ? 1 : 0;

  return (
    <svg viewBox="0 0 420 470" className="w-full h-auto select-none" role="img" aria-label={label} data-testid="svg-movement">
      <Defs />
      {/* Case */}
      <g filter="url(#wh-drop)">
        <rect x="12" y="18" width="396" height="434" rx="128" fill="url(#wh-case)" />
      </g>
      <defs>
        <clipPath id="wh-case-clip">
          <rect x="12" y="18" width="396" height="434" rx="128" />
        </clipPath>
      </defs>
      <g clipPath="url(#wh-case-clip)">
        <rect x="12" y="18" width="396" height="434" rx="128" fill="#fff" filter="url(#wh-brushed)" opacity=".5" style={{ mixBlendMode: 'overlay' }} />
      </g>
      <rect x="13" y="19" width="394" height="432" rx="127" fill="none" stroke="#c9ccd1" strokeOpacity=".5" strokeWidth="1.2" />
      {/* Crown */}
      <g>
        <rect x="402" y="214" width="14" height="42" rx="4" fill="url(#wh-steel)" stroke="#2a2d32" strokeWidth=".6" />
        {Array.from({ length: 9 }, (_, i) => (
          <line key={i} x1="404" x2="414" y1={218 + i * 4.3} y2={218 + i * 4.3} stroke="#2a2d32" strokeWidth=".8" opacity=".7" />
        ))}
      </g>
      {[[58, 64], [362, 64], [58, 406], [362, 406]].map(([x, y], i) => (
        <Screw key={i} x={x} y={y} r={6} angle={18 + i * 47} />
      ))}
      {/* Bezel */}
      <circle cx={CX} cy={CY} r={R_AP + 9} fill="url(#wh-bevel)" />
      <circle cx={CX} cy={CY} r={R_AP + 1} fill="#0c0d10" />

      {/* Base plate with perlage */}
      <circle cx={CX} cy={CY} r={R_AP} fill="url(#wh-perlage)" />
      <circle cx={CX} cy={CY} r={R_AP} fill="none" stroke="#000" strokeOpacity=".5" strokeWidth="6" />

      {/* Carousel */}
      <g transform={`rotate(${(state.carouselAngle - 60).toFixed(2)} ${CX} ${CY})`}>
        <g transform={`translate(${CX} ${CY})`}>
          <circle r="72" fill="#000" opacity=".25" transform="translate(1 3)" />
          <path d={CAROUSEL_GEAR} fill="url(#wh-brass)" stroke="#5a3f12" strokeWidth=".4" />
          <circle r="62" fill="#8e6a2c" />
          <circle r="60" fill="url(#wh-brass)" opacity=".85" />
          {[0, 1, 2].map((i) => (
            <path key={`c${i}`} d="M-14 -24 A28 28 0 0 1 14 -24 L22 -48 A52 52 0 0 0 -22 -48Z" fill="#1d1a14" opacity=".75" transform={`rotate(${i * 120 + 60})`} />
          ))}
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`rotate(${-i * 120})`}>
              <path d={`M-11 0 L-9 ${-ORBIT + 6} Q0 ${-ORBIT - 6} 9 ${-ORBIT + 6} L11 0Z`} fill="url(#wh-steel)" stroke="#2b2e33" strokeWidth=".6" filter="url(#wh-lift)" />
              <line x1="0" y1="-8" x2="0" y2={-ORBIT + 8} stroke="#fff" strokeOpacity=".35" strokeWidth=".8" />
              <Screw x={0} y={-46} r={3.4} angle={i * 50} />
            </g>
          ))}
        </g>
      </g>

      {state.satellites.map((s) => (
        <Satellite key={s.index} s={s} />
      ))}

      {/* Fixed central bridge */}
      <g filter="url(#wh-lift)">
        <circle cx={CX} cy={CY} r="24" fill="url(#wh-steel)" stroke="#25282d" strokeWidth=".8" />
        <circle cx={CX} cy={CY} r="20" fill="none" stroke="#fff" strokeOpacity=".25" />
      </g>
      <Jewel x={CX} y={CY} r={4.2} />
      <Screw x={CX - 13} y={CY + 8} r={3} angle={70} />
      <Screw x={CX + 13} y={CY + 8} r={3} angle={-20} />

      {/* Cover plate */}
      <g className="wh-cover" style={{ opacity: cutaway ? 0.1 : 1, transform: cutaway ? 'scale(1.015)' : 'none' }} data-testid="layer-cover">
        <path d={COVER_PATH} fillRule="evenodd" fill="url(#wh-cover)" filter="url(#wh-lift)" />
        <clipPath id="wh-cover-clip">
          <path d={COVER_PATH} clipRule="evenodd" />
        </clipPath>
        <rect x={CX - R_AP} y={CY - R_AP} width={R_AP * 2} height={R_AP * 2} filter="url(#wh-brushed)" clipPath="url(#wh-cover-clip)" opacity=".7" />
        <path d={COVER_PATH} fillRule="evenodd" fill="none" stroke="#c7cbd1" strokeOpacity=".55" strokeWidth=".9" />
        <path id="wh-engrave" d={ENGRAVE_ARC} fill="none" />
        <text fontFamily="'Geist Mono', monospace" fontSize="7.2" letterSpacing="2.4" fill="#a9adb4" opacity=".85">
          <textPath href="#wh-engrave" startOffset="50%" textAnchor="middle">
            WANDERING HOURS · INDEPENDENT STUDY AFTER URWERK
          </textPath>
        </text>
        {[-118, 118, -150, 150].map((a, i) => {
          const [x, y] = polar(158, a);
          return <Screw key={a} x={x} y={y} r={4.2} angle={a + i * 20} />;
        })}
        {/* Minute track */}
        {ticks.map((t) => {
          const [x0, y0] = polar(t.r0, t.a);
          const [x1, y1] = polar(158, t.a);
          return (
            <line key={t.m} x1={x0} y1={y0} x2={x1} y2={y1} stroke="#ebe3cf" strokeWidth={t.major ? 1.6 : t.mid ? 1 : 0.5} opacity={t.major || t.mid ? 0.95 : 0.6} />
          );
        })}
        {ticks
          .filter((t) => t.major)
          .map((t) => {
            const [x, y] = polar(168, t.a);
            return (
              <text key={t.m} x={x} y={y + 3} textAnchor="middle" fontFamily="'Geist Mono', monospace" fontSize="9" fontWeight="500" fill="#f3ead2">
                {t.m}
              </text>
            );
          })}
      </g>
      {/* Elapsed minute arc */}
      <path
        d={`M${p(153, -60)} A153 153 0 ${arcLarge} 1 ${arcEnd[0].toFixed(2)} ${arcEnd[1].toFixed(2)}`}
        fill="none"
        stroke="#ff6a2b"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity=".9"
      />

      {/* Balance */}
      <circle cx={BX} cy={BY} r="35" fill="url(#wh-cup)" />
      <g transform={`translate(${BX} ${BY})`}>
        <path d={spring} fill="none" stroke="#2c4fae" strokeWidth=".7" transform={`rotate(${(balanceAngle * 0.35).toFixed(1)})`} />
        <g transform={`rotate(${balanceAngle.toFixed(1)})`}>
          <circle r="26" fill="none" stroke="url(#wh-brass)" strokeWidth="3.6" />
          <path d="M-26 0 H26 M0 -26 V26" stroke="url(#wh-brass)" strokeWidth="2.4" />
          {[0, 90, 180, 270].map((a) => (
            <circle key={a} r="1.8" cx={28 * Math.sin((a * Math.PI) / 180)} cy={-28 * Math.cos((a * Math.PI) / 180)} fill="#e9c97c" stroke="#5a3f12" strokeWidth=".4" />
          ))}
        </g>
        <rect x="-34" y="-5" width="68" height="10" rx="5" fill="url(#wh-steel)" stroke="#25282d" strokeWidth=".6" filter="url(#wh-lift)" />
        <Jewel x={0} y={0} r={2.6} />
        <Screw x={-27} y={0} r={2.6} angle={40} />
        <Screw x={27} y={0} r={2.6} angle={-10} />
      </g>

      {/* Sapphire reflection */}
      <path d={`M${CX - 160} ${CY - 40} A170 170 0 0 1 ${CX + 60} ${CY - 168} A190 190 0 0 0 ${CX - 160} ${CY - 40}Z`} fill="url(#wh-glass)" pointerEvents="none" />
      <circle cx={CX} cy={CY} r={R_AP} fill="none" stroke="#fff" strokeOpacity=".08" strokeWidth="10" pointerEvents="none" />
    </svg>
  );
}
