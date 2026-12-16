import { useEffect } from 'react';
import {
  Bell,
  BellOff,
  ChevronRight,
  Lightbulb,
  Pause,
  Play,
  Plus,
  SkipBack,
  SkipForward,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { SessionConfig, TimelineStep } from '../types/workout';
import { useWorkoutEngine } from '../engine/useWorkoutEngine';
import { useWakeLock } from '../hooks/useWakeLock';
import { useMediaSession } from '../hooks/useMediaSession';
import { CircularTimer } from './CircularTimer';
import { CompletionSummary } from './CompletionSummary';

interface ActiveSessionProps {
  steps: TimelineStep[];
  config: SessionConfig;
  onToggleVoice: () => void;
  onToggleChimes: () => void;
  onExit: () => void;
  onStartStretchCooldown: () => void;
}

const BLOCK_LABELS: Record<TimelineStep['block'], string> = {
  warmup: 'Calentamiento',
  stretch: 'Estiramiento',
  strength: 'Fortalecimiento',
  cooldown: 'Estiramiento final',
};

const PHASE_BADGE_STYLES: Record<TimelineStep['kind'], string> = {
  warmup: 'bg-sky-100 text-sky-800',
  prep: 'bg-sky-100 text-sky-800',
  work: 'bg-teal-100 text-teal-800',
  switch_side: 'bg-cyan-100 text-cyan-800',
  rest: 'bg-emerald-100 text-emerald-800',
  exercise_break: 'bg-emerald-100 text-emerald-800',
};

export function ActiveSession({
  steps,
  config,
  onToggleVoice,
  onToggleChimes,
  onExit,
  onStartStretchCooldown,
}: ActiveSessionProps) {
  const engine = useWorkoutEngine(steps, config.voiceEnabled, config.chimesEnabled);
  const { currentStep, isPaused, isCompleted, togglePause, nextStep, prevExercise, nextExercise } =
    engine;

  const isWakeLocked = useWakeLock(!isPaused && !isCompleted);

  useMediaSession({
    active: !isCompleted && Boolean(currentStep),
    title: currentStep?.exerciseName ?? 'Rutina de Columna',
    phase: currentStep?.phaseTitle ?? '',
    isPaused,
    artworkUrl: currentStep?.imageUrl,
    onTogglePause: togglePause,
    onNext: nextExercise,
    onPrev: prevExercise,
  });

  // Atajos de teclado para laptop/tablet en el piso
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isCompleted) return;
      if (e.code === 'Space') {
        e.preventDefault();
        togglePause();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        nextStep();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        prevExercise();
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        engine.addSeconds(10);
      } else if (e.code === 'Escape') {
        onExit();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCompleted, togglePause, nextStep, prevExercise, engine, onExit]);

  if (isCompleted) {
    const uniqueExercisesCompleted = new Set(
      steps.filter((s) => s.kind !== 'warmup').map((s) => s.exerciseId)
    ).size;

    return (
      <CompletionSummary
        elapsedSeconds={engine.elapsedSeconds}
        exerciseCount={uniqueExercisesCompleted}
        onRepeatStretch={onStartStretchCooldown}
        onRestart={engine.restart}
        onBackHome={onExit}
      />
    );
  }

  if (!currentStep) {
    return null;
  }

  const remainingSeconds = engine.remainingMs / 1000;

  return (
    <div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-4 pb-6 pt-3 sm:px-6 sm:pt-5">
      {/* Barra de progreso global ultra limpia */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-teal-100/80">
        <div
          className="h-full rounded-full bg-gradient-to-r from-teal-400 to-teal-600 transition-all duration-300"
          style={{ width: `${Math.round(engine.progressRatio * 100)}%` }}
        />
      </div>

      {/* Header compacto */}
      <header className="mt-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-teal-800 shadow-xs ring-1 ring-teal-100">
            {BLOCK_LABELS[currentStep.block]}
          </span>
          {isWakeLocked && (
            <span
              className="hidden items-center gap-1 rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-medium text-slate-500 sm:inline-flex"
              title="Tu pantalla permanecerá encendida durante la rutina"
            >
              <Sun className="h-3.5 w-3.5 text-amber-500" />
              Pantalla activa
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleVoice}
            aria-label={config.voiceEnabled ? 'Silenciar voz' : 'Activar voz'}
            className={`flex h-10 w-10 items-center justify-center rounded-full border transition ${
              config.voiceEnabled
                ? 'border-teal-200 bg-white text-teal-700 hover:bg-teal-50'
                : 'border-slate-200 bg-slate-100 text-slate-400'
            }`}
          >
            {config.voiceEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          </button>

          <button
            type="button"
            onClick={onToggleChimes}
            aria-label={config.chimesEnabled ? 'Silenciar tonos' : 'Activar tonos'}
            className={`flex h-10 w-10 items-center justify-center rounded-full border transition ${
              config.chimesEnabled
                ? 'border-teal-200 bg-white text-teal-700 hover:bg-teal-50'
                : 'border-slate-200 bg-slate-100 text-slate-400'
            }`}
          >
            {config.chimesEnabled ? <Bell className="h-5 w-5" /> : <BellOff className="h-5 w-5" />}
          </button>

          <button
            type="button"
            onClick={onExit}
            aria-label="Salir de la rutina"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:bg-rose-50 hover:text-rose-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Escenario principal "Legible a 2 metros" */}
      <main className="mt-4 grid flex-1 items-center gap-5 lg:grid-cols-12">
        {/* Columna Ilustración Wii Fit */}
        <div className="lg:col-span-7">
          <div className="wiifit-card relative overflow-hidden rounded-3xl bg-white p-2 sm:p-3">
            <div className="relative overflow-hidden rounded-2xl bg-[#f5f9fa]">
              <img
                src={currentStep.imageUrl}
                alt={currentStep.exerciseName}
                className={`aspect-[4/3] w-full object-cover transition-transform duration-700 ${
                  currentStep.kind === 'work' && !isPaused ? 'scale-[1.015]' : 'scale-100'
                }`}
              />

              {/* Badges sobre el escenario */}
              <div className="absolute left-3 top-3 flex flex-wrap items-center gap-2">
                {currentStep.exerciseNumber !== undefined && (
                  <span className="rounded-full bg-slate-900/75 px-3 py-1 text-xs font-bold text-white backdrop-blur-sm">
                    Ejercicio {currentStep.exerciseNumber}
                  </span>
                )}
                {currentStep.side && (
                  <span className="rounded-full bg-teal-600/90 px-3 py-1 text-xs font-bold uppercase tracking-wide text-white backdrop-blur-sm">
                    Lado {currentStep.side}
                  </span>
                )}
              </div>

              {(currentStep.totalReps || currentStep.totalSets) && (
                <div className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-slate-800 shadow-xs backdrop-blur-sm">
                  {currentStep.totalSets && currentStep.setIndex && (
                    <span>
                      Serie {currentStep.setIndex}/{currentStep.totalSets}
                    </span>
                  )}
                  {currentStep.totalSets && currentStep.totalReps && (
                    <span className="text-slate-300">·</span>
                  )}
                  {currentStep.totalReps && currentStep.repIndex && (
                    <span>
                      Rep {currentStep.repIndex}/{currentStep.totalReps}
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="px-2 pb-1 pt-3 text-center sm:text-left">
              <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                {currentStep.exerciseName}
              </h1>
              {currentStep.tip && (
                <div className="mt-2 flex items-start gap-2 rounded-2xl bg-teal-50/80 px-3.5 py-2.5 text-left text-xs text-teal-900 sm:text-sm">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                  <span>
                    <strong className="font-semibold">Tip:</strong> {currentStep.tip}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Columna Cronómetro gigante + Instrucción */}
        <div className="flex flex-col items-center text-center lg:col-span-5">
          <span
            className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-widest ${
              PHASE_BADGE_STYLES[currentStep.kind]
            }`}
          >
            {currentStep.phaseTitle}
          </span>

          <div className="my-4">
            <CircularTimer
              remainingSeconds={remainingSeconds}
              totalSeconds={currentStep.durationSeconds}
              kind={currentStep.kind}
              isPaused={isPaused}
            />
          </div>

          <p className="max-w-md text-base font-medium leading-relaxed text-slate-700 sm:text-lg">
            {currentStep.instruction}
          </p>

          {currentStep.nextExerciseName && (
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/80 px-4 py-1.5 text-xs font-medium text-slate-500 ring-1 ring-slate-200/70">
              <span>Siguiente:</span>
              <span className="font-semibold text-slate-700">{currentStep.nextExerciseName}</span>
              <ChevronRight className="h-3.5 w-3.5 text-teal-600" />
            </div>
          )}
        </div>
      </main>

      {/* Controles grandes manos libres */}
      <footer className="mt-5">
        <div className="wiifit-card mx-auto flex max-w-2xl flex-wrap items-center justify-center gap-2.5 rounded-3xl p-3 sm:gap-3 sm:p-3.5">
          <button
            type="button"
            onClick={prevExercise}
            className="flex h-12 items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 active:scale-95 sm:text-sm"
            title="Ejercicio anterior (Flecha izquierda)"
          >
            <SkipBack className="h-4 w-4" />
            <span className="hidden sm:inline">Anterior</span>
          </button>

          <button
            type="button"
            onClick={() => engine.addSeconds(10)}
            className="flex h-12 items-center gap-1 rounded-2xl border border-teal-200 bg-teal-50/70 px-3.5 text-xs font-bold text-teal-800 transition hover:bg-teal-100 active:scale-95 sm:text-sm"
            title="Agregar 10 segundos (+)"
          >
            <Plus className="h-4 w-4" />
            10s
          </button>

          <button
            type="button"
            onClick={togglePause}
            className="flex h-14 min-w-[148px] items-center justify-center gap-2 rounded-2xl bg-teal-600 px-6 text-base font-bold text-white shadow-md shadow-teal-600/25 transition hover:bg-teal-700 active:scale-95"
            title="Pausar o reanudar (Espacio)"
          >
            {isPaused ? (
              <>
                <Play className="h-5 w-5 fill-current" />
                Reanudar
              </>
            ) : (
              <>
                <Pause className="h-5 w-5 fill-current" />
                Pausar
              </>
            )}
          </button>

          <button
            type="button"
            onClick={nextStep}
            className="flex h-12 items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 active:scale-95 sm:text-sm"
            title="Saltar paso actual (Flecha derecha)"
          >
            <span>{currentStep.kind === 'warmup' ? 'Saltar calentamiento' : 'Saltar paso'}</span>
            <ChevronRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={nextExercise}
            className="flex h-12 items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 active:scale-95"
            title="Saltar al siguiente ejercicio"
          >
            <SkipForward className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-2.5 hidden text-center text-[11px] text-slate-400 sm:block">
          Atajos: <kbd className="rounded bg-white px-1.5 py-0.5 font-mono text-slate-500">Espacio</kbd> pausar ·{' '}
          <kbd className="rounded bg-white px-1.5 py-0.5 font-mono text-slate-500">→</kbd> saltar paso ·{' '}
          <kbd className="rounded bg-white px-1.5 py-0.5 font-mono text-slate-500">←</kbd> anterior ·{' '}
          <kbd className="rounded bg-white px-1.5 py-0.5 font-mono text-slate-500">+</kbd> agregar 10s
        </p>
      </footer>
    </div>
  );
}
