import { CheckCircle2, Home, RotateCcw, Sparkles } from 'lucide-react';
import { BRAND } from '../config/brand';
import { formatDurationCompact } from '../engine/timelineBuilder';

interface CompletionSummaryProps {
  elapsedSeconds: number;
  exerciseCount: number;
  onRepeatStretch: () => void;
  onRestart: () => void;
  onBackHome: () => void;
}

export function CompletionSummary({
  elapsedSeconds,
  exerciseCount,
  onRepeatStretch,
  onRestart,
  onBackHome,
}: CompletionSummaryProps) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center px-4 py-10 text-center">
      <div className="wiifit-card w-full rounded-3xl p-6 sm:p-8">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-teal-100 text-teal-600 animate-soft-pulse">
          <CheckCircle2 className="h-10 w-10" />
        </div>

        <span className="mt-4 inline-flex items-center gap-1 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
          <Sparkles className="h-3.5 w-3.5" />
          Sesión completada
        </span>

        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          ¡Excelente trabajo!
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Mantener la constancia de 2 a 3 veces por semana ayuda a proteger tu columna y reducir
          molestias a largo plazo.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Tiempo activo
            </p>
            <p className="mt-1 text-2xl font-bold text-teal-700">
              {formatDurationCompact(Math.max(elapsedSeconds, 60))}
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Ejercicios
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-800">{exerciseCount}</p>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-teal-600 px-5 py-3.5 text-sm font-bold text-white shadow-md shadow-teal-600/20 transition hover:bg-teal-700"
          >
            <Home className="h-4 w-4" />
            Volver al inicio
          </button>

          <button
            type="button"
            onClick={onRepeatStretch}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-teal-200 bg-teal-50/70 px-5 py-3 text-sm font-semibold text-teal-800 transition hover:bg-teal-100"
          >
            <Sparkles className="h-4 w-4" />
            Hacer estiramiento final suave
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" />
            Repetir esta rutina
          </button>
        </div>

        <p className="mt-6 text-xs text-slate-400">{BRAND.disclaimer}</p>
      </div>
    </div>
  );
}
