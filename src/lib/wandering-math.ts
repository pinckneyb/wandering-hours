// Kinematics of a three-satellite wandering-hours movement.
// Angles are in degrees, measured clockwise from 12 o'clock.
// The minute track spans -60 (minute 0) to +60 (minute 60): a 120 degree sector.

export const SATELLITE_HOURS: number[][] = [
  [1, 4, 7, 10],
  [2, 5, 8, 11],
  [3, 6, 9, 12],
];

export type SatelliteRole = 'active' | 'next' | 'previous';

export interface SatelliteState {
  index: number;
  angle: number; // orbital position
  discTurns: number; // continuous numeral index (0..4), 1 = one quarter turn
  shownHour: number;
  role: SatelliteRole;
}

export interface MovementState {
  hour12: number;
  minutes: number; // fractional 0..60
  seconds: number;
  carouselAngle: number;
  activeIndex: number;
  satellites: SatelliteState[];
}

export const wrapHour = (h: number) => ((((h - 1) % 12) + 12) % 12) + 1;
const smooth = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};
const norm = (deg: number) => ((((deg + 180) % 360) + 360) % 360) - 180;

export function computeMovement(ms: number): MovementState {
  const d = new Date(ms);
  const hour12 = d.getHours() % 12 || 12;
  const seconds = d.getSeconds() + d.getMilliseconds() / 1000;
  const minutes = d.getMinutes() + seconds / 60;
  const activeIndex = (hour12 - 1) % 3;
  // Carousel turns 120 degrees per hour: one full revolution every three hours.
  const carouselAngle = 120 * (hour12 - 1) + 2 * minutes;

  const satellites = [0, 1, 2].map<SatelliteState>((i) => {
    const offset = (i - activeIndex + 3) % 3;
    const role: SatelliteRole = offset === 0 ? 'active' : offset === 1 ? 'next' : 'previous';
    const shownHour = wrapHour(offset === 0 ? hour12 : offset === 1 ? hour12 + 1 : hour12 - 1);
    let discTurns = SATELLITE_HOURS[i].indexOf(shownHour);
    // The departing satellite indexes its disc a quarter turn while hidden at 6 o'clock.
    if (role === 'previous') discTurns += smooth((minutes - 48) / 11);
    return {
      index: i,
      angle: norm(carouselAngle - 60 - 120 * i),
      discTurns,
      shownHour,
      role,
    };
  });

  return { hour12, minutes, seconds, carouselAngle, activeIndex, satellites };
}

export const ROMAN = ['I', 'II', 'III'];

export function pad(n: number) {
  return String(Math.floor(n)).padStart(2, '0');
}
