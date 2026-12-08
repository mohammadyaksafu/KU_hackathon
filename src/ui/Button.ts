import Phaser from 'phaser';
import { GAME } from '@/config/game';
import { TXT, UI } from '@/config/ui';

export interface ButtonOptions {
  width?: number;
  height?: number;
  primary?: boolean;
  onClick: () => void;
}

/**
 * A rounded, labelled menu button with hover / press / selected states.
 *
 * Primary buttons use the teal action colour with dark ink text (high
 * contrast); secondary buttons are a calm slate. Both have a soft border and a
 * subtle lift on hover.
 */
export class Button extends Phaser.GameObjects.Container {
  private g: Phaser.GameObjects.Graphics;
  private labelText: Phaser.GameObjects.Text;
  private readonly boxW: number;
  private readonly boxH: number;
  private readonly radius = 12;
  private readonly isPrimary: boolean;
  private readonly faceFill: number;
  private readonly faceFillHover: number;

  constructor(scene: Phaser.Scene, x: number, y: number, label: string, options: ButtonOptions) {
    super(scene, x, y);

    this.boxW = options.width ?? 260;
    this.boxH = options.height ?? 50;
    this.isPrimary = options.primary ?? false;
    this.faceFill = this.isPrimary ? 0x2fae7d : UI.panelSoft;
    this.faceFillHover = this.isPrimary ? 0x3fd197 : 0x2a3c5c;

    this.g = scene.add.graphics();
    this.labelText = scene.add
      .text(0, 0, label, {
        fontFamily: GAME.FONT,
        fontSize: '18px',
        fontStyle: 'bold',
        color: this.isPrimary ? TXT.ink : TXT.heading,
      })
      .setOrigin(0.5);

    this.add([this.g, this.labelText]);
    this.setSize(this.boxW, this.boxH);
    this.setInteractive({
      hitArea: new Phaser.Geom.Rectangle(-this.boxW / 2, -this.boxH / 2, this.boxW, this.boxH),
      hitAreaCallback: Phaser.Geom.Rectangle.Contains,
      useHandCursor: true,
    });

    this.draw(this.faceFill, 0.25);

    this.on('pointerover', () => {
      this.draw(this.faceFillHover, 0.5);
      scene.tweens.add({ targets: this, scale: 1.04, duration: 90, ease: 'Sine.easeOut' });
    });
    this.on('pointerout', () => {
      this.draw(this.faceFill, 0.25);
      scene.tweens.add({ targets: this, scale: 1, duration: 90, ease: 'Sine.easeOut' });
    });
    this.on('pointerdown', () => {
      this.draw(this.faceFill, 0.25);
      options.onClick();
    });

    scene.add.existing(this);
  }

  private draw(fill: number, strokeAlpha: number): void {
    const x = -this.boxW / 2;
    const y = -this.boxH / 2;
    this.g.clear();
    // Soft drop shadow.
    this.g.fillStyle(UI.ink, 0.28);
    this.g.fillRoundedRect(x, y + 3, this.boxW, this.boxH, this.radius);
    // Face.
    this.g.fillStyle(fill, 1);
    this.g.fillRoundedRect(x, y, this.boxW, this.boxH, this.radius);
    // Border.
    this.g.lineStyle(2, this.isPrimary ? UI.teal : UI.white, strokeAlpha);
    this.g.strokeRoundedRect(x, y, this.boxW, this.boxH, this.radius);
  }

  setSelected(selected: boolean): void {
    this.draw(selected ? this.faceFillHover : this.faceFill, selected ? 0.6 : 0.25);
  }
}
