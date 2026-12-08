import { TEX } from '@/core/textures';
import { Enemy } from '@/entities/Enemy';
import type { GameScene } from '@/scenes/GameScene';

/**
 * Seeker — a second custom enemy that actively *hunts*. It patrols like a Walker
 * until the hero wanders into its line of sight (same level, within range), then
 * locks on and charges at roughly double speed. It still respects ledges, so a
 * well-placed gap turns its aggression against it. Stompable like any enemy.
 */
export class Seeker extends Enemy {
  private dir = -1;
  private readonly patrolSpeed = 54;
  private readonly chaseSpeed = 132;
  /** How far ahead it can "see" the hero, in pixels. */
  private readonly sight = 240;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, TEX.seeker, 0);
    this.body.setSize(24, 26);
    this.body.setOffset(4, 6);
    this.points = 120;
    this.play('seeker-walk');
    scene.groups.enemies.add(this);
  }

  protected tick(_time: number, _delta: number): void {
    if (this.body.blocked.left) this.dir = 1;
    if (this.body.blocked.right) this.dir = -1;

    const scene = this.scene as GameScene;
    const player = scene.player;

    // Lock on when the hero is close and roughly level.
    let chasing = false;
    if (player && !player.dead) {
      const dx = player.x - this.x;
      const sameLevel = Math.abs(player.y - this.y) < 60;
      if (sameLevel && Math.abs(dx) < this.sight) {
        this.dir = dx < 0 ? -1 : 1;
        chasing = true;
      }
    }

    // Never walk off a ledge — this is what makes the chase beatable.
    const level = scene.level;
    if (level) {
      const aheadX = this.x + this.dir * (this.body.halfWidth + 4);
      const footY = this.body.bottom + 4;
      if (!level.isSolidAt(aheadX, footY)) this.dir *= -1;
    }

    this.setVelocityX(this.dir * (chasing ? this.chaseSpeed : this.patrolSpeed));
    this.setFlipX(this.dir > 0);
    this.setTint(chasing ? 0xffd166 : 0xffffff);
  }
}
