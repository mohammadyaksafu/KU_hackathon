import { afterEach, describe, expect, it } from 'vitest';
import { isMuted, playSfx, setMuted, toggleMute } from '@/core/sfx';

/**
 * The synth SFX layer must be bomb-proof: it runs in a headless environment here
 * (no Web Audio), so every call has to be a safe no-op, and mute has to behave
 * like a simple boolean switch.
 */
describe('sfx', () => {
  afterEach(() => setMuted(false));

  it('toggles and reports mute state', () => {
    setMuted(false);
    expect(isMuted()).toBe(false);
    expect(toggleMute()).toBe(true);
    expect(isMuted()).toBe(true);
    expect(toggleMute()).toBe(false);
    expect(isMuted()).toBe(false);
  });

  it('never throws when played without Web Audio', () => {
    setMuted(false);
    expect(() => playSfx('coin')).not.toThrow();
    expect(() => playSfx('goal')).not.toThrow();
    expect(() => playSfx('dash')).not.toThrow();
  });

  it('stays silent and safe while muted', () => {
    setMuted(true);
    expect(() => playSfx('jump')).not.toThrow();
    expect(isMuted()).toBe(true);
  });
});
