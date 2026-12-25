import { useCallback, useEffect, useRef, useState } from 'react';

export type ClockMode = 'live' | 'sim';
export const SPEEDS = [1, 60, 600, 3600] as const;

export function useSimClock() {
  const [mode, setMode] = useState<ClockMode>('live');
  const [speed, setSpeedState] = useState<number>(60);
  const [paused, setPaused] = useState(false);
  const [frame, setFrame] = useState(() => ({ t: Date.now(), beat: 0 }));

  const modeRef = useRef(mode);
  const speedRef = useRef(speed);
  const pausedRef = useRef(paused);
  const simRef = useRef(Date.now());
  const beatRef = useRef(0);
  modeRef.current = mode;
  speedRef.current = speed;
  pausedRef.current = paused;

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(now - last, 250);
      last = now;
      let t: number;
      if (modeRef.current === 'live') {
        t = Date.now();
        simRef.current = t;
      } else {
        if (!pausedRef.current) simRef.current += dt * speedRef.current;
        t = simRef.current;
      }
      if (!pausedRef.current) beatRef.current += dt / 1000;
      setFrame({ t, beat: beatRef.current });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const goLive = useCallback(() => {
    setMode('live');
    setPaused(false);
  }, []);

  const startDemo = useCallback((s?: number) => {
    if (modeRef.current === 'live') simRef.current = Date.now();
    if (s) setSpeedState(s);
    else if (speedRef.current === 1) setSpeedState(60);
    setMode('sim');
    setPaused(false);
  }, []);

  const setSpeed = useCallback((s: number) => {
    if (modeRef.current === 'live') simRef.current = Date.now();
    setSpeedState(s);
    setMode('sim');
  }, []);

  const togglePause = useCallback(() => {
    if (modeRef.current === 'live') {
      simRef.current = Date.now();
      setSpeedState(1);
      setMode('sim');
      setPaused(true);
      return;
    }
    setPaused((p) => !p);
  }, []);

  const jumpToHandoff = useCallback(() => {
    const d = new Date(modeRef.current === 'live' ? Date.now() : simRef.current);
    if (d.getMinutes() >= 58) d.setHours(d.getHours() + 1);
    d.setMinutes(57, 50, 0);
    simRef.current = d.getTime();
    if (speedRef.current < 60 || speedRef.current > 600) setSpeedState(60);
    setMode('sim');
    setPaused(false);
  }, []);

  const shiftHour = useCallback((dir: 1 | -1) => {
    if (modeRef.current === 'live') simRef.current = Date.now();
    simRef.current += dir * 3600_000;
    setMode('sim');
  }, []);

  return { time: frame.t, beat: frame.beat, mode, speed, paused, goLive, startDemo, setSpeed, togglePause, jumpToHandoff, shiftHour };
}
