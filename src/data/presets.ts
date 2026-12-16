import type { ExerciseTiming, PresetId, RoutinePreset } from '../types/workout';
import {
  ALL_EXERCISE_IDS,
  STRENGTH_EXERCISE_IDS,
  STRETCH_EXERCISE_IDS,
} from './exercises';

const EXPRESS_TIMINGS: Record<string, ExerciseTiming> = {
  ex01: { sets: 1, reps: 1, holdSeconds: 5, restBetweenReps: 0, restBetweenSets: 0 },
  ex02: { sets: 1, reps: 5, holdSeconds: 5, phaseBSeconds: 5, restBetweenReps: 0, restBetweenSets: 0 },
  ex03: { sets: 1, reps: 1, holdSeconds: 20, restBetweenReps: 0, restBetweenSets: 0, switchSideSeconds: 5 },
  ex04: { sets: 1, reps: 2, holdSeconds: 5, phaseBSeconds: 20, restBetweenReps: 6, restBetweenSets: 0 },
  ex05: { sets: 1, reps: 3, holdSeconds: 5, restBetweenReps: 2, restBetweenSets: 0, switchSideSeconds: 3 },
  ex06: { sets: 1, reps: 2, holdSeconds: 12, restBetweenReps: 4, restBetweenSets: 0, switchSideSeconds: 4 },
  ex07: { sets: 1, reps: 2, holdSeconds: 25, restBetweenReps: 10, restBetweenSets: 0 },
  ex08: { sets: 1, reps: 2, holdSeconds: 12, restBetweenReps: 5, restBetweenSets: 0, switchSideSeconds: 5 },
  ex09: { sets: 1, reps: 3, holdSeconds: 12, restBetweenReps: 5, restBetweenSets: 0 },
  ex10: { sets: 1, reps: 3, holdSeconds: 12, restBetweenReps: 5, restBetweenSets: 0 },
  ex11: { sets: 1, reps: 10, holdSeconds: 2, phaseBSeconds: 2, restBetweenReps: 0, restBetweenSets: 0 },
};

const STANDARD_TIMINGS: Record<string, ExerciseTiming> = {
  ex01: { sets: 2, reps: 1, holdSeconds: 5, restBetweenReps: 0, restBetweenSets: 4 },
  ex02: { sets: 1, reps: 8, holdSeconds: 5, phaseBSeconds: 5, restBetweenReps: 0, restBetweenSets: 0 },
  ex03: { sets: 1, reps: 2, holdSeconds: 30, restBetweenReps: 4, restBetweenSets: 0, switchSideSeconds: 5 },
  ex04: { sets: 1, reps: 4, holdSeconds: 5, phaseBSeconds: 25, restBetweenReps: 8, restBetweenSets: 0 },
  ex05: { sets: 1, reps: 5, holdSeconds: 5, restBetweenReps: 2, restBetweenSets: 0, switchSideSeconds: 3 },
  ex06: { sets: 1, reps: 4, holdSeconds: 15, restBetweenReps: 4, restBetweenSets: 0, switchSideSeconds: 4 },
  ex07: { sets: 1, reps: 3, holdSeconds: 30, restBetweenReps: 12, restBetweenSets: 0 },
  ex08: { sets: 1, reps: 3, holdSeconds: 15, restBetweenReps: 6, restBetweenSets: 0, switchSideSeconds: 6 },
  ex09: { sets: 1, reps: 5, holdSeconds: 15, restBetweenReps: 6, restBetweenSets: 0 },
  ex10: { sets: 1, reps: 5, holdSeconds: 15, restBetweenReps: 5, restBetweenSets: 0 },
  ex11: { sets: 2, reps: 10, holdSeconds: 2, phaseBSeconds: 2, restBetweenReps: 0, restBetweenSets: 15 },
};

const FULL_PDF_TIMINGS: Record<string, ExerciseTiming> = {
  ex01: { sets: 3, reps: 1, holdSeconds: 5, restBetweenReps: 0, restBetweenSets: 4 },
  ex02: { sets: 1, reps: 10, holdSeconds: 5, phaseBSeconds: 5, restBetweenReps: 0, restBetweenSets: 0 },
  ex03: { sets: 1, reps: 10, holdSeconds: 30, restBetweenReps: 4, restBetweenSets: 0, switchSideSeconds: 5 },
  ex04: { sets: 1, reps: 20, holdSeconds: 5, phaseBSeconds: 30, restBetweenReps: 30, restBetweenSets: 0 },
  ex05: { sets: 1, reps: 5, holdSeconds: 5, restBetweenReps: 3, restBetweenSets: 0, switchSideSeconds: 3 },
  ex06: { sets: 1, reps: 5, holdSeconds: 15, restBetweenReps: 5, restBetweenSets: 0, switchSideSeconds: 4 },
  ex07: { sets: 1, reps: 5, holdSeconds: 30, restBetweenReps: 15, restBetweenSets: 0 },
  ex08: { sets: 1, reps: 5, holdSeconds: 15, restBetweenReps: 6, restBetweenSets: 0, switchSideSeconds: 6 },
  ex09: { sets: 1, reps: 5, holdSeconds: 15, restBetweenReps: 6, restBetweenSets: 0 },
  ex10: { sets: 1, reps: 5, holdSeconds: 15, restBetweenReps: 5, restBetweenSets: 0 },
  ex11: { sets: 2, reps: 10, holdSeconds: 2, phaseBSeconds: 2, restBetweenReps: 0, restBetweenSets: 20 },
};

export const ROUTINE_PRESETS: RoutinePreset[] = [
  {
    id: 'standard',
    name: 'Estándar',
    badge: 'Recomendado',
    description: 'Sesión balanceada con los 11 ejercicios y tiempos prácticos para hacer 2–3 veces por semana.',
    defaultEnabledIds: ALL_EXERCISE_IDS,
    defaultRepeatStretchCooldown: false,
    timings: STANDARD_TIMINGS,
  },
  {
    id: 'express',
    name: 'Express',
    badge: 'Diaria',
    description: 'Versión ágil para mantener movilidad y activar el core cuando tienes poco tiempo.',
    defaultEnabledIds: ALL_EXERCISE_IDS,
    defaultRepeatStretchCooldown: false,
    timings: EXPRESS_TIMINGS,
  },
  {
    id: 'stretch_only',
    name: 'Solo Estiramientos',
    description: 'Los 5 ejercicios de flexibilidad y descompresión lumbar. Ideal tras horas sentado.',
    defaultEnabledIds: STRETCH_EXERCISE_IDS,
    defaultRepeatStretchCooldown: false,
    timings: STANDARD_TIMINGS,
  },
  {
    id: 'strength_only',
    name: 'Solo Fortalecimiento',
    description: 'Los 6 ejercicios de core, glúteos y erectores espinales para proteger tu columna.',
    defaultEnabledIds: STRENGTH_EXERCISE_IDS,
    defaultRepeatStretchCooldown: false,
    timings: STANDARD_TIMINGS,
  },
  {
    id: 'full_pdf',
    name: 'Programa Completo',
    badge: 'PDF literal',
    description: 'Repeticiones y tiempos completos del programa original, incluyendo estiramiento final.',
    defaultEnabledIds: ALL_EXERCISE_IDS,
    defaultRepeatStretchCooldown: true,
    timings: FULL_PDF_TIMINGS,
  },
];

export const PRESET_MAP: Record<PresetId, RoutinePreset> = Object.fromEntries(
  ROUTINE_PRESETS.map((p) => [p.id, p])
) as Record<PresetId, RoutinePreset>;
