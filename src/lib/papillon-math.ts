// Pure math for the Papillon (Daniel Roth / Bulgari) alternating-hand display.
// Angles: degrees, 0 = 12 o'clock, clockwise positive.

export interface PapillonState {
  hour24: number; // local hour 0-23 for jumping aperture
  minute: number; // 0-59.999 fractional
  second: number;
  carrierAngle: number; // continuous carrier rotation (deg)
  activeHand: 0 | 1;
  hands: { index: 0 | 1; active: boolean; angle: number; pivotAngle: number; extension: number }[];
  minuteAngle: number; // position on semicircle 90..270
  tourbillonAngle: number;
  label: string;
}

const pad = (n: number) => String(n).padStart(2, '0');

export function computePapillon(ms: number): PapillonState {
  const d = new Date(ms);
  const hour24 = d.getHours();
  const sec = d.getSeconds() + d.getMilliseconds() / 1000;
  const minute = d.getMinutes() + sec / 60;
  const frac = minute / 60;
  // Local hour count since epoch-local (offset-aware) for parity.
  const localMs = ms - d.getTimezoneOffset() * 60000;
  const hourCount = Math.floor(localMs / 3600000);
  const activeHand = (((hourCount % 2) + 2) % 2) as 0 | 1;
  // Carrier makes one half-turn per hour; hand A on carrier at 90 deg offset.
  // Active hand angle = 90 + 180*frac. Carrier angle = active hand angle continuous.
  const carrierAngle = hourCount * 180 + 90 + frac * 180;
  const minuteAngle = 90 + frac * 180;
  const hands = ([0, 1] as const).map((index) => {
    const active = index === activeHand;
    const handAngle = active ? minuteAngle : minuteAngle + 180;
    // inactive: tangential for 55m, turns 90 deg over last 5 to radial
    let pivotAngle = 0;
    let extension = 1;
    if (!active) {
      const t = Math.max(0, Math.min(1, (minute - 55) / 5));
      const e = t * t * (3 - 2 * t);
      pivotAngle = 90 * (1 - e);
      extension = 0.35 + 0.65 * e;
      // The just-departed hand folds away over two seconds after handoff.
      // Its pivot continues around the upper half, rather than snapping back.
      if (minute < 2 / 60) {
        const t = minute * 30;
        const e = t * t * (3 - 2 * t);
        pivotAngle = 90 * e;
        extension = 1 - 0.65 * e;
      }
    }
    return { index, active, angle: ((handAngle % 360) + 360) % 360, pivotAngle, extension };
  });
  const tourbillonAngle = sec * 6;
  const label = `Papillon jumping hour ${pad(hour24)}, minutes ${pad(Math.floor(minute))}. Local time ${pad(hour24)}:${pad(Math.floor(minute))}`;
  return { hour24, minute, second: sec, carrierAngle, activeHand, hands, minuteAngle, tourbillonAngle, label };
}
