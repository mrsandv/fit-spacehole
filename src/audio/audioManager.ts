/**
 * Motor de audio manos libres:
 * - Reproduce clips MP3 pregrabados (Piper TTS) vía Web Audio API (sin bloqueos en iOS Safari tras desbloqueo inicial)
 * - Sintetiza tonos suaves estilo Wii Fit con osciladores Web Audio
 */

type ChimeType = 'prep' | 'start' | 'switch' | 'rest' | 'exercise_done' | 'tick';

class WorkoutAudioManager {
  private ctx: AudioContext | null = null;
  private bufferCache = new Map<string, AudioBuffer>();
  private loadingPromises = new Map<string, Promise<AudioBuffer | null>>();
  private currentSource: AudioBufferSourceNode | null = null;
  private queueId = 0;

  public voiceEnabled = true;
  public chimesEnabled = true;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  /** Llamar dentro de un evento de click/tap del usuario ("Comenzar rutina") para desbloquear iOS Safari */
  public unlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const silent = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = silent;
      src.connect(ctx.destination);
      src.start(0);
    } catch {
      // ignore
    }
  }

  public stopVoice(): void {
    this.queueId += 1;
    if (this.currentSource) {
      try {
        this.currentSource.onended = null;
        this.currentSource.stop();
      } catch {
        // already stopped
      }
      this.currentSource = null;
    }
  }

  private async loadBuffer(key: string): Promise<AudioBuffer | null> {
    const cached = this.bufferCache.get(key);
    if (cached) return cached;

    const existing = this.loadingPromises.get(key);
    if (existing) return existing;

    const ctx = this.ensureContext();
    if (!ctx) return null;

    const promise = (async () => {
      try {
        const res = await fetch(`/audio/${key}.mp3`);
        if (!res.ok) return null;
        const arrayBuffer = await res.arrayBuffer();
        const decoded = await ctx.decodeAudioData(arrayBuffer);
        this.bufferCache.set(key, decoded);
        return decoded;
      } catch {
        return null;
      } finally {
        this.loadingPromises.delete(key);
      }
    })();

    this.loadingPromises.set(key, promise);
    return promise;
  }

  public preload(keys: string[]): void {
    const unique = Array.from(new Set(keys.filter(Boolean)));
    for (const key of unique) {
      void this.loadBuffer(key);
    }
  }

  public async playVoiceSequence(keys: string[]): Promise<void> {
    if (!this.voiceEnabled || keys.length === 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.stopVoice();
    const myQueue = this.queueId;

    for (const key of keys) {
      if (myQueue !== this.queueId || !this.voiceEnabled) return;
      const buffer = await this.loadBuffer(key);
      if (!buffer || myQueue !== this.queueId || !this.voiceEnabled) continue;

      await new Promise<void>((resolve) => {
        if (myQueue !== this.queueId) {
          resolve();
          return;
        }
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        gain.gain.value = 0.95;
        source.buffer = buffer;
        source.connect(gain);
        gain.connect(ctx.destination);
        this.currentSource = source;
        source.onended = () => {
          if (this.currentSource === source) {
            this.currentSource = null;
          }
          resolve();
        };
        try {
          source.start(0);
        } catch {
          resolve();
        }
      });

      // Pausa respiratoria breve entre clips consecutivos
      if (myQueue === this.queueId) {
        await new Promise((r) => setTimeout(r, 180));
      }
    }
  }

  private playTone(
    freq: number,
    startOffset: number,
    duration: number,
    volume: number,
    type: OscillatorType = 'sine'
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + startOffset;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playChime(type: ChimeType): void {
    if (!this.chimesEnabled) return;

    switch (type) {
      case 'tick':
        // Tick suave estilo marimba / metrónomo zen
        this.playTone(660, 0, 0.09, 0.14, 'triangle');
        break;
      case 'prep':
        // Tono cálido de atención
        this.playTone(523.25, 0, 0.22, 0.14, 'sine');
        break;
      case 'start':
        // Quinta ascendente luminosa estilo Wii Fit
        this.playTone(523.25, 0, 0.18, 0.16, 'sine'); // C5
        this.playTone(783.99, 0.11, 0.32, 0.18, 'sine'); // G5
        break;
      case 'switch':
        // Dos notas suaves para cambio de lado
        this.playTone(587.33, 0, 0.16, 0.14, 'sine'); // D5
        this.playTone(659.25, 0.12, 0.24, 0.15, 'sine'); // E5
        break;
      case 'rest':
        // Descenso relajante
        this.playTone(659.25, 0, 0.2, 0.13, 'sine'); // E5
        this.playTone(493.88, 0.14, 0.3, 0.13, 'sine'); // B4
        break;
      case 'exercise_done':
        // Arpegio mayor luminoso al terminar ejercicio / rutina
        this.playTone(523.25, 0, 0.2, 0.14, 'sine'); // C5
        this.playTone(659.25, 0.1, 0.22, 0.15, 'sine'); // E5
        this.playTone(783.99, 0.2, 0.28, 0.16, 'sine'); // G5
        this.playTone(1046.5, 0.3, 0.45, 0.16, 'sine'); // C6
        break;
    }
  }
}

export const audioManager = new WorkoutAudioManager();
