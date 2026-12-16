import { EXERCISE_MAP, EXERCISES } from '../data/exercises';
import { PRESET_MAP } from '../data/presets';
import type {
  ExerciseDefinition,
  ExerciseTiming,
  SessionConfig,
  TimelineStep,
} from '../types/workout';

function getExerciseImage(ex: ExerciseDefinition, frame: 'a' | 'b' = 'a'): string {
  if (frame === 'b' && ex.images.b) return ex.images.b;
  return ex.images.a;
}

function appendExerciseSteps(
  steps: TimelineStep[],
  ex: ExerciseDefinition,
  timing: ExerciseTiming,
  block: 'stretch' | 'strength' | 'cooldown',
  prepSeconds: number,
  nextExerciseName: string | undefined,
  isFirstCooldownExercise: boolean
): void {
  const prefix = `${block}_${ex.id}`;
  const prepAudio: string[] = [];
  if (isFirstCooldownExercise) {
    prepAudio.push('common_cooldown_intro');
  }
  prepAudio.push(ex.audio.intro);

  // Paso de preparación (acomodo de postura mientras suena la voz)
  steps.push({
    id: `${prefix}_prep`,
    kind: 'prep',
    block,
    exerciseId: ex.id,
    exerciseName: ex.name,
    exerciseNumber: ex.number,
    phaseTitle: 'Prepárate',
    instruction: ex.steps[0] ?? 'Adopta la posición inicial con calma.',
    tip: ex.tip,
    durationSeconds: prepSeconds,
    imageUrl: getExerciseImage(ex, 'a'),
    audioOnStart: prepAudio,
    countdownBeeps: true,
    chimeOnStart: 'prep',
    nextExerciseName,
  });

  // Patrón 1: Rotaciones de cabeza (secuencia especial)
  if (ex.pattern === 'head_rotation') {
    for (let s = 1; s <= timing.sets; s++) {
      steps.push({
        id: `${prefix}_s${s}_right`,
        kind: 'work',
        block,
        exerciseId: ex.id,
        exerciseName: ex.name,
        exerciseNumber: ex.number,
        phaseTitle: 'Cabeza a la derecha',
        instruction: 'Gira la cabeza a la derecha hasta que tu oreja quede sobre el hombro.',
        tip: ex.tip,
        durationSeconds: timing.holdSeconds,
        imageUrl: getExerciseImage(ex, 'b'),
        setIndex: s,
        totalSets: timing.sets,
        side: 'derecho',
        audioOnStart: ['ex01_phase_right'],
        countdownBeeps: true,
        chimeOnStart: 'start',
        nextExerciseName,
      });

      steps.push({
        id: `${prefix}_s${s}_left`,
        kind: 'work',
        block,
        exerciseId: ex.id,
        exerciseName: ex.name,
        exerciseNumber: ex.number,
        phaseTitle: 'Cabeza a la izquierda',
        instruction: 'Regresa al centro y gira suavemente hacia la izquierda.',
        tip: ex.tip,
        durationSeconds: timing.holdSeconds,
        imageUrl: getExerciseImage(ex, 'b'),
        setIndex: s,
        totalSets: timing.sets,
        side: 'izquierdo',
        audioOnStart: ['ex01_phase_left'],
        countdownBeeps: true,
        chimeOnStart: 'switch',
        nextExerciseName,
      });

      steps.push({
        id: `${prefix}_s${s}_cw`,
        kind: 'work',
        block,
        exerciseId: ex.id,
        exerciseName: ex.name,
        exerciseNumber: ex.number,
        phaseTitle: 'Círculos horarios (×3)',
        instruction: 'Haz 3 círculos lentos y controlados con la cabeza en sentido horario.',
        tip: ex.tip,
        durationSeconds: 9,
        imageUrl: getExerciseImage(ex, 'a'),
        setIndex: s,
        totalSets: timing.sets,
        audioOnStart: ['ex01_phase_cw'],
        audioMidpoint: s === 1 ? ex.audio.tip : undefined,
        countdownBeeps: true,
        chimeOnStart: 'start',
        nextExerciseName,
      });

      steps.push({
        id: `${prefix}_s${s}_ccw`,
        kind: 'work',
        block,
        exerciseId: ex.id,
        exerciseName: ex.name,
        exerciseNumber: ex.number,
        phaseTitle: 'Círculos antihorarios (×3)',
        instruction: 'Repite 3 círculos lentos en sentido contrario manteniendo hombros relajados.',
        tip: ex.tip,
        durationSeconds: 9,
        imageUrl: getExerciseImage(ex, 'a'),
        setIndex: s,
        totalSets: timing.sets,
        audioOnStart: ['ex01_phase_ccw'],
        countdownBeeps: true,
        chimeOnStart: 'switch',
        nextExerciseName,
      });

      if (s < timing.sets && timing.restBetweenSets > 0) {
        steps.push({
          id: `${prefix}_s${s}_rest`,
          kind: 'rest',
          block,
          exerciseId: ex.id,
          exerciseName: ex.name,
          exerciseNumber: ex.number,
          phaseTitle: 'Relaja el cuello',
          instruction: 'Respira profundo y prepárate para la siguiente serie.',
          tip: ex.tip,
          durationSeconds: timing.restBetweenSets,
          imageUrl: getExerciseImage(ex, 'a'),
          setIndex: s,
          totalSets: timing.sets,
          audioOnStart: ['common_next_set'],
          countdownBeeps: true,
          chimeOnStart: 'rest',
          nextExerciseName,
        });
      }
    }
    return;
  }

  // Patrón 2: Doble fase (Cuatro apoyos, Lateral sentado, Abdominal crunch)
  if (ex.pattern === 'dual_phase' && ex.phases?.a && ex.phases?.b) {
    const isLateral = ex.id === 'ex04';
    const isCrunch = ex.id === 'ex11';

    for (let s = 1; s <= timing.sets; s++) {
      for (let r = 1; r <= timing.reps; r++) {
        const side: 'derecho' | 'izquierdo' | undefined = isLateral
          ? r % 2 === 1
            ? 'derecho'
            : 'izquierdo'
          : undefined;

        const phaseAAudio: string[] = [];
        if (isLateral) {
          phaseAAudio.push(side === 'derecho' ? 'common_side_right' : 'common_side_left');
          if (r <= 2 && ex.phases.a.audioCue) phaseAAudio.push(ex.phases.a.audioCue);
        } else if (isCrunch) {
          if (r <= 2 || r === timing.reps) {
            if (r === timing.reps) phaseAAudio.push('common_last_rep');
            else if (ex.phases.a.audioCue) phaseAAudio.push(ex.phases.a.audioCue);
          }
        } else {
          if (r === 1 && ex.phases.a.audioCue) phaseAAudio.push(ex.phases.a.audioCue);
          else if (r === timing.reps) phaseAAudio.push('common_last_rep');
        }

        steps.push({
          id: `${prefix}_s${s}_r${r}_a`,
          kind: 'work',
          block,
          exerciseId: ex.id,
          exerciseName: ex.name,
          exerciseNumber: ex.number,
          phaseTitle: ex.phases.a.label,
          instruction: ex.phases.a.instruction,
          tip: ex.tip,
          durationSeconds: timing.holdSeconds,
          imageUrl: getExerciseImage(ex, ex.phases.a.imageFrame),
          setIndex: timing.sets > 1 ? s : undefined,
          totalSets: timing.sets > 1 ? timing.sets : undefined,
          repIndex: r,
          totalReps: timing.reps,
          side,
          audioOnStart: phaseAAudio.length > 0 ? phaseAAudio : undefined,
          countdownBeeps: timing.holdSeconds >= 5,
          chimeOnStart: 'start',
          nextExerciseName,
        });

        const phaseBSeconds = timing.phaseBSeconds ?? timing.holdSeconds;
        const phaseBAudio: string[] = [];
        if (isLateral) {
          if (r <= 2 && ex.phases.b.audioCue) phaseBAudio.push(ex.phases.b.audioCue);
        } else if (isCrunch) {
          if (r === 1 && ex.phases.b.audioCue) phaseBAudio.push(ex.phases.b.audioCue);
        } else if (r === 1 && ex.phases.b.audioCue) {
          phaseBAudio.push(ex.phases.b.audioCue);
        }

        steps.push({
          id: `${prefix}_s${s}_r${r}_b`,
          kind: 'work',
          block,
          exerciseId: ex.id,
          exerciseName: ex.name,
          exerciseNumber: ex.number,
          phaseTitle: ex.phases.b.label,
          instruction: ex.phases.b.instruction,
          tip: ex.tip,
          durationSeconds: phaseBSeconds,
          imageUrl: getExerciseImage(ex, ex.phases.b.imageFrame),
          setIndex: timing.sets > 1 ? s : undefined,
          totalSets: timing.sets > 1 ? timing.sets : undefined,
          repIndex: r,
          totalReps: timing.reps,
          side,
          audioOnStart: phaseBAudio.length > 0 ? phaseBAudio : undefined,
          audioMidpoint:
            (r === 1 && phaseBSeconds >= 10) || (r === 2 && !isCrunch && phaseBSeconds >= 5)
              ? ex.audio.tip
              : undefined,
          countdownBeeps: phaseBSeconds >= 5,
          chimeOnStart: isCrunch ? 'rest' : 'switch',
          nextExerciseName,
        });

        if (r < timing.reps && timing.restBetweenReps > 0) {
          steps.push({
            id: `${prefix}_s${s}_r${r}_rest`,
            kind: isLateral ? 'switch_side' : 'rest',
            block,
            exerciseId: ex.id,
            exerciseName: ex.name,
            exerciseNumber: ex.number,
            phaseTitle: isLateral ? 'Descansa y cambia de lado' : 'Descansa',
            instruction: isLateral
              ? 'Suelta la postura suavemente y acomoda la otra pierna.'
              : 'Respira y relaja unos segundos.',
            tip: ex.tip,
            durationSeconds: timing.restBetweenReps,
            imageUrl: getExerciseImage(ex, 'a'),
            setIndex: timing.sets > 1 ? s : undefined,
            totalSets: timing.sets > 1 ? timing.sets : undefined,
            repIndex: r,
            totalReps: timing.reps,
            audioOnStart: [isLateral ? 'common_switch_side' : 'common_rest'],
            countdownBeeps: timing.restBetweenReps >= 4,
            chimeOnStart: isLateral ? 'switch' : 'rest',
            nextExerciseName,
          });
        }
      }

      if (s < timing.sets && timing.restBetweenSets > 0) {
        steps.push({
          id: `${prefix}_s${s}_setrest`,
          kind: 'rest',
          block,
          exerciseId: ex.id,
          exerciseName: ex.name,
          exerciseNumber: ex.number,
          phaseTitle: 'Descanso entre series',
          instruction: 'Relaja el abdomen y respira hondo antes de la siguiente serie.',
          tip: ex.tip,
          durationSeconds: timing.restBetweenSets,
          imageUrl: getExerciseImage(ex, 'a'),
          setIndex: s,
          totalSets: timing.sets,
          audioOnStart: ['common_next_set'],
          audioMidpoint: s === 1 ? ex.audio.tip : undefined,
          countdownBeeps: true,
          chimeOnStart: 'rest',
          nextExerciseName,
        });
      }
    }
    return;
  }

  // Patrón 3: Postura bilateral (Rotación sentado, Rodilla al pecho, Bird Dog, Plancha lateral)
  if (ex.pattern === 'bilateral_hold') {
    const switchSecs = timing.switchSideSeconds ?? 4;
    for (let r = 1; r <= timing.reps; r++) {
      const rightAudio: string[] = [];
      if (r === timing.reps && timing.reps > 1) {
        rightAudio.push('common_last_rep');
      }
      rightAudio.push('common_side_right');

      steps.push({
        id: `${prefix}_r${r}_right`,
        kind: 'work',
        block,
        exerciseId: ex.id,
        exerciseName: ex.name,
        exerciseNumber: ex.number,
        phaseTitle: 'Mantén · Lado derecho',
        instruction: ex.steps[ex.steps.length - 1] ?? 'Mantén la postura respirando con calma.',
        tip: ex.tip,
        durationSeconds: timing.holdSeconds,
        imageUrl: getExerciseImage(ex, 'a'),
        repIndex: r,
        totalReps: timing.reps,
        side: 'derecho',
        audioOnStart: rightAudio,
        audioMidpoint: r === 1 && timing.holdSeconds >= 10 ? ex.audio.tip : undefined,
        countdownBeeps: true,
        chimeOnStart: 'start',
        nextExerciseName,
      });

      steps.push({
        id: `${prefix}_r${r}_switch`,
        kind: 'switch_side',
        block,
        exerciseId: ex.id,
        exerciseName: ex.name,
        exerciseNumber: ex.number,
        phaseTitle: 'Cambia de lado',
        instruction: 'Regresa con control y prepárate para el lado izquierdo.',
        tip: ex.tip,
        durationSeconds: switchSecs,
        imageUrl: getExerciseImage(ex, 'a'),
        repIndex: r,
        totalReps: timing.reps,
        audioOnStart: ['common_switch_side'],
        countdownBeeps: switchSecs >= 4,
        chimeOnStart: 'switch',
        nextExerciseName,
      });

      steps.push({
        id: `${prefix}_r${r}_left`,
        kind: 'work',
        block,
        exerciseId: ex.id,
        exerciseName: ex.name,
        exerciseNumber: ex.number,
        phaseTitle: 'Mantén · Lado izquierdo',
        instruction: ex.steps[ex.steps.length - 1] ?? 'Mantén la postura respirando con calma.',
        tip: ex.tip,
        durationSeconds: timing.holdSeconds,
        imageUrl: getExerciseImage(ex, 'a'),
        repIndex: r,
        totalReps: timing.reps,
        side: 'izquierdo',
        audioOnStart: ['common_side_left'],
        audioMidpoint:
          r === 1 && timing.holdSeconds < 10
            ? ex.audio.tip
            : r === 2 && timing.holdSeconds >= 15
              ? 'common_halfway'
              : undefined,
        countdownBeeps: true,
        chimeOnStart: 'start',
        nextExerciseName,
      });

      if (r < timing.reps && timing.restBetweenReps > 0) {
        steps.push({
          id: `${prefix}_r${r}_rest`,
          kind: 'rest',
          block,
          exerciseId: ex.id,
          exerciseName: ex.name,
          exerciseNumber: ex.number,
          phaseTitle: 'Descansa',
          instruction: 'Baja despacio y relaja un momento antes de la siguiente repetición.',
          tip: ex.tip,
          durationSeconds: timing.restBetweenReps,
          imageUrl: getExerciseImage(ex, 'a'),
          repIndex: r,
          totalReps: timing.reps,
          audioOnStart: ['common_rest'],
          countdownBeeps: timing.restBetweenReps >= 4,
          chimeOnStart: 'rest',
          nextExerciseName,
        });
      }
    }
    return;
  }

  // Patrón 4: Postura única sostenida (Plancha, Puente de cadera, Contracción abdominal)
  for (let r = 1; r <= timing.reps; r++) {
    const startAudio: string[] = [];
    if (r === timing.reps && timing.reps > 1) {
      startAudio.push('common_last_rep');
    } else {
      startAudio.push('common_start_hold');
    }

    steps.push({
      id: `${prefix}_r${r}_hold`,
      kind: 'work',
      block,
      exerciseId: ex.id,
      exerciseName: ex.name,
      exerciseNumber: ex.number,
      phaseTitle: 'Mantén la postura',
      instruction: ex.steps[ex.steps.length - 1] ?? 'Sostén la postura con control.',
      tip: ex.tip,
      durationSeconds: timing.holdSeconds,
      imageUrl: getExerciseImage(ex, 'a'),
      repIndex: r,
      totalReps: timing.reps,
      audioOnStart: startAudio,
      audioMidpoint:
        r === 1
          ? ex.audio.tip
          : timing.holdSeconds >= 24
            ? 'common_halfway'
            : undefined,
      countdownBeeps: true,
      chimeOnStart: 'start',
      nextExerciseName,
    });

    if (r < timing.reps && timing.restBetweenReps > 0) {
      steps.push({
        id: `${prefix}_r${r}_rest`,
        kind: 'rest',
        block,
        exerciseId: ex.id,
        exerciseName: ex.name,
        exerciseNumber: ex.number,
        phaseTitle: 'Descansa',
        instruction: 'Baja despacio, relaja la espalda y toma aire.',
        tip: ex.tip,
        durationSeconds: timing.restBetweenReps,
        imageUrl: getExerciseImage(ex, 'a'),
        repIndex: r,
        totalReps: timing.reps,
        audioOnStart: ['common_rest'],
        countdownBeeps: true,
        chimeOnStart: 'rest',
        nextExerciseName,
      });
    }
  }
}

