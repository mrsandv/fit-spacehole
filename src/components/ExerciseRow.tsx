import { useState } from 'react';
import { ChevronDown, Lightbulb, Volume2 } from 'lucide-react';
import type { ExerciseDefinition, PresetId } from '../types/workout';
import { getExerciseTimingSummary } from '../engine/timelineBuilder';
import { audioManager } from '../audio/audioManager';

interface ExerciseRowProps {
  exercise: ExerciseDefinition;
  presetId: PresetId;
  enabled: boolean;
  onToggle: (id: string) => void;
}

export function ExerciseRow({ exercise, presetId, enabled, onToggle }: ExerciseRowProps) {
  const [expanded, setExpanded] = useState(false);
  const timingSummary = getExerciseTimingSummary(presetId, exercise.id);

  const handlePreviewVoice = (e: React.MouseEvent) => {
    e.stopPropagation();
    audioManager.unlock();
    audioManager.voiceEnabled = true;
    void audioManager.playVoiceSequence([exercise.audio.intro]);
  };

  return (
    <div
      className={`rounded-2xl border transition-all duration-200 ${
        enabled
          ? 'bg-white/95 border-teal-200/70 shadow-sm'
          : 'bg-slate-50/70 border-slate-200/70 opacity-65'
      }`}
    >
      <div className="flex items-center gap-3 p-3 sm:p-3.5">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-white focus:outline-none focus:ring-2 focus:ring-teal-400"
          aria-label={`Ver detalles de ${exercise.name}`}
        >
          <img
            src={exercise.images.a}
            alt={exercise.name}
            loading="lazy"
            className="h-full w-full object-cover"
          />
          <span className="absolute left-1 top-1 flex h-5 min-w-5 items-center justify-center rounded-md bg-slate-900/70 px-1 text-[10px] font-semibold text-white">
            {exercise.number}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="min-w-0 flex-1 text-left focus:outline-none"
        >
          <div className="flex items-center gap-1.5">
            <h3 className="truncate text-sm font-semibold text-slate-800 sm:text-base">
              {exercise.name}
            </h3>
          </div>
          <p className="mt-0.5 text-xs font-medium text-teal-700">{timingSummary}</p>
          <p className="mt-0.5 truncate text-xs text-slate-500">{exercise.muscles}</p>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label={expanded ? 'Ocultar instrucciones' : 'Mostrar instrucciones'}
          >
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-200 ${
                expanded ? 'rotate-180' : ''
              }`}
            />
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            aria-label={`${enabled ? 'Desactivar' : 'Activar'} ${exercise.name}`}
            onClick={() => onToggle(exercise.id)}
            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-offset-2 ${
              enabled ? 'bg-teal-500' : 'bg-slate-300'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform duration-200 ${
                enabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-slate-100 px-4 pb-4 pt-3 text-sm text-slate-600">
          <div className="grid gap-3 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <div className="overflow-hidden rounded-xl border border-slate-100 bg-white">
                <img
                  src={exercise.images.a}
                  alt={exercise.name}
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                <span>PDF: {exercise.pdfPrescription}</span>
                <button
                  type="button"
                  onClick={handlePreviewVoice}
                  className="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-2.5 py-1 font-medium text-teal-700 transition hover:bg-teal-100"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  Escuchar voz
                </button>
              </div>
            </div>

            <div className="space-y-2.5 sm:col-span-7">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Dónde lo sientes
                </p>
                <p className="text-sm text-slate-700">{exercise.whereYouFeelIt}</p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Paso a paso
                </p>
                <ul className="mt-1 space-y-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {exercise.steps.map((step, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="font-semibold text-teal-600">{i + 1}.</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex items-start gap-2 rounded-xl bg-teal-50/80 px-3 py-2 text-xs text-teal-900">
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                <span>
                  <strong className="font-semibold">Tip:</strong> {exercise.tip}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
