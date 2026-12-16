import { useEffect } from 'react';
import { BRAND } from '../config/brand';

interface MediaSessionOptions {
  active: boolean;
  title: string;
  phase: string;
  isPaused: boolean;
  artworkUrl?: string;
  onTogglePause: () => void;
  onNext: () => void;
  onPrev: () => void;
}

/** Permite pausar/reanudar o saltar ejercicios desde audífonos Bluetooth o pantalla bloqueada */
export function useMediaSession({
  active,
  title,
  phase,
  isPaused,
  artworkUrl,
  onTogglePause,
  onNext,
  onPrev,
}: MediaSessionOptions) {
  useEffect(() => {
    if (!active || typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;

    const ms = navigator.mediaSession;
    try {
      ms.metadata = new MediaMetadata({
        title,
        artist: BRAND.name,
        album: phase,
        artwork: artworkUrl
          ? [{ src: artworkUrl, sizes: '960x720', type: 'image/webp' }]
          : undefined,
      });
      ms.playbackState = isPaused ? 'paused' : 'playing';

      ms.setActionHandler('play', () => {
        if (isPaused) onTogglePause();
      });
      ms.setActionHandler('pause', () => {
        if (!isPaused) onTogglePause();
      });
      ms.setActionHandler('nexttrack', onNext);
      ms.setActionHandler('previoustrack', onPrev);
    } catch {
      // Algunos navegadores restringen handlers específicos
    }

    return () => {
      try {
        ms.setActionHandler('play', null);
        ms.setActionHandler('pause', null);
        ms.setActionHandler('nexttrack', null);
        ms.setActionHandler('previoustrack', null);
      } catch {
        // ignore
      }
    };
  }, [active, title, phase, isPaused, artworkUrl, onTogglePause, onNext, onPrev]);
}
