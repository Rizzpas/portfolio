"use client";

const STORAGE_KEY = "portfolio-sound-enabled";

type Listener = () => void;

const listeners = new Set<Listener>();
let cachedEnabled: boolean | null = null;
let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;

function readStoredPreference(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return true;
    return raw !== "false";
  } catch {
    return true;
  }
}

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

export function getSoundEnabledSnapshot(): boolean {
  if (cachedEnabled === null) {
    cachedEnabled = readStoredPreference();
  }
  return cachedEnabled;
}

export function getSoundEnabledServerSnapshot(): boolean {
  return true;
}

export function subscribeSoundEnabled(listener: Listener): () => void {
  listeners.add(listener);

  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      cachedEnabled = event.newValue !== "false";
      notifyListeners();
    }
  };

  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }

  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

export function setSoundEnabled(enabled: boolean): void {
  cachedEnabled = enabled;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, String(enabled));
    } catch {
      // Ignore storage write errors (e.g., private browsing restrictions)
    }
  }
  notifyListeners();
}

export function toggleSoundEnabled(): boolean {
  const next = !getSoundEnabledSnapshot();
  setSoundEnabled(next);
  return next;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;

  const AudioContextClass =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;

  if (!AudioContextClass) return null;

  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }

  if (audioCtx.state === "suspended") {
    void audioCtx.resume().catch(() => {});
  }

  return audioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }

  const length = Math.max(1, Math.floor(ctx.sampleRate * 0.014));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < length; i++) {
    const decay = 1 - i / length;
    data[i] = (Math.random() * 2 - 1) * decay;
  }

  noiseBuffer = buffer;
  return buffer;
}

function withRunningAudioContext(callback: (ctx: AudioContext) => void): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  if (ctx.state === "running") {
    callback(ctx);
  } else {
    void ctx
      .resume()
      .then(() => {
        if (ctx.state === "running") {
          callback(ctx);
        }
      })
      .catch(() => {});
  }
}

/**
 * Plays a crisp, subtle tactile UI click synthesized via Web Audio API.
 */
export function playClickSound(): void {
  try {
    withRunningAudioContext((ctx) => {
      const now = ctx.currentTime;

      // Layer 1: Soft percussive tonal pop
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(170, now + 0.022);

      oscGain.gain.setValueAtTime(0.0001, now);
      oscGain.gain.linearRampToValueAtTime(0.12, now + 0.002);
      oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);

      osc.connect(oscGain);
      oscGain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.032);

      // Layer 2: Filtered micro-transient click
      const noise = ctx.createBufferSource();
      noise.buffer = getNoiseBuffer(ctx);

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(2200, now);
      filter.Q.setValueAtTime(1.8, now);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.06, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.012);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.015);
    });
  } catch {
    // Gracefully ignore audio playback errors
  }
}

/**
 * Plays a gentle rising or falling feedback tick when toggling sound on/off.
 */
export function playToggleSound(enabled: boolean): void {
  try {
    withRunningAudioContext((ctx) => {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      if (enabled) {
        osc.frequency.setValueAtTime(500, now);
        osc.frequency.exponentialRampToValueAtTime(780, now + 0.035);
      } else {
        osc.frequency.setValueAtTime(460, now);
        osc.frequency.exponentialRampToValueAtTime(240, now + 0.032);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(enabled ? 0.11 : 0.09, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.05);
    });
  } catch {
    // Gracefully ignore audio playback errors
  }
}
