import type { ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Layers, Pause, Play, Radio, SkipForward } from 'lucide-react';
import { SPEEDS, type ClockMode } from '@/hooks/use-sim-clock';
import { cn } from '@/lib/utils';

interface Props {
  mode: ClockMode;
  speed: number;
  paused: boolean;
  cutaway: boolean;
  onLive: () => void;
  onSpeed: (s: number) => void;
  onPause: () => void;
  onHandoff: () => void;
  onShift: (d: 1 | -1) => void;
  onCutaway: () => void;
  handoffLabel?: string;
  cutawayLabel?: string;
}

function Key({ children, active, onClick, label, testId, className }: { children: ReactNode; active?: boolean; onClick: () => void; label: string; testId: string; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      data-testid={testId}
      className={cn(
        'wh-key min-h-11 rounded-xl px-3 text-sm font-medium inline-flex items-center justify-center gap-2 border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        active
          ? 'bg-primary text-primary-foreground border-primary shadow-[inset_0_1px_0_hsl(220_80%_70%/.5),0_6px_14px_-6px_hsl(222_68%_30%/.7)]'
          : 'bg-card/70 text-foreground border-border hover:bg-card hover:border-primary/40',
        className,
      )}
    >
      {children}
    </button>
  );
}

export function ControlDeck(p: Props) {
  const isLive = p.mode === 'live';
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2">
        <Key active={isLive} onClick={p.onLive} label="Return to live device time" testId="button-live">
          <Radio className="size-4" /> Live time
        </Key>
        <Key active={!isLive && p.paused} onClick={p.onPause} label={p.paused ? 'Resume simulation' : 'Pause simulation'} testId="button-pause">
          {p.paused ? <Play className="size-4" /> : <Pause className="size-4" />}
          {p.paused ? 'Resume' : 'Pause'}
        </Key>
      </div>

      <div>
        <div className="mb-2 font-mono text-[10.5px] uppercase tracking-[.22em] text-muted-foreground">Demonstration rate</div>
        <div className="grid grid-cols-4 gap-1.5 rounded-2xl border border-border bg-secondary/50 p-1.5" role="group" aria-label="Simulation speed">
          {SPEEDS.map((s) => (
            <Key
              key={s}
              active={!isLive && p.speed === s}
              onClick={() => p.onSpeed(s)}
              label={`Run at ${s} times speed`}
              testId={`button-speed-${s}`}
              className="font-mono text-[13px] px-1 border-transparent"
            >
              {s}x
            </Key>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-[auto_1fr_auto] gap-2">
        <Key onClick={() => p.onShift(-1)} label="Back one hour" testId="button-hour-back" className="w-11 px-0">
          <ChevronLeft className="size-4" />
        </Key>
        <Key onClick={p.onHandoff} label={p.handoffLabel ?? 'Jump to the next hour handoff'} testId="button-handoff">
          <SkipForward className="size-4" /> {p.handoffLabel ?? 'Watch a handoff'}
        </Key>
        <Key onClick={() => p.onShift(1)} label="Forward one hour" testId="button-hour-forward" className="w-11 px-0">
          <ChevronRight className="size-4" />
        </Key>
      </div>

      <Key active={p.cutaway} onClick={p.onCutaway} label="Toggle cutaway view of the mechanism" testId="button-cutaway" className="w-full justify-between">
        <span className="inline-flex items-center gap-2">
          <Layers className="size-4" /> {p.cutawayLabel ?? 'Cutaway — lift the cover plate'}
        </span>
        <span className={cn('relative h-5 w-9 rounded-full transition-colors', p.cutaway ? 'bg-accent' : 'bg-muted-foreground/30')}>
          <span className={cn('absolute top-0.5 left-0.5 size-4 rounded-full bg-card shadow transition-transform', p.cutaway && 'translate-x-4')} />
        </span>
      </Key>
    </div>
  );
}
