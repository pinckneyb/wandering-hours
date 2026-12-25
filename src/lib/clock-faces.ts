export type ClockFace = 'urwerk' | 'papillon' | 'medusa';

export function isClockFace(value: string | null): value is ClockFace {
  return value === 'urwerk' || value === 'papillon' || value === 'medusa';
}
