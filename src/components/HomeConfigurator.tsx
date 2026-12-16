import { useMemo } from 'react';
import {
  AlertCircle,
  Bell,
  Clock,
  Flame,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BRAND } from '../config/brand';
import { EXERCISES, STRENGTH_EXERCISE_IDS, STRETCH_EXERCISE_IDS } from '../data/exercises';
import { PRESET_MAP, ROUTINE_PRESETS } from '../data/presets';
import { estimateTotalSeconds, formatDurationCompact } from '../engine/timelineBuilder';
import { audioManager } from '../audio/audioManager';
import type { PrepDurationOption, PresetId, SessionConfig } from '../types/workout';
import { ExerciseRow } from './ExerciseRow';

interface HomeConfiguratorProps {
  config: SessionConfig;
  onChangeConfig: (updater: (prev: SessionConfig) => SessionConfig) => void;
  onStartSession: () => void;
}

const PREP_OPTIONS: PrepDurationOption[] = [5, 8, 12];

export function HomeConfigurator({
  config,
  onChangeConfig,
  onStartSession,
}: HomeConfiguratorProps) {
  const stretchExercises = useMemo(
    () => EXERCISES.filter((ex) => ex.category === 'stretch'),
    []
  );
  const strengthExercises = useMemo(
    () => EXERCISES.filter((ex) => ex.category === 'strength'),
    []
  );

  const enabledSet = useMemo(() => new Set(config.enabledExerciseIds), [config.enabledExerciseIds]);
  const totalSeconds = useMemo(() => estimateTotalSeconds(config), [config]);
  const enabledCount = config.enabledExerciseIds.length;

  const selectPreset = (presetId: PresetId) => {
    const preset = PRESET_MAP[presetId];
    onChangeConfig((prev) => ({
      ...prev,
      presetId,
      enabledExerciseIds: [...preset.defaultEnabledIds],
      repeatStretchCooldown: preset.defaultRepeatStretchCooldown,
    }));
  };

  const toggleExercise = (id: string) => {
    onChangeConfig((prev) => {
      const exists = prev.enabledExerciseIds.includes(id);
      const next = exists
        ? prev.enabledExerciseIds.filter((item) => item !== id)
        : [...prev.enabledExerciseIds, id];
      return { ...prev, enabledExerciseIds: next };
    });
  };

  const toggleGroup = (ids: string[], turnOn: boolean) => {
    onChangeConfig((prev) => {
      const set = new Set(prev.enabledExerciseIds);
      for (const id of ids) {
        if (turnOn) set.add(id);
        else set.delete(id);
      }
      return { ...prev, enabledExerciseIds: Array.from(set) };
    });
  };

  const handleTestVoice = () => {
    audioManager.unlock();
    audioManager.voiceEnabled = true;
    audioManager.chimesEnabled = true;
    audioManager.playChime('start');
    void audioManager.playVoiceSequence(['common_prep']);
  };

  const handleStart = () => {
    if (enabledCount === 0) return;
    audioManager.unlock();
    onStartSession();
  };

  const stretchEnabledCount = STRETCH_EXERCISE_IDS.filter((id) => enabledSet.has(id)).length;
  const strengthEnabledCount = STRENGTH_EXERCISE_IDS.filter((id) => enabledSet.has(id)).length;

  return (
    <div className="mx-auto min-h-dvh max-w-4xl px-4 pb-32 pt-6 sm:px-6 sm:pt-8">
      {/* Header Wii Fit */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <img
            src="/favicon.svg"
            alt=""
            className="h-11 w-11 rounded-2xl shadow-sm ring-1 ring-teal-200/70"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                {BRAND.name}
              </h1>
              <span className="rounded-full bg-teal-100/80 px-2.5 py-0.5 text-[11px] font-semibold text-teal-800">
                {BRAND.domain}
              </span>
            </div>
            <p className="text-xs font-medium text-slate-500 sm:text-sm">
              {BRAND.tagline} · Guía manos libres por voz
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleTestVoice}
          className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-white/90 px-3.5 py-2 text-xs font-semibold text-teal-800 shadow-xs transition hover:bg-teal-50"
        >
          <Volume2 className="h-4 w-4 text-teal-600" />
          Probar voz
        </button>
      </header>

      {/* Hero compacto */}
      <section className="wiifit-card mt-5 overflow-hidden rounded-3xl p-4 sm:p-6">
        <div className="grid items-center gap-5 sm:grid-cols-12">
          <div className="sm:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
              <Sparkles className="h-3.5 w-3.5" />
              Sin tocar el celular en el tapete
            </span>
            <h2 className="mt-2.5 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Fortalece y estira tu espalda a tu ritmo
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Deja el celular o laptop en el piso. La voz te indica cuándo acomodarte, cuándo
              sostener, los tips de postura y cada cambio de lado.
            </p>
          </div>
          <div className="sm:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-teal-100 bg-white">
              <img
                src="/images/exercises/ex06_bird_dog.webp"
                alt="Instructora demostrando postura Bird Dog"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Selector de Presets */}
      <section className="mt-7">
        <div className="flex items-baseline justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            1. Elige un preset de rutina
          </h2>
          <span className="text-xs text-slate-400">Puedes personalizar abajo</span>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {ROUTINE_PRESETS.map((preset) => {
            const isSelected = config.presetId === preset.id;
            const presetEstimate = estimateTotalSeconds({
              ...config,
              presetId: preset.id,
              enabledExerciseIds: preset.defaultEnabledIds,
              repeatStretchCooldown: preset.defaultRepeatStretchCooldown,
            });

            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => selectPreset(preset.id)}
                className={`group flex flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                  isSelected
                    ? 'border-teal-500 bg-teal-50/70 shadow-sm ring-2 ring-teal-500/20'
                    : 'border-slate-200/80 bg-white/90 hover:border-teal-300 hover:bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900">{preset.name}</span>
                    {preset.badge && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          isSelected
                            ? 'bg-teal-600 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {preset.badge}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {preset.description}
                  </p>
                </div>

                <div className="mt-3 flex items-center gap-3 text-xs font-semibold text-teal-700">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {formatDurationCompact(presetEstimate)}
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="text-slate-500">
                    {preset.defaultEnabledIds.length} ejercicios
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Ajustes rápidos de sesión */}
      <section className="wiifit-card mt-6 rounded-3xl p-4 sm:p-5">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
          2. Ajustes de la sesión
        </h2>

        <div className="mt-3.5 grid gap-4 sm:grid-cols-2">
          {/* Opciones de flujo */}
          <div className="space-y-3">
            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl bg-slate-50/80 px-3.5 py-2.5">
              <div className="flex items-center gap-2.5">
                <Flame className="h-4 w-4 text-sky-600" />
                <div>
                  <p className="text-sm font-semibold text-slate-800">Calentamiento previo</p>
                  <p className="text-xs text-slate-500">5 min suave (saltable en cualquier momento)</p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={config.includeWarmup}
                onChange={(e) =>
                  onChangeConfig((prev) => ({ ...prev, includeWarmup: e.target.checked }))
                }
                className="h-5 w-5 accent-teal-600"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl bg-slate-50/80 px-3.5 py-2.5">
              <div className="flex items-center gap-2.5">
                <RotateCcw className="h-4 w-4 text-teal-600" />
                <div>
                  <p className="text-sm font-semibold text-slate-800">Repetir estiramiento al final</p>
                  <p className="text-xs text-slate-500">Enfriamiento suave recomendado tras fuerza</p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={config.repeatStretchCooldown}
                onChange={(e) =>
                  onChangeConfig((prev) => ({
                    ...prev,
                    repeatStretchCooldown: e.target.checked,
                  }))
                }
                className="h-5 w-5 accent-teal-600"
              />
            </label>
          </div>

          {/* Tiempo de acomodo + audio */}
          <div className="space-y-3">
            <div className="rounded-xl bg-slate-50/80 px-3.5 py-2.5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-800">Tiempo de acomodo</span>
                <span className="text-xs text-slate-500">Antes de cada ejercicio</span>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-1.5">
                {PREP_OPTIONS.map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => onChangeConfig((prev) => ({ ...prev, prepSeconds: sec }))}
                    className={`rounded-lg py-1.5 text-xs font-semibold transition ${
                      config.prepSeconds === sec
                        ? 'bg-teal-600 text-white shadow-xs'
                        : 'bg-white text-slate-600 hover:bg-teal-50'
                    }`}
                  >
                    {sec} seg
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  onChangeConfig((prev) => ({ ...prev, voiceEnabled: !prev.voiceEnabled }))
                }
                className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                  config.voiceEnabled
                    ? 'bg-teal-100/80 text-teal-900'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {config.voiceEnabled ? (
                  <Volume2 className="h-4 w-4 text-teal-700" />
                ) : (
                  <VolumeX className="h-4 w-4" />
                )}
                Voz {config.voiceEnabled ? 'activada' : 'apagada'}
              </button>

              <button
                type="button"
                onClick={() =>
                  onChangeConfig((prev) => ({ ...prev, chimesEnabled: !prev.chimesEnabled }))
                }
                className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                  config.chimesEnabled
                    ? 'bg-teal-100/80 text-teal-900'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                <Bell className="h-4 w-4 text-teal-700" />
                Tonos {config.chimesEnabled ? 'activados' : 'apagados'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Lista de ejercicios con switches individuales */}
      <section className="mt-7 space-y-6">
        {/* Bloque Estiramiento */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Bloque 1 · Estiramiento ({stretchEnabledCount}/{stretchExercises.length})
              </h2>
              <p className="text-xs text-slate-500">
                Prepara la columna y libera tensión antes de fortalecer
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                toggleGroup(STRETCH_EXERCISE_IDS, stretchEnabledCount < stretchExercises.length)
              }
              className="text-xs font-semibold text-teal-700 hover:underline"
            >
              {stretchEnabledCount < stretchExercises.length ? 'Activar todos' : 'Apagar todos'}
            </button>
          </div>
          <div className="space-y-2.5">
            {stretchExercises.map((ex) => (
              <ExerciseRow
                key={ex.id}
                exercise={ex}
                presetId={config.presetId}
                enabled={enabledSet.has(ex.id)}
                onToggle={toggleExercise}
              />
            ))}
          </div>
        </div>

        {/* Bloque Fortalecimiento */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Bloque 2 · Fortalecimiento ({strengthEnabledCount}/{strengthExercises.length})
              </h2>
              <p className="text-xs text-slate-500">
                Estabilidad lumbar, core profundo y glúteos
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                toggleGroup(STRENGTH_EXERCISE_IDS, strengthEnabledCount < strengthExercises.length)
              }
              className="text-xs font-semibold text-teal-700 hover:underline"
            >
              {strengthEnabledCount < strengthExercises.length ? 'Activar todos' : 'Apagar todos'}
            </button>
          </div>
          <div className="space-y-2.5">
            {strengthExercises.map((ex) => (
              <ExerciseRow
                key={ex.id}
                exercise={ex}
                presetId={config.presetId}
                enabled={enabledSet.has(ex.id)}
                onToggle={toggleExercise}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Aviso médico */}
      <footer className="mt-7 flex items-start gap-2.5 rounded-2xl border border-amber-200/80 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-900">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <p>{BRAND.disclaimer}</p>
      </footer>

      {/* Barra fija inferior para iniciar con un toque */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-teal-100/80 bg-white/90 px-4 py-3 backdrop-blur-lg">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Tu sesión
            </p>
            <p className="text-sm font-bold text-slate-900 sm:text-base">
              {enabledCount} {enabledCount === 1 ? 'ejercicio' : 'ejercicios'} ·{' '}
              <span className="text-teal-700">{formatDurationCompact(totalSeconds)}</span>
            </p>
          </div>

          <button
            type="button"
            disabled={enabledCount === 0}
            onClick={handleStart}
            className="inline-flex items-center gap-2 rounded-2xl bg-teal-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-teal-600/25 transition hover:bg-teal-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none sm:px-8 sm:text-base"
          >
            <Play className="h-5 w-5 fill-current" />
            Comenzar rutina
          </button>
        </div>
      </div>
    </div>
  );
}
