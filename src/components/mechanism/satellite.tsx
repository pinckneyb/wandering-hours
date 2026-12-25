import { memo } from 'react';
import { SATELLITE_HOURS, type SatelliteState } from '@/lib/wandering-math';
import { Jewel, ORBIT, Screw, gearPath, polar } from './parts';

const SAT_GEAR = gearPath(32, 40, 37.4);

function SatelliteBase({ s }: { s: SatelliteState }) {
  const [x, y] = polar(ORBIT, s.angle);
  const presented = Math.round(s.discTurns) % 4;
  const active = s.role === 'active';
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`} data-testid={`satellite-${s.index}`}>
      <circle cx="2" cy="6" r="46" fill="url(#wh-shadow)" />
      <g transform={`rotate(${s.angle.toFixed(2)})`}>
        <polygon
          points="-5.5,-40 5.5,-40 0,-52"
          fill={active ? '#ff6a2b' : '#9aa0a8'}
          stroke={active ? '#7a2408' : '#30343a'}
          strokeWidth=".6"
        />
        <g transform={`rotate(${(-s.discTurns * 90).toFixed(2)})`}>
          <path d={SAT_GEAR} fill="url(#wh-brass)" stroke="#5a3f12" strokeWidth=".4" />
          <circle r="35.5" fill="#0b1224" />
          <circle r="34.5" fill="url(#wh-blued)" />
          <circle r="31" fill="none" stroke="#9fb6ff" strokeOpacity=".18" strokeWidth=".6" />
          {[0, 1, 2, 3].map((k) => (
            <path key={k} d="M0 -4 L0 -34" stroke="#06102c" strokeWidth=".8" opacity=".5" transform={`rotate(${k * 90 + 45})`} />
          ))}
          {SATELLITE_HOURS[s.index].map((h, k) => (
            <text
              key={h}
              transform={`rotate(${k * 90})`}
              y="-15"
              textAnchor="middle"
              fontFamily="'Geist Mono', monospace"
              fontWeight="600"
              fontSize={h > 9 ? 15 : 19}
              letterSpacing="-.5"
              fill="#f3ead2"
              opacity={k === presented ? 1 : 0.32}
              filter={k === presented && active ? 'url(#wh-lume)' : undefined}
            >
              {h}
            </text>
          ))}
          {[45, 135, 225, 315].map((a) => {
            const r = 26;
            const rad = (a * Math.PI) / 180;
            return <Screw key={a} x={r * Math.sin(rad)} y={-r * Math.cos(rad)} r={2.4} angle={a} />;
          })}
          <Jewel x={0} y={0} r={2.8} />
        </g>
      </g>
    </g>
  );
}

export const Satellite = memo(SatelliteBase);
