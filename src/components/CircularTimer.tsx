import type { TimelineStepKind } from '../types/workout';
import { formatClock } from '../engine/timelineBuilder';

interface CircularTimerProps {
  remainingSeconds: number;
  totalSeconds: number;
  kind: TimelineStepKind;
  isPaused: boolean;
}

const RING_COLORS: Record<TimelineStepKind, { stroke: string; track: string; text: string }> = {
  warmup: { stroke: '#0ea5e9', track: '#e0f2fe', text: 'text-sky-700' },
  prep: { stroke: '#0284c7', track: '#e0f2fe', text: 'text-sky-700' },
  work: { stroke: '#0d9488', track: '#ccfbf1', text: 'text-teal-800' },
  switch_side: { stroke: '#0891b2', track: '#cffafe', text: 'text-cyan-800' },
  rest: { stroke: '#10b981', track: '#d1fae5', text: 'text-emerald-700' },
  exercise_break: { stroke: '#10b981', track: '#d1fae5', text: 'text-emerald-700' },
};

export function CircularTimer({
  remainingSeconds,
  totalSeconds,
  kind,
  isPaused,
}: CircularTimerProps) {
  const size = 216;
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const progress =
    totalSeconds > 0 ? Math.min(1, Math.max(0, remainingSeconds / totalSeconds)) : 0;
  const dashOffset = circumference * (1 - progress);
  const colors = RING_COLORS[kind];

  const display = formatClock(remainingSeconds);
  const isLong = display.includes(':');

  return (
    <div className="relative flex items-center justify-center select-none">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90 drop-shadow-sm"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={colors.track}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={colors.stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-[stroke-dashoffset] duration-100 ease-linear"
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span
          className={`tabular-nums-strict font-bold tracking-tight leading-none ${colors.text} ${
            isLong ? 'text-5xl' : 'text-7xl'
          }`}
        >
          {display}
        </span>
        <span className="mt-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
          {isPaused ? 'En pausa' : isLong ? 'min : seg' : 'segundos'}
        </span>
      </div>
    </div>
  );
}
