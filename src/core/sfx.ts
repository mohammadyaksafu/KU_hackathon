/**
 * Tiny synth sound effects — generated live with the Web Audio API.
 *
 * No asset files, so there is nothing to download, license, or ship: every
 * sound is a short oscillator envelope built in code. The module is defensive
 * by design — it is a no-op in Node (unit tests) and never throws, so audio can
 * never break the game. Mute is persisted so a judge's preference sticks.
 */

const MUTE_KEY = 'decodify:muted';

type AudioCtx = AudioContext;

let ctx: AudioCtx | null = null;
let muted = readMuted();

function readMuted(): boolean {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

function ensureCtx(): AudioCtx | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!ctx) {
    try {
      ctx = new Ctor();
    } catch {
      return null;
    }
  }
  // Browsers start the context suspended until a user gesture; gameplay input
  // counts, so resuming here is enough to make the first sound audible.
  if (ctx.state === 'suspended') void ctx.resume().catch(() => undefined);
  return ctx;
}

interface Tone {
  wave: OscillatorType;
  from: number;
  to?: number;
  dur: number;
  gain?: number;
  delay?: number;
}

function tone(c: AudioCtx, t: Tone): void {
  const start = c.currentTime + (t.delay ?? 0);
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = t.wave;
  osc.frequency.setValueAtTime(t.from, start);
  if (t.to !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, t.to), start + t.dur);
  }
  const peak = t.gain ?? 0.16;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + t.dur);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(start);
  osc.stop(start + t.dur + 0.02);
}

export type SfxName =
  | 'jump'
  | 'dash'
  | 'coin'
  | 'shard'
  | 'stomp'
  | 'spring'
  | 'hurt'
  | 'die'
  | 'goal';

const RECIPES: Record<SfxName, (c: AudioCtx) => void> = {
  jump: (c) => tone(c, { wave: 'square', from: 320, to: 620, dur: 0.14, gain: 0.13 }),
  dash: (c) => {
    tone(c, { wave: 'sawtooth', from: 240, to: 760, dur: 0.16, gain: 0.11 });
    tone(c, { wave: 'triangle', from: 880, to: 1360, dur: 0.12, gain: 0.07, delay: 0.02 });
  },
  coin: (c) => {
    tone(c, { wave: 'square', from: 988, dur: 0.07, gain: 0.11 });
    tone(c, { wave: 'square', from: 1319, dur: 0.1, gain: 0.11, delay: 0.07 });
  },
  shard: (c) => {
    [784, 1047, 1319, 1568].forEach((freq, i) =>
      tone(c, { wave: 'triangle', from: freq, dur: 0.12, gain: 0.12, delay: i * 0.05 }),
    );
  },
  stomp: (c) => tone(c, { wave: 'square', from: 260, to: 90, dur: 0.16, gain: 0.18 }),
  spring: (c) => tone(c, { wave: 'triangle', from: 300, to: 1200, dur: 0.22, gain: 0.15 }),
  hurt: (c) => tone(c, { wave: 'sawtooth', from: 400, to: 120, dur: 0.22, gain: 0.16 }),
  die: (c) => {
    tone(c, { wave: 'sawtooth', from: 420, to: 80, dur: 0.5, gain: 0.18 });
    tone(c, { wave: 'square', from: 300, to: 60, dur: 0.5, gain: 0.1, delay: 0.04 });
  },
  goal: (c) => {
    [523, 659, 784, 1047].forEach((freq, i) =>
      tone(c, { wave: 'triangle', from: freq, dur: 0.18, gain: 0.15, delay: i * 0.1 }),
    );
  },
};

/** Play a one-shot effect. Silent when muted, in Node, or if audio is blocked. */
export function playSfx(name: SfxName): void {
  if (muted) return;
  const c = ensureCtx();
  if (!c) return;
  try {
    RECIPES[name](c);
  } catch {
    // Audio must never break gameplay.
  }
}

export function isMuted(): boolean {
  return muted;
}

export function setMuted(value: boolean): void {
  muted = value;
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(MUTE_KEY, value ? '1' : '0');
  } catch {
    // Storage can be unavailable (private mode); mute still works for the session.
  }
}

/** Flip mute and return the new state. */
export function toggleMute(): boolean {
  setMuted(!muted);
  return muted;
}
