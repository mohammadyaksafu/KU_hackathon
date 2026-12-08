import { TEX } from '@/core/textures';
import { Enemy } from '@/entities/Enemy';
import type { GameScene } from '@/scenes/GameScene';

/**
 * Glitchling — Decodify's signature custom enemy: a hovering "decode sentinel".
 *
 * Where the {@link Walker} is bound to the floor, the Glitchling ignores gravity
 * entirely. It patrols a fixed horizontal arc around its spawn and rides a sine
 * wave up and down, so it can guard open gaps and mid-air coin routes that no
 * ground enemy could reach. It still flips at walls, and — like every
 * {@link Enemy} — it is defeated with a stomp from above (worth more than a
 * Walker, since reaching it is the hard part).
 */
export class Glitchling extends Enemy {
  private dir = 1;
  private baseX = 0;
  private baseY = 0;
  private elapsed = 0;
  /** Pixels patrolled to either side of the spawn point. */
  private readonly range = 92;
  /** Vertical sine amplitude, in pixels. */
  private readonly bob = 24;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, TEX.glitchling, 0);
    this.baseX = x;
    this.baseY = y;
    this.points = 150;
    this.speed = 74;
    this.body.setSize(24, 22);
    this.body.setOffset(4, 5);
    this.body.setAllowGravity(false);
    this.play('glitchling-float');
    scene.groups.enemies.add(this);
  }

  protected tick(_time: number, delta: number): void {
    this.elapsed += delta;

    // Turn at walls or at the edge of the patrol arc.
    if (this.body.blocked.left) this.dir = 1;
    if (this.body.blocked.right) this.dir = -1;
    if (this.x > this.baseX + this.range) this.dir = -1;
    if (this.x < this.baseX - this.range) this.dir = 1;

    this.setVelocityX(this.dir * this.speed);
    this.setFlipX(this.dir < 0);

    // Hover: ride a sine wave around the spawn height (gravity is off).
    this.y = this.baseY + Math.sin(this.elapsed * 0.005) * this.bob;
  }
}
