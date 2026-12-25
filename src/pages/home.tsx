import { useEffect, useRef, useState } from 'react';
import { Movement } from '@/components/mechanism/movement';
import { PapillonMovement } from '@/components/mechanism/papillon';
import { MedusaMovement } from '@/components/mechanism/medusa';
import { ControlDeck } from '@/components/control-deck';
import { ReadingGuide } from '@/components/reading-guide';
import { useSimClock } from '@/hooks/use-sim-clock';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { useMechanicalAudio } from '@/hooks/use-mechanical-audio';
import { Volume2, VolumeX } from 'lucide-react';
import { computeMovement, pad, ROMAN } from '@/lib/wandering-math';
import { isClockFace, type ClockFace } from '@/lib/clock-faces';

export default function Home() {
  const clock = useSimClock();
  const reduced = useReducedMotion();
  const [cutaway, setCutaway] = useState(false);
  const [face, setFace] = useState<ClockFace>(() => {
    const requested = new URLSearchParams(window.location.search).get('face');
    if (isClockFace(requested)) return requested;
    try {
      const stored = localStorage.getItem('wh-face');
      return isClockFace(stored) ? stored : 'urwerk';
    }
    catch { return 'urwerk'; }
  });
  const papillon = face === 'papillon';
  const medusa = face === 'medusa';
  const audio = useMechanicalAudio({ ...clock, handoff: !medusa });
  const changeFace = (next: ClockFace) => {
    setFace(next);
    try { localStorage.setItem('wh-face', next); } catch { /* Choice still works without storage. */ }
    const url = new URL(window.location.href);
    url.searchParams.set('face', next);
    window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
  };
  const [velvet, setVelvet] = useState(() => window.location.hash === '#velvet');
  const displaySwitch = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const onHashChange = () => setVelvet(window.location.hash === '#velvet');
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && window.location.hash === '#velvet') {
        window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
        setVelvet(false);
        displaySwitch.current?.focus();
      }
    };
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);
  const toggleVelvet = () => {
    const next = !velvet;
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${next ? '#velvet' : ''}`);
    setVelvet(next);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };
  const state = computeMovement(clock.time);
  const balanceAngle = reduced ? 0 : 150 * Math.sin(clock.beat * Math.PI * 2 * 2.5);
  const mm = pad(state.minutes);
  const ss = pad(state.seconds);
  const remaining = 60 - state.minutes;
  const shownHour = papillon ? pad(new Date(clock.time).getHours()) : state.hour12;
  const label = `Wandering hours reading ${state.hour12}:${mm}. Satellite ${ROMAN[state.activeIndex]} is on the minute arc.`;
  const status = clock.mode === 'live' ? 'Live' : clock.paused ? 'Held' : `Demonstration ${clock.speed}x`;

  return (
    <main className={`wh-page min-h-[100dvh] w-full${velvet ? ' wh-velvet' : ''}${medusa ? ' wh-medusa' : ''}`}>
      <div className="wh-shell mx-auto max-w-6xl px-4 pb-10 pt-5 sm:px-8 lg:pt-10">
        <header className="wh-details wh-rise flex items-end justify-between gap-4 border-b border-border pb-4">
          <div>
            <h1 className="font-serif text-[2.4rem] leading-[.9] sm:text-5xl">
              {medusa ? <>Medusa <em className="text-primary">Hours</em></> : papillon ? <>Papillon <em className="text-primary">Hours</em></> : <>Wandering <em className="text-primary">Hours</em></>}
            </h1>
            <p className="mt-2 font-mono text-[10.5px] uppercase tracking-[.2em] text-muted-foreground">
              {medusa ? 'MB&F × L’Épée 1839 study · rotating rings, Murano glass' : papillon ? 'Papillon study · jumping hours, butterfly minutes' : 'Calibre study 3S · three satellites, 120 degree arc'}
            </p>
          </div>
          <span
            data-testid="status-mode"
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-border bg-card/70 px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider"
          >
            <span className={`size-1.5 rounded-full ${clock.mode === 'live' ? 'bg-accent' : clock.paused ? 'bg-muted-foreground' : 'bg-primary'}`} />
            {status}
          </span>
        </header>

        <div className="wh-display-control">
          <label className="wh-face-picker">
            <span className="sr-only">Clock face</span>
            <select aria-label="Clock face" data-testid="select-clock-face" value={face} onChange={(event) => {
              if (isClockFace(event.target.value)) changeFace(event.target.value);
            }}>
              <option value="urwerk">Urwerk</option>
              <option value="papillon">Papillon</option>
              <option value="medusa">Medusa</option>
            </select>
          </label>
          <div className="wh-sound-control">
            <button
              type="button"
              aria-label={audio.enabled ? 'Mute mechanical sound' : 'Enable mechanical sound'}
              aria-pressed={audio.enabled}
              aria-describedby={audio.error ? 'sound-error' : undefined}
              disabled={audio.loading}
              onClick={() => void audio.toggle()}
              className="wh-display-switch"
            >
              {audio.enabled ? <Volume2 size={16} aria-hidden="true" /> : <VolumeX size={16} aria-hidden="true" />}
              <span>{audio.loading ? 'Loading sound…' : audio.enabled ? 'Sound on' : 'Sound off'}</span>
            </button>
            {audio.error && <p id="sound-error" className="wh-sound-error" role="alert">{audio.error}</p>}
          </div>
          <button
            ref={displaySwitch}
            type="button"
            role="switch"
            aria-checked={velvet}
            aria-label="Clock-only velvet display"
            onClick={toggleVelvet}
            className="wh-display-switch"
          >
            <span className="wh-switch-track" aria-hidden="true"><span /></span>
            <span>{velvet ? 'Full display' : 'Velvet display'}</span>
          </button>
        </div>

        <div className="wh-layout mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-14">
          <section className="wh-clock-section wh-rise lg:sticky lg:top-8 lg:self-start" style={{ animationDelay: '.08s' }}>
            <div className="wh-clock-frame mx-auto max-w-[560px]">
              {medusa
                ? <MedusaMovement time={clock.time} cutaway={cutaway} balanceAngle={balanceAngle} reduced={reduced} />
                : papillon
                ? <PapillonMovement time={clock.time} cutaway={cutaway} balanceAngle={balanceAngle} reduced={reduced} />
                : <Movement state={state} cutaway={cutaway} balanceAngle={balanceAngle} label={label} />}
            </div>
            {velvet && (
              <div className="wh-velvet-time" role="timer" aria-label={`Digital time ${shownHour}:${mm}:${ss}`}>
                <span>{shownHour}:{mm}</span>
                <span className="wh-velvet-seconds">{ss}</span>
              </div>
            )}
          </section>

          <section className="wh-details wh-rise space-y-8" style={{ animationDelay: '.18s' }}>
            <div className="rounded-3xl border border-card-border bg-card/70 p-5 shadow-[0_20px_40px_-28px_hsl(222_40%_20%/.5)] backdrop-blur-sm">
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-[10.5px] uppercase tracking-[.22em] text-muted-foreground">Reading</span>
                <span className="font-mono text-[10.5px] uppercase tracking-[.22em] text-muted-foreground">
                  {medusa ? 'Two continuously rotating rings' : papillon ? '24-hour jumping display' : `Sat. ${ROMAN[state.activeIndex]} on arc`}
                </span>
              </div>
              <div className="mt-1 flex items-baseline gap-1 font-mono tabular-nums" data-testid="text-time">
                <span className="text-6xl font-semibold tracking-tight text-primary">{shownHour}</span>
                <span className="text-5xl text-muted-foreground/60">:</span>
                <span className="text-6xl font-semibold tracking-tight">{mm}</span>
                <span className="ml-1 text-xl text-muted-foreground">{ss}</span>
              </div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
                <div className="h-full origin-left rounded-full bg-accent" style={{ transform: `scaleX(${state.minutes / 60})` }} />
              </div>
              <p className="mt-2 font-mono text-[11px] text-muted-foreground" data-testid="text-handoff">
                {medusa ? 'Next hour' : 'Next handoff'} in {Math.floor(remaining)}m {pad((remaining % 1) * 60)}s, to hour {papillon ? pad((new Date(clock.time).getHours() + 1) % 24) : (state.hour12 % 12) + 1}
              </p>
              <p className="sr-only" aria-live="polite">{`${shownHour}:${mm}`}</p>
            </div>

            <ControlDeck
              mode={clock.mode}
              speed={clock.speed}
              paused={clock.paused}
              cutaway={cutaway}
              onLive={clock.goLive}
              onSpeed={clock.setSpeed}
              onPause={clock.togglePause}
              onHandoff={clock.jumpToHandoff}
              onShift={clock.shiftHour}
              onCutaway={() => setCutaway((c) => !c)}
              handoffLabel={medusa ? 'Watch an hour change' : undefined}
              cutawayLabel={medusa ? 'Cutaway — look through the glass' : undefined}
            />

            <ReadingGuide face={face} />
          </section>
        </div>

        <footer className="wh-details mt-12 border-t border-border pt-4 font-mono text-[10.5px] leading-relaxed text-muted-foreground">
          An independent study inspired by {medusa ? 'Medusa by MB&F × L’Épée 1839' : papillon ? 'the Bulgari Octo Roma Central Tourbillon Papillon' : 'Urwerk wandering-hour watches'}. Not an official product, not affiliated with or endorsed by {medusa ? 'MB&F or L’Épée 1839' : papillon ? 'Bulgari' : 'Urwerk'}. Time is read from this device. Sound is an illustrative mechanical effect, not a recording of these timepieces.
        </footer>
      </div>
    </main>
  );
}
