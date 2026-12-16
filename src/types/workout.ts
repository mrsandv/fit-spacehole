export type ExerciseCategory = 'stretch' | 'strength';

export type ExercisePattern =
  /** Dos fases alternadas dentro de cada repetición (ej. Cuatro apoyos adelante/atrás, Lateral 5s+30s, Crunch 2s+baja) */
  | 'dual_phase'
  /** Postura mantenida en un solo bloque por repetición (ej. Plancha, Puente de cadera, Contracción abdominal) */
  | 'single_hold'
  /** Postura bilateral: se hace lado derecho e izquierdo por cada repetición (ej. Rotación sentado, Bird Dog, Plancha lateral, Rodilla al pecho) */
  | 'bilateral_hold'
  /** Secuencia especial de Rotaciones de Cabeza (derecha 5s, izquierda 5s, círculos horarios, círculos antihorarios) */
  | 'head_rotation';

export interface ExercisePhaseMeta {
  label: string;
  instruction: string;
  imageFrame: 'a' | 'b';
  audioCue?: string;
}

export interface ExerciseDefinition {
  id: string;
  number: number;
  name: string;
  shortName: string;
  category: ExerciseCategory;
  pattern: ExercisePattern;
  muscles: string;
  whereYouFeelIt: string;
  equipment: string;
  pdfPrescription: string;
  steps: string[];
  tip: string;
  /** Imagen principal (cuadro A) y opcional cuadro B para alternancia visual */
  images: {
    a: string;
    b?: string;
  };
  /** Claves de audio pregrabado en /audio/<key>.mp3 */
  audio: {
    intro: string;
    tip: string;
    phaseA?: string;
    phaseB?: string;
  };
  /** Metadatos de fases cuando aplica */
  phases?: {
    a: ExercisePhaseMeta;
    b?: ExercisePhaseMeta;
  };
}

export interface ExerciseTiming {
  sets: number;
  reps: number;
  /** Segundos de fase principal (o fase A en dual_phase) */
  holdSeconds: number;
  /** Segundos de fase B en dual_phase (opcional) */
  phaseBSeconds?: number;
  /** Segundos de descanso entre repeticiones */
  restBetweenReps: number;
  /** Segundos de descanso entre series (cuando sets > 1) */
  restBetweenSets: number;
  /** Segundos para cambiar de lado en ejercicios bilaterales */
  switchSideSeconds?: number;
}

export type PresetId = 'express' | 'standard' | 'full_pdf' | 'stretch_only' | 'strength_only';

export interface RoutinePreset {
  id: PresetId;
  name: string;
  badge?: string;
  description: string;
  defaultEnabledIds: string[];
  defaultRepeatStretchCooldown: boolean;
  timings: Record<string, ExerciseTiming>;
}

export type PrepDurationOption = 5 | 8 | 12;

export interface SessionConfig {
  presetId: PresetId;
  enabledExerciseIds: string[];
  includeWarmup: boolean;
  repeatStretchCooldown: boolean;
  prepSeconds: PrepDurationOption;
  voiceEnabled: boolean;
  chimesEnabled: boolean;
}

export type TimelineStepKind =
  | 'warmup'
  | 'prep'
  | 'work'
  | 'switch_side'
  | 'rest'
  | 'exercise_break';

export interface TimelineStep {
  id: string;
  kind: TimelineStepKind;
  block: 'warmup' | 'stretch' | 'strength' | 'cooldown';
  exerciseId: string;
  exerciseName: string;
  exerciseNumber?: number;
  /** Label grande de fase: "Prepárate", "Mantén", "Cambia de lado", "Descansa", etc. */
  phaseTitle: string;
  /** Instrucción visible en pantalla durante este paso */
  instruction: string;
  tip?: string;
  durationSeconds: number;
  /** Imagen activa para este paso */
  imageUrl: string;
  /** Metadatos de progreso dentro del ejercicio */
  setIndex?: number;
  totalSets?: number;
  repIndex?: number;
  totalReps?: number;
  side?: 'derecho' | 'izquierdo';
  /** Audios a disparar al iniciar este paso */
  audioOnStart?: string[];
  /** Audio de tip opcional a mitad del paso (en segundos restantes o porcentaje) */
  audioMidpoint?: string;
  /** Si reproduce cuenta regresiva de 3-2-1 al final del paso */
  countdownBeeps?: boolean;
  /** Tono especial al entrar en este paso */
  chimeOnStart?: 'prep' | 'start' | 'switch' | 'rest' | 'exercise_done';
  /** Nombre del siguiente ejercicio para mostrar vista previa */
  nextExerciseName?: string;
}
