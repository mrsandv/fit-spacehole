import { useEffect, useState } from 'react';

interface WakeLockSentinelLike {
  released: boolean;
  release: () => Promise<void>;
}

/** Mantiene la pantalla encendida durante la rutina manos libres */
export function useWakeLock(active: boolean) {
  const [isLocked, setIsLocked] = useState(false);

  useEffect(() => {
    if (!active || typeof navigator === 'undefined') return;
    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> };
    };
    if (!nav.wakeLock) return;

    let sentinel: WakeLockSentinelLike | null = null;
    let cancelled = false;

    const requestLock = async () => {
      try {
        sentinel = await nav.wakeLock!.request('screen');
        if (!cancelled) setIsLocked(true);
      } catch {
        if (!cancelled) setIsLocked(false);
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && active) {
        void requestLock();
      }
    };

    void requestLock();
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibility);
      setIsLocked(false);
      if (sentinel && !sentinel.released) {
        void sentinel.release();
      }
    };
  }, [active]);

  return isLocked;
}
