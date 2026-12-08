import { ask } from '@/ai/client';
import { bus } from '@/core/EventBus';
import { gameState } from '@/systems/GameState';
import type { GameScene } from '@/scenes/GameScene';

/**
 * Adaptive hint (AI Bonus Track, offline-first).
 *
 * When a player keeps dying on a level, the game should *help*, not just repeat.
 * This shows a concrete tip — and if an AI endpoint/key is configured, upgrades
 * it to a tailored "Coach" line a moment later.
 *
 * Offline-first: the canned tip appears immediately and always. The AI call is
 * fire-and-forget; if it fails (no key, offline, timeout) nothing changes and
 * the player keeps the reliable tip. Guarded so a late reply never lands on the
 * wrong level or a dead scene.
 */
const FALLBACK_TIPS = [
  'Tip: tap jump for a short hop, hold it to clear bigger gaps.',
  'Tip: press jump again in mid-air for a Decode Burst dash.',
  'Tip: land on an enemy to stomp it, then bounce for a chain.',
  'Tip: springs launch you far higher than a normal jump.',
  'Tip: slow down before a gap — control beats speed here.',
];

export function maybeShowHint(scene: GameScene, deaths: number): void {
  // Reliable, offline tip first.
  const fallback = FALLBACK_TIPS[(deaths - 2 + FALLBACK_TIPS.length) % FALLBACK_TIPS.length];
  bus.emit('toast', { text: fallback });

  // Optional AI upgrade — tailored to this level.
  const level = scene.levelDef;
  const levelId = level.id;
  const prompt =
    `A player has died ${deaths} times on the level "${level.name}" of a 2D platformer ` +
    `called Decodify (theme: ${level.theme ?? 'meadow'}). In ONE short, encouraging ` +
    `sentence (max 16 words), give a concrete gameplay tip. No preamble, no quotes.`;

  void ask(prompt).then((text) => {
    if (!text) return; // no key / offline / timeout → keep the fallback tip
    if (gameState.currentLevelId !== levelId) return; // player moved on
    if (!scene.scene.isActive()) return; // scene restarted/stopped
    bus.emit('toast', { text: `Coach: ${text}` });
  });
}