export function buildTimeline(config: SessionConfig): TimelineStep[] {
  const preset = PRESET_MAP[config.presetId] ?? PRESET_MAP.standard;
  const expressPreset = PRESET_MAP.express;
  const enabledSet = new Set(config.enabledExerciseIds);

  const selectedExercises = EXERCISES.filter((ex) => enabledSet.has(ex.id));
  if (selectedExercises.length === 0) return [];

  const steps: TimelineStep[] = [];

  // 1. Calentamiento opcional (5 min)
  if (config.includeWarmup) {
    steps.push({
      id: 'warmup_step',
      kind: 'warmup',
      block: 'warmup',
      exerciseId: 'warmup',
      exerciseName: 'Calentamiento Suave',
      phaseTitle: 'Calentamiento (Opcional)',
      instruction:
        'Realiza 5 minutos de actividad de bajo impacto (caminar suave o bicicleta estática). Puedes saltar este paso cuando estés listo.',
      tip: 'Un buen calentamiento aumenta el flujo sanguíneo hacia la columna antes de estirar.',
      durationSeconds: 300,
      imageUrl: '/images/exercises/ex00_warmup.webp',
      audioOnStart: ['common_warmup_intro'],
      countdownBeeps: true,
      chimeOnStart: 'prep',
      nextExerciseName: selectedExercises[0]?.shortName,
    });
  }

  // 2. Ejercicios principales (Estiramiento -> Fortalecimiento)
  const cooldownExercises =
    config.repeatStretchCooldown
      ? selectedExercises.filter((ex) => ex.category === 'stretch')
      : [];

  selectedExercises.forEach((ex, index) => {
    const timing = preset.timings[ex.id];
    if (!timing) return;
    const nextEx = selectedExercises[index + 1] ?? cooldownExercises[0];
    appendExerciseSteps(
      steps,
      ex,
      timing,
      ex.category,
      config.prepSeconds,
      nextEx?.shortName,
      false
    );
  });

  // 3. Repetir estiramientos al final (si está activado y hubo ejercicios de fuerza o estiramientos)
  cooldownExercises.forEach((ex, index) => {
    const timing = expressPreset.timings[ex.id];
    if (!timing) return;
    const nextEx = cooldownExercises[index + 1];
    appendExerciseSteps(
      steps,
      ex,
      timing,
      'cooldown',
      Math.max(5, config.prepSeconds - 2),
      nextEx?.shortName,
      index === 0
    );
  });

  return steps;
}

