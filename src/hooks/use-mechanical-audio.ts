import { useCallback, useEffect, useRef, useState } from 'react';

interface ClockAudioInput {
  time: number;
  paused: boolean;
  mode: 'live' | 'sim';
  speed: number;
  handoff?: boolean;
}

/**
 * Use media elements rather than Web Audio for iPhone playback.
 * Web Audio can be silenced by the iPhone ringer switch; media playback uses
 * the device's media volume. Both elements are unlocked in the enable tap.
 */
export function useMechanicalAudio({ time, paused, mode, speed, handoff = true }: ClockAudioInput) {
  const [enabled, setEnabled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [visible, setVisible] = useState(() => !document.hidden);
  const media = useRef<{ tick: HTMLAudioElement; click: HTMLAudioElement } | null>(null);
  const previous = useRef({ time, mode });
  const mounted = useRef(true);

  const stop = useCallback(() => {
    media.current?.tick.pause();
    media.current?.click.pause();
  }, []);

  useEffect(() => {
    mounted.current = true;
    const tick = new Audio(`${import.meta.env.BASE_URL}audio/precision-motor.mp3`);
    const click = new Audio(`${import.meta.env.BASE_URL}audio/handoff.mp3`);
    tick.loop = true;
    tick.volume = 0.5;
    click.volume = 0.85;
    tick.preload = 'auto';
    click.preload = 'auto';
    tick.setAttribute('playsinline', '');
    click.setAttribute('playsinline', '');
    media.current = { tick, click };
    const onError = () => {
      stop();
      if (mounted.current) {
        setEnabled(false);
        setLoading(false);
        setError('Audio could not load. Check your connection, then tap to retry.');
      }
    };
    tick.addEventListener('error', onError);
    click.addEventListener('error', onError);
    const onVisibility = () => {
      if (document.hidden) stop();
      setVisible(!document.hidden);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      mounted.current = false;
      document.removeEventListener('visibilitychange', onVisibility);
      stop();
      tick.removeEventListener('error', onError);
      click.removeEventListener('error', onError);
      tick.removeAttribute('src');
      click.removeAttribute('src');
      tick.load();
      click.load();
      media.current = null;
    };
  }, [stop]);

  const toggle = useCallback(async () => {
    if (enabled) {
      stop();
      setEnabled(false);
      return;
    }
    setError('');
    setLoading(true);
    let timeout: ReturnType<typeof setTimeout> | undefined;
    try {
      const audio = media.current;
      if (!audio) throw new Error('Audio unavailable');
      const sessionNavigator = navigator as Navigator & { audioSession?: { type: string } };
      if (sessionNavigator.audioSession) sessionNavigator.audioSession.type = 'playback';
      if (audio.tick.error) audio.tick.load();
      if (audio.click.error) audio.click.load();
      audio.click.currentTime = 0;
      // Start BOTH elements directly in the tap, before any await, so iOS
      // permits future handoff clicks. The first click also confirms sound.
      const playback = Promise.all([audio.tick.play(), audio.click.play()]);
      await Promise.race([
        playback,
        new Promise<never>((_, reject) => {
          timeout = setTimeout(() => reject(new Error('Audio load timed out')), 10000);
        }),
      ]);
      if (mounted.current) {
        setEnabled(true);
        if (paused || document.hidden) stop();
      } else stop();
    } catch {
      stop();
      if (mounted.current) {
        setEnabled(false);
        setError('Sound could not start. Tap to retry and check your device volume.');
      }
    } finally {
      clearTimeout(timeout);
      if (mounted.current) setLoading(false);
    }
  }, [enabled, paused, stop]);

  useEffect(() => {
    const audio = media.current;
    if (!enabled || paused || !visible || !audio) {
      stop();
      return;
    }
    let cancelled = false;
    void audio.tick.play().catch(() => {
      if (!cancelled) {
        setEnabled(false);
        setError('Sound was interrupted. Tap to enable it again.');
      }
    });
    return () => { cancelled = true; stop(); };
  }, [enabled, paused, visible, stop]);

  useEffect(() => {
    const before = previous.current;
    previous.current = { time, mode };
    const audio = media.current;
    if (!handoff || !enabled || paused || !visible || !audio || audio.tick.paused) return;
    // Suppress manual time jumps and missed hours after backgrounding.
    const delta = time - before.time;
    const maxStep = Math.max(1500, (mode === 'live' ? 1 : speed) * 300);
    if (mode !== before.mode || delta <= 0 || delta > maxStep) return;
    const boundary = new Date(before.time);
    boundary.setHours(boundary.getHours() + 1, 0, 0, 0);
    if (time < boundary.getTime()) return;
    audio.click.currentTime = 0;
    void audio.click.play().catch(() => {
      stop();
      setEnabled(false);
      setError('Sound was interrupted. Tap to enable it again.');
    });
  }, [time, mode, speed, enabled, paused, visible, stop, handoff]);

  return { enabled, loading, error, toggle };
}
