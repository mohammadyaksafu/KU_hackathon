import { askLines } from '@/ai/client';
import type { Npc } from '@/entities/Npc';
import type { GameScene } from '@/scenes/GameScene';

/**
 * Optional AI feature (AI Bonus Track): rewrite each NPC's dialogue so it reacts
 * to the level the player just entered.
 *
 * Fallback-ready by design:
 *   - with no endpoint/key configured, `askLines()` resolves to `null` and the
 *     authored lines from the level JSON are left untouched;
 *   - the request is fired once and never awaited in the game loop, so movement
 *     is never blocked;
 *   - the callback re-checks `npc.active` and the owning scene, so a reply that
 *     lands after a restart or the NPC's death is discarded.
 *
 * This is the whole AI integration surface. Delete the one call in GameScene and
 * the game is byte-for-byte the offline game again.
 */
export function requestNpcDialogue(scene: GameScene): void {
  const npcs = scene.groups.npcs.getChildren() as Npc[];
  if (npcs.length === 0) return;

  const level = scene.levelDef;
  const theme = level.theme ?? 'meadow';

  for (const npc of npcs) {
    const prompt =
      `You are ${npc.npcName}, a character in a 2D platformer called Decodify.\n` +
      `The player has just entered the level "${level.name}" (theme: ${theme}).\n` +
      `Write exactly 3 short, in-character spoken lines (max 12 words each) that hint at ` +
      `the level's hazards or encourage the player.\n` +
      `No quotes, no numbering, no narration.`;

    void askLines(prompt).then((lines) => {
      if (!lines || lines.length === 0) return; // offline / timeout / bad reply → keep authored lines
      if (!npc.active || npc.scene !== scene) return; // scene restarted or NPC gone
      npc.setLines(lines.slice(0, 4));
    });
  }
}
