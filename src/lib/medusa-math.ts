// Pure math for the Medusa: two horizontal rings rotate past one fixed front index.

export interface MedusaState {
  hours12: number; // continuous 0..12
  minutes: number; // continuous 0..60
  seconds: number;
  hourRingAngle: number; // degrees, value at front index = hours12
  minuteRingAngle: number;
  gearAngle: number; // decorative train, driven by time
  label: string;
}

const mod = (a: number, n: number) => ((a % n) + n) % n;

export function computeMedusa(ms: number): MedusaState {
  const d = new Date(ms);
  const sec = d.getSeconds() + d.getMilliseconds() / 1000;
  const minutes = d.getMinutes() + sec / 60;
  const hours12 = (d.getHours() % 12) + minutes / 60;
  const hh = d.getHours() % 12 || 12;
  const mm = String(d.getMinutes()).padStart(2, '0');
  return {
    hours12,
    minutes,
    seconds: sec,
    hourRingAngle: mod(-hours12 * 30, 360),
    minuteRingAngle: mod(-minutes * 6, 360),
    gearAngle: mod((ms / 1000) * 6, 360),
    label: `MB&F x L'Epee Medusa clock reading ${hh}:${mm}`,
  };
}

/** World phase of a ring mark (0 = front, under the indicator; positive = to the viewer's right). */
export function markPhase(markValue: number, unitDeg: number, ringAngle: number) {
  return mod(markValue * unitDeg + ringAngle + 180, 360) - 180;
}

export interface Projected { x: number; y: number; depth: number; scaleX: number; visible: boolean }

/** Project a point on a horizontal cylinder (ellipse rx, ry) seen from slightly above. */
export function projectRing(phaseDeg: number, cx: number, cy: number, rx: number, ry: number): Projected {
  const a = (phaseDeg * Math.PI) / 180;
  const depth = Math.cos(a);
  return { x: cx + rx * Math.sin(a), y: cy + ry * depth, depth, scaleX: Math.max(0, depth), visible: depth > 0.12 };
}
