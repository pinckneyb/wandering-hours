import { SATELLITE_HOURS, ROMAN } from '@/lib/wandering-math';
import type { ClockFace } from '@/lib/clock-faces';

const STEPS = [
  ['The arc', 'The window at twelve is a 120 degree minute track. Zero sits at the left edge, sixty at the right.'],
  ['The satellite', 'One satellite is always inside the arc. The numeral it carries is the hour; the flame pointer beside it gives the minutes.'],
  ['The handoff', 'At sixty it slips under the plate while the next satellite enters at zero with the following hour. Below, it turns a quarter to present its next numeral.'],
];

const PAPILLON_STEPS = [
  ['The jumping hour', 'Read the window at twelve for the hour, in 24-hour time. It advances instantly when the minutes reach sixty.'],
  ['The butterfly minutes', 'The extended gold lozenge points to the lower semicircle: zero at the right, thirty at the bottom, sixty at the left. Its opposite partner waits folded sideways.'],
  ['The handoff', 'During the final five minutes, the waiting hand turns a quarter turn into position. At the hour it takes over at zero while the departing hand folds away. The central tourbillon turns once a minute.'],
];

const MEDUSA_STEPS = [
  ['The fixed pointer', 'Read both rings against the single vertical pointer at the front of the glass bell. The pointer stays still; the rings move beneath it.'],
  ['The rotating rings', 'The upper ring shows twelve-hour time; the lower ring shows minutes. Both turn continuously, so the hour advances gradually rather than jumping.'],
  ['The suspended movement', 'The exposed mechanism sits beneath the rings inside a jellyfish-shaped glass dome. The original has a seven-day movement beating at 2.5 Hz; this study follows your device time.'],
];

export function ReadingGuide({ face = 'urwerk' }: { face?: ClockFace }) {
  const papillon = face === 'papillon';
  const medusa = face === 'medusa';
  return (
    <section aria-labelledby="guide-title" className="space-y-5">
      <h2 id="guide-title" className="font-serif text-3xl leading-none">How to read it</h2>
      <ol className="space-y-4">
        {(medusa ? MEDUSA_STEPS : papillon ? PAPILLON_STEPS : STEPS).map(([t, d], i) => (
          <li key={t} className="grid grid-cols-[2rem_1fr] gap-3">
            <span className="font-mono text-xs text-accent pt-0.5">0{i + 1}</span>
            <div>
              <div className="text-sm font-semibold">{t}</div>
              <p className="text-sm leading-relaxed text-muted-foreground">{d}</p>
            </div>
          </li>
        ))}
      </ol>
      {face === 'urwerk' && <div className="grid grid-cols-3 gap-2" data-testid="table-satellites">
        {SATELLITE_HOURS.map((hours, i) => (
          <div key={i} className="rounded-xl border border-border bg-card/60 p-3">
            <div className="font-mono text-[10px] uppercase tracking-[.2em] text-muted-foreground">Sat. {ROMAN[i]}</div>
            <div className="mt-1 font-mono text-sm text-primary">{hours.join(' · ')}</div>
          </div>
        ))}
      </div>}
    </section>
  );
}
