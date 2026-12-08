import { Player } from '@/entities/Player';
import { TUNING } from '@/config/physics';
import { playSfx } from '@/core/sfx';
import type { GameScene } from '@/scenes/GameScene';

/**
 * ┌──────────────────────────────────────────────────────────────────┐
 * │  YOUR CHARACTER LIVES HERE                                       │
 * └──────────────────────────────────────────────────────────────────┘
 *
 * The hero sheet is 8 frames of 32×32 in this order:
 *
 *   0 idle | 1 2 3 4 run | 5 jump | 6 fall | 7 hurt
 *
 * To use your own art:
 *   1. draw/save a PNG with that exact layout (256×32)
 *   2. load it in PreloadScene:  this.load.spritesheet('my-hero', 'assets/hero.png', { frameWidth: 32, frameHeight: 32 })
 *   3. set `texture: 'my-hero'` below
 *
 * To change abilities, subclass Player and return it from `createPlayer`.
 * docs/EXTENDING.md walks through both.
 */
export interface PlayerSpec {
  texture: string;
  body: { width: number; height: number; offsetX: number; offsetY: number };
  anims: {
    idle: number[];
    run: number[];
    jump: number[];
    fall: number[];
    hurt: number[];
  };
  runFrameRate: number;
}

export const PLAYER_SPEC: PlayerSpec = {
  // TODO(workshop): change this to your own spritesheet key (challenge 4).
  texture: 'hero',
  body: { width: 16, height: 24, offsetX: 8, offsetY: 5 },
  anims: {
    idle: [0],
    run: [1, 2, 3, 4],
    jump: [5],
    fall: [6],
    hurt: [7],
  },
  runFrameRate: 12,
};

/**
 * The Decodify hero's signature move: a mid-air **Decode Burst**.
 *
 * Pressing jump once in the air spends a single air action that pops the hero
 * upward *and* dashes slightly in the facing direction, with a teal particle
 * puff. Landing refills it. This gives the character a trait no vanilla
 * platformer hero has, built entirely through the engine's `tryAirJump()` hook
 * — no changes to the base controller or input system.
 */
class DecoderHero extends Player {
  private airBursts = 1;

  override update(time: number, delta: number): void {
    // A grounded frame refills the burst. `blocked.down` is from the physics
    // step that ran just before this update.
    if (this.body.blocked.down) this.airBursts = 1;
    super.update(time, delta);
  }

  protected override tryAirJump(): boolean {
    if (this.airBursts <= 0) return false;
    this.airBursts -= 1;

    // Upward pop (a touch weaker than the ground jump) + a forward dash.
    this.body.setVelocityY(-TUNING.jumpVelocity * 0.82);
    this.body.setVelocityX(this.body.velocity.x + this.direction * 90);

    // Juice: a teal "decode" puff at the hero's feet.
    const scene = this.scene as GameScene;
    if (typeof scene.burstAt === 'function') {
      scene.burstAt(this.x, this.y + 8, 0x7ef2d0, 6);
    }
    if (typeof scene.spawnGhost === 'function') {
      scene.spawnGhost(this.x, this.y, this.texture.key, this.frame.name, this.flipX);
    }
    playSfx('dash');
    return true;
  }
}

/** Swap this for your own subclass to change how the hero moves. */
export function createPlayer(scene: GameScene, x: number, y: number): Player {
  return new DecoderHero(scene, x, y, PLAYER_SPEC);
}