export function estimateTotalSeconds(config: SessionConfig): number {
  const steps = buildTimeline(config);
  return steps.reduce((acc, s) => acc + s.durationSeconds, 0);
}

export function formatDurationCompact(totalSeconds: number): string {
  const mins = Math.round(totalSeconds / 60);
  if (mins < 1) return `${totalSeconds} seg`;
  return `~${mins} min`;
}

export function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  if (m === 0) return String(s);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function getAudioKeysForTimeline(steps: TimelineStep[]): string[] {
  const keys: string[] = ['common_complete'];
  for (const s of steps) {
    if (s.audioOnStart) keys.push(...s.audioOnStart);
    if (s.audioMidpoint) keys.push(s.audioMidpoint);
  }
  return Array.from(new Set(keys));
}

export function getExerciseTimingSummary(presetId: SessionConfig['presetId'], exerciseId: string): string {
  const preset = PRESET_MAP[presetId] ?? PRESET_MAP.standard;
  const ex = EXERCISE_MAP[exerciseId];
  const t = preset.timings[exerciseId];
  if (!ex || !t) return '';

  if (ex.pattern === 'head_rotation') {
    return `${t.sets} ${t.sets === 1 ? 'serie' : 'series'} · ${t.holdSeconds}s c/lado + círculos`;
  }
  if (ex.pattern === 'dual_phase') {
    const base =
      t.sets > 1
        ? `${t.sets} series de ${t.reps}`
        : `${t.reps} ${t.reps === 1 ? 'rep' : 'reps'}`;
    if (ex.id === 'ex04') {
      return `${t.reps / 2} c/lado · ${t.holdSeconds}s + ${t.phaseBSeconds ?? t.holdSeconds}s`;
    }
    return `${base} · ${t.holdSeconds}s / ${t.phaseBSeconds ?? t.holdSeconds}s`;
  }
  if (ex.pattern === 'bilateral_hold') {
    return `${t.reps} c/lado · ${t.holdSeconds}s`;
  }
  return `${t.reps} ${t.reps === 1 ? 'rep' : 'reps'} · ${t.holdSeconds}s`;
}
