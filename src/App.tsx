import { useMemo, useState } from 'react';
import { ALL_EXERCISE_IDS, STRETCH_EXERCISE_IDS } from './data/exercises';
import { buildTimeline } from './engine/timelineBuilder';
import { useLocalStorage } from './hooks/useLocalStorage';
import type { SessionConfig } from './types/workout';
import { HomeConfigurator } from './components/HomeConfigurator';
import { ActiveSession } from './components/ActiveSession';
import { audioManager } from './audio/audioManager';

const DEFAULT_CONFIG: SessionConfig = {
  presetId: 'standard',
  enabledExerciseIds: ALL_EXERCISE_IDS,
  includeWarmup: false,
  repeatStretchCooldown: false,
  prepSeconds: 8,
  voiceEnabled: true,
  chimesEnabled: true,
};

export function App() {
  const [config, setConfig] = useLocalStorage<SessionConfig>(
    'fit-spacehole-config-v1',
    DEFAULT_CONFIG
  );
  const [inSession, setInSession] = useState(false);
  const [sessionKey, setSessionKey] = useState(0);

  const steps = useMemo(() => buildTimeline(config), [config]);

  const handleStartSession = () => {
    if (steps.length === 0) return;
    setSessionKey((k) => k + 1);
    setInSession(true);
  };

  const handleStartStretchCooldown = () => {
    audioManager.unlock();
    setConfig((prev) => ({
      ...prev,
      presetId: 'express',
      enabledExerciseIds: [...STRETCH_EXERCISE_IDS],
      includeWarmup: false,
      repeatStretchCooldown: false,
    }));
    setSessionKey((k) => k + 1);
    setInSession(true);
  };

  if (inSession) {
    return (
      <ActiveSession
        key={sessionKey}
        steps={steps}
        config={config}
        onToggleVoice={() =>
          setConfig((prev) => ({ ...prev, voiceEnabled: !prev.voiceEnabled }))
        }
        onToggleChimes={() =>
          setConfig((prev) => ({ ...prev, chimesEnabled: !prev.chimesEnabled }))
        }
        onExit={() => setInSession(false)}
        onStartStretchCooldown={handleStartStretchCooldown}
      />
    );
  }

  return (
    <HomeConfigurator
      config={config}
      onChangeConfig={setConfig}
      onStartSession={handleStartSession}
    />
  );
}

export default App;
