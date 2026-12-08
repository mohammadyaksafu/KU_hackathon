import Phaser from 'phaser';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { panel, TXT } from '@/config/ui';
import { Button } from '@/ui/Button';
import { input } from '@/systems/InputManager';

/** Pause overlay. Runs above the frozen game scene. */
export class PauseScene extends Phaser.Scene {
  private levelId = '1-1';

  constructor() {
    super(SCENES.PAUSE);
  }

  create(data: { levelId?: string }): void {
    this.levelId = data.levelId ?? '1-1';
    input.clearTransient();

    this.add
      .rectangle(0, 0, GAME.WIDTH, GAME.HEIGHT, 0x05080d, 0.74)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(DEPTH.overlay - 2);

    panel(this, GAME.WIDTH / 2, 258, 360, 320, {
      radius: 24,
      alpha: 0.92,
      depth: DEPTH.overlay - 1,
      scrollFactor: 0,
    });

    this.add
      .text(GAME.WIDTH / 2, 150, 'PAUSED', {
        fontFamily: GAME.FONT,
        fontSize: '48px',
        fontStyle: 'bold',
        color: TXT.heading,
        stroke: TXT.ink,
        strokeThickness: 8,
      })
      .setOrigin(0.5)
      .setLetterSpacing(3)
      .setDepth(DEPTH.overlay);

    // Buttons must sit above the overlay/panel, so give them overlay depth.
    const resume = new Button(this, GAME.WIDTH / 2, 230, 'Resume', {
      primary: true,
      onClick: () => this.resume(),
    });
    const restart = new Button(this, GAME.WIDTH / 2, 290, 'Restart level', {
      onClick: () => this.restart(),
    });
    const quit = new Button(this, GAME.WIDTH / 2, 350, 'Quit to level select', {
      onClick: () => this.quit(),
    });
    [resume, restart, quit].forEach((b) => b.setDepth(DEPTH.overlay));

    this.add
      .text(GAME.WIDTH / 2, 424, 'ESC / P  resume      R  restart      Q  quit', {
        fontFamily: GAME.MONO,
        fontSize: '13px',
        color: TXT.muted,
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay);

    this.input.keyboard?.on('keydown-ESC', () => this.resume());
    this.input.keyboard?.on('keydown-P', () => this.resume());
    this.input.keyboard?.on('keydown-R', () => this.restart());
    this.input.keyboard?.on('keydown-Q', () => this.quit());
  }

  private resume(): void {
    this.scene.resume(SCENES.GAME);
    this.scene.stop();
  }

  private restart(): void {
    const manager = this.scene.manager;
    manager.stop(SCENES.PAUSE);
    manager.stop(SCENES.HUD);
    manager.stop(SCENES.GAME);
    manager.start(SCENES.GAME, { levelId: this.levelId });
  }

  private quit(): void {
    const manager = this.scene.manager;
    manager.stop(SCENES.PAUSE);
    manager.stop(SCENES.HUD);
    manager.stop(SCENES.GAME);
    manager.start(SCENES.LEVEL_SELECT);
  }
}
