import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { audioManager } from '../audio/audioManager';
import type { TimelineStep } from '../types/workout';
import { getAudioKeysForTimeline } from './timelineBuilder';

interface WorkoutEngineState {
  currentIndex: number;
  currentStep: TimelineStep | null;
  remainingMs: number;
  isPaused: boolean;
  isCompleted: boolean;
  elapsedSeconds: number;
  totalDurationSeconds: number;
  progressRatio: number;
}

export function useWorkoutEngine(
  steps: TimelineStep[],
  voiceEnabled: boolean,
  chimesEnabled: boolean
) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [remainingMs, setRemainingMs] = useState(() => (steps[0]?.durationSeconds ?? 0) * 1000);
  const [isPaused, setIsPaused] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const stepEndTimeRef = useRef<number>(performance.now() + (steps[0]?.durationSeconds ?? 0) * 1000);
  const lastFiredStepKeyRef = useRef<string>('');
  const midpointFiredRef = useRef<boolean>(false);
  const lastBeepSecondRef = useRef<number | null>(null);
  const completedAudioFiredRef = useRef<boolean>(false);

  const currentStep = isCompleted ? null : (steps[currentIndex] ?? null);

  const totalDurationSeconds = useMemo(
    () => steps.reduce((acc, step) => acc + step.durationSeconds, 0),
    [steps]
  );

  // Sincroniza flags de audio
  useEffect(() => {
    audioManager.voiceEnabled = voiceEnabled;
    if (!voiceEnabled) {
      audioManager.stopVoice();
    }
  }, [voiceEnabled]);

  useEffect(() => {
    audioManager.chimesEnabled = chimesEnabled;
  }, [chimesEnabled]);

  // Pre-carga todos los clips de voz de la rutina para respuesta instantánea
  useEffect(() => {
    const keys = getAudioKeysForTimeline(steps);
    audioManager.preload(keys);
  }, [steps]);

  const enterStep = useCallback(
    (index: number) => {
      audioManager.stopVoice();
      if (index >= steps.length) {
        setIsCompleted(true);
        setRemainingMs(0);
        if (!completedAudioFiredRef.current) {
          completedAudioFiredRef.current = true;
          audioManager.playChime('exercise_done');
          void audioManager.playVoiceSequence(['common_complete']);
        }
        return;
      }
      const next = steps[index];
      const durationMs = next.durationSeconds * 1000;
      setCurrentIndex(index);
      setRemainingMs(durationMs);
      setIsCompleted(false);
      stepEndTimeRef.current = performance.now() + durationMs;
      midpointFiredRef.current = false;
      lastBeepSecondRef.current = null;
    },
    [steps]
  );

  // Dispara audio + chime al entrar en un paso nuevo
  useEffect(() => {
    if (!currentStep || isPaused || isCompleted) return;
    const stepKey = `${currentIndex}:${currentStep.id}`;
    if (lastFiredStepKeyRef.current === stepKey) return;
    lastFiredStepKeyRef.current = stepKey;

    if (currentStep.chimeOnStart) {
      audioManager.playChime(currentStep.chimeOnStart);
    }
    if (currentStep.audioOnStart && currentStep.audioOnStart.length > 0) {
      void audioManager.playVoiceSequence(currentStep.audioOnStart);
    }
  }, [currentIndex, currentStep, isPaused, isCompleted]);

  // Loop de tiempo basado en timestamps reales (sin drift)
  useEffect(() => {
    if (isPaused || isCompleted || !currentStep) return;

    stepEndTimeRef.current = performance.now() + remainingMs;
    let lastSecondTrack = performance.now();

    const interval = window.setInterval(() => {
      const now = performance.now();
      const leftMs = Math.max(0, stepEndTimeRef.current - now);
      setRemainingMs(leftMs);

      if (now - lastSecondTrack >= 1000) {
        const deltaSecs = Math.floor((now - lastSecondTrack) / 1000);
        lastSecondTrack += deltaSecs * 1000;
        setElapsedSeconds((prev) => prev + deltaSecs);
      }

      const totalMs = currentStep.durationSeconds * 1000;
      const elapsedInStepMs = totalMs - leftMs;

      // Dispara el tip o aviso de mitad de tiempo
      if (
        currentStep.audioMidpoint &&
        !midpointFiredRef.current &&
        totalMs >= 8000 &&
        elapsedInStepMs >= totalMs * 0.45 &&
        leftMs >= 3500
      ) {
        midpointFiredRef.current = true;
        void audioManager.playVoiceSequence([currentStep.audioMidpoint]);
      }

      // Beeps suaves en 3, 2, 1
      if (currentStep.countdownBeeps && totalMs >= 5000) {
        const secCeil = Math.ceil(leftMs / 1000);
        if (secCeil >= 1 && secCeil <= 3 && lastBeepSecondRef.current !== secCeil) {
          lastBeepSecondRef.current = secCeil;
          audioManager.playChime('tick');
        }
      }

      if (leftMs <= 40) {
        // Si el siguiente paso es otro ejercicio, reproducimos chime alegre de ejercicio completado
        const next = steps[currentIndex + 1];
        if (next && next.exerciseId !== currentStep.exerciseId && currentStep.kind !== 'prep') {
          audioManager.playChime('exercise_done');
        }
        enterStep(currentIndex + 1);
      }
    }, 80);

    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPaused, isCompleted, currentIndex, currentStep, steps, enterStep]);

  // Cleanup al salir de la sesión
  useEffect(() => {
    return () => {
      audioManager.stopVoice();
    };
  }, []);

  const togglePause = useCallback(() => {
    setIsPaused((prev) => {
      if (!prev) {
        audioManager.stopVoice();
      }
      return !prev;
    });
  }, []);

  const addSeconds = useCallback((seconds: number) => {
    setRemainingMs((prev) => {
      const updated = prev + seconds * 1000;
      stepEndTimeRef.current = performance.now() + updated;
      return updated;
    });
  }, []);

  const nextStep = useCallback(() => {
    enterStep(currentIndex + 1);
  }, [currentIndex, enterStep]);

  const prevStep = useCallback(() => {
    enterStep(Math.max(0, currentIndex - 1));
  }, [currentIndex, enterStep]);

  const nextExercise = useCallback(() => {
    if (!currentStep) return;
    const nextIdx = steps.findIndex(
      (s, idx) => idx > currentIndex && (s.exerciseId !== currentStep.exerciseId || s.block !== currentStep.block)
    );
    if (nextIdx === -1) {
      enterStep(steps.length);
    } else {
      enterStep(nextIdx);
    }
  }, [currentIndex, currentStep, steps, enterStep]);

  const prevExercise = useCallback(() => {
    if (!currentStep) return;
    // Si ya avanzamos dentro del ejercicio actual, volver al inicio de este ejercicio; si no, al ejercicio anterior
    let startOfCurrent = currentIndex;
    while (
      startOfCurrent > 0 &&
      steps[startOfCurrent - 1].exerciseId === currentStep.exerciseId &&
      steps[startOfCurrent - 1].block === currentStep.block
    ) {
      startOfCurrent--;
    }

    if (currentIndex > startOfCurrent) {
      enterStep(startOfCurrent);
      return;
    }

    if (startOfCurrent === 0) {
      enterStep(0);
      return;
    }

    const prevEx = steps[startOfCurrent - 1];
    let startOfPrev = startOfCurrent - 1;
    while (
      startOfPrev > 0 &&
      steps[startOfPrev - 1].exerciseId === prevEx.exerciseId &&
      steps[startOfPrev - 1].block === prevEx.block
    ) {
      startOfPrev--;
    }
    enterStep(startOfPrev);
  }, [currentIndex, currentStep, steps, enterStep]);

  const restart = useCallback(() => {
    completedAudioFiredRef.current = false;
    lastFiredStepKeyRef.current = '';
    setElapsedSeconds(0);
    setIsPaused(false);
    enterStep(0);
  }, [enterStep]);

  const progressRatio = useMemo(() => {
    if (isCompleted) return 1;
    if (totalDurationSeconds <= 0) return 0;
    const completedBefore = steps
      .slice(0, currentIndex)
      .reduce((acc, s) => acc + s.durationSeconds, 0);
    const currentTotal = currentStep?.durationSeconds ?? 0;
    const currentDone = Math.max(0, currentTotal - remainingMs / 1000);
    return Math.min(1, (completedBefore + currentDone) / totalDurationSeconds);
  }, [isCompleted, totalDurationSeconds, steps, currentIndex, currentStep, remainingMs]);

  const state: WorkoutEngineState = {
    currentIndex,
    currentStep,
    remainingMs,
    isPaused,
    isCompleted,
    elapsedSeconds,
    totalDurationSeconds,
    progressRatio,
  };

  return {
    ...state,
    togglePause,
    addSeconds,
    nextStep,
    prevStep,
    nextExercise,
    prevExercise,
    restart,
  };
}
