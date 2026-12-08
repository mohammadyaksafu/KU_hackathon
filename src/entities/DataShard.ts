import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

/**
 * A Data Shard — Decodify's premium collectible. Rarer than a coin and worth a
 * lot more, it spins, pulses, and tends to sit just off the main path to reward
 * exploration (and a well-timed Decode Burst). Lives in `scene.groups.shards`.
 */
export class DataShard extends Phaser.Physics.Arcade.Image {
  declare body: Phaser.Physics.Arcade.Body;

  collected = false;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, TEX.shard);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setDepth(DEPTH.items);
    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.body.setSize(18, 18);
    this.body.setOffset(3, 3);

    scene.groups.shards.add(this);

    // Bob + a slow glint spin so it reads as "special".
    scene.tweens.add({
      targets: this,
      y: y - 6,
      duration: 820,
      delay: Math.random() * 400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    scene.tweens.add({
      targets: this,
      scaleX: 0.4,
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  collect(): boolean {
    if (this.collected) return false;
    this.collected = true;
    this.body.enable = false;
    this.scene.tweens.killTweensOf(this);
    this.scene.tweens.add({
      targets: this,
      y: this.y - 22,
      alpha: 0,
      scaleX: 2,
      scaleY: 2,
      duration: 260,
      onComplete: () => this.destroy(),
    });
    return true;
  }
}
