import Phaser from 'phaser';
import { GAME, SCENES } from '@/config/game';
import { resolveTheme } from '@/config/theme';
import { panel, scrim, TXT, UI } from '@/config/ui';
import { createBackground } from '@/core/background';
import { WORLDS, type World } from '@/levels/worlds';
import { save } from '@/systems/SaveManager';
import { gameState } from '@/systems/GameState';
import type { LevelDef } from '@/types';

interface Card {
  level: LevelDef;
  container: Phaser.GameObjects.Container;
  redraw: (active: boolean) => void;
  worldIndex: number;
  localIndex: number;
  rowY: number;
  locked: boolean;
}

const CARD_W = 230;
const CARD_H = 168;
const CARD_GAP = 34;
const STEP = CARD_W + CARD_GAP;

/**
 * Level select — a sliding carousel. Each world is a horizontal strip; the
 * focused level sits centre-stage with its neighbours peeking in on either side,
 * so the list scales to any number of levels without crowding. Drive it with the
 * arrow keys, the on-screen ‹ › arrows, mouse/touch, or the slider at the bottom.
 */
export class LevelSelectScene extends Phaser.Scene {
  private cards: Card[] = [];
  private selected = 0;
  /** The centred local index for each world's strip. */
  private worldScroll: number[] = [];

  private slider!: Phaser.GameObjects.Graphics;
  private sliderGeo = { x0: 0, w: 0, y: 0 };

  constructor() {
    super(SCENES.LEVEL_SELECT);
  }

  create(): void {
    this.cards = [];
    this.selected = 0;
    this.worldScroll = WORLDS.map(() => 0);

    const theme = resolveTheme('meadow');
    createBackground(this, theme, GAME.WIDTH);
    scrim(this, 0.46);

    panel(this, GAME.WIDTH / 2, 86, 440, 96, { radius: 22, alpha: 0.6 });

    this.add
      .text(GAME.WIDTH / 2, 64, 'CHOOSE A LEVEL', {
        fontFamily: GAME.FONT,
        fontSize: '40px',
        fontStyle: 'bold',
        color: TXT.heading,
        stroke: TXT.ink,
        strokeThickness: 8,
      })
      .setOrigin(0.5)
      .setLetterSpacing(2);

    this.add
      .text(GAME.WIDTH / 2, 106, 'Beat a level to unlock the next one', {
        fontFamily: GAME.FONT,
        fontSize: '15px',
        color: TXT.muted,
      })
      .setOrigin(0.5);

    WORLDS.forEach((world, worldIndex) => {
      const rowY = 168 + worldIndex * 210 + 108;
      this.add
        .text(GAME.WIDTH / 2, 168 + worldIndex * 210, world.name.toUpperCase(), {
          fontFamily: GAME.MONO,
          fontSize: '13px',
          color: TXT.gold,
        })
        .setOrigin(0.5)
        .setLetterSpacing(2);

      world.levels.forEach((level, localIndex) => {
        this.createCard(world, level, worldIndex, localIndex, rowY);
      });
    });

    this.buildArrows();
    this.buildSlider();

    panel(this, GAME.WIDTH / 2, GAME.HEIGHT - 34, 820, 36, { radius: 18, alpha: 0.82 });
    this.add
      .text(
        GAME.WIDTH / 2,
        GAME.HEIGHT - 34,
        '← →  select     ENTER  play     1-9  quick play     drag the slider ↓     U  unlock     ESC  back',
        { fontFamily: GAME.MONO, fontSize: '13px', color: TXT.body },
      )
      .setOrigin(0.5);

    this.layout(false);
    this.select(0);

    this.input.keyboard?.on('keydown-LEFT', () => this.move(-1));
    this.input.keyboard?.on('keydown-RIGHT', () => this.move(1));
    this.input.keyboard?.on('keydown-ENTER', () => this.startSelected());
    this.input.keyboard?.on('keydown-SPACE', () => this.startSelected());
    this.input.keyboard?.on('keydown-U', () => {
      save.unlockAll(WORLDS.flatMap((w) => w.levels.map((l) => l.id)));
      this.scene.restart();
    });
    this.input.keyboard?.on('keydown-ESC', () => this.scene.start(SCENES.TITLE));
    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
      const match = /^Digit([1-9])$/.exec(event.code);
      if (!match) return;
      const index = Number(match[1]) - 1;
      if (index < this.cards.length) {
        this.select(index);
        this.startSelected();
      }
    });
  }

  private createCard(
    world: World,
    level: LevelDef,
    worldIndex: number,
    localIndex: number,
    rowY: number,
  ): void {
    const unlocked = save.isUnlocked(level.id);

    const g = this.add.graphics();
    const radius = 16;
    const redraw = (active: boolean): void => {
      const left = -CARD_W / 2;
      const top = -CARD_H / 2;
      g.clear();
      g.fillStyle(UI.ink, 0.32);
      g.fillRoundedRect(left, top + 5, CARD_W, CARD_H, radius);
      g.fillStyle(active ? UI.cardActive : UI.cardIdle, 0.96);
      g.fillRoundedRect(left, top, CARD_W, CARD_H, radius);
      g.lineStyle(active ? 3 : 1.5, active ? UI.gold : UI.white, active ? 1 : 0.14);
      g.strokeRoundedRect(left, top, CARD_W, CARD_H, radius);
    };
    redraw(false);

    const number = this.add
      .text(0, -CARD_H / 2 + 10, level.id, {
        fontFamily: GAME.MONO,
        fontSize: '13px',
        color: TXT.gold,
      })
      .setOrigin(0.5, 0);

    const name = this.add
      .text(0, -22, level.name, {
        fontFamily: GAME.FONT,
        fontSize: '22px',
        fontStyle: 'bold',
        color: unlocked ? TXT.heading : TXT.faint,
        align: 'center',
        wordWrap: { width: CARD_W - 30 },
      })
      .setOrigin(0.5);

    const best = save.bestFor(level.id);
    const stats = this.add
      .text(0, 34, best ? `best  ${best.coins} coins  ·  ${best.score} pts` : 'not played yet', {
        fontFamily: GAME.MONO,
        fontSize: '12px',
        color: TXT.muted,
        align: 'center',
      })
      .setOrigin(0.5);

    const badge = this.add
      .text(0, CARD_H / 2 - 28, unlocked ? '▶  PLAY' : '🔒  LOCKED', {
        fontFamily: GAME.FONT,
        fontSize: '14px',
        fontStyle: 'bold',
        color: unlocked ? TXT.teal : TXT.red,
      })
      .setOrigin(0.5);

    const container = this.add.container(GAME.WIDTH / 2 + localIndex * STEP, rowY, [
      g,
      number,
      name,
      stats,
      badge,
    ]);
    container.setSize(CARD_W, CARD_H);
    container.setInteractive({
      hitArea: new Phaser.Geom.Rectangle(-CARD_W / 2, -CARD_H / 2, CARD_W, CARD_H),
      hitAreaCallback: Phaser.Geom.Rectangle.Contains,
      useHandCursor: true,
    });

    const cardIndex = this.cards.length;
    container.on('pointerover', () => this.select(cardIndex));
    container.on('pointerdown', () => {
      this.select(cardIndex);
      this.startSelected();
    });

    this.cards.push({ level, container, redraw, worldIndex, localIndex, rowY, locked: !unlocked });
  }

  /** Clickable ‹ › arrows flanking the strip, for mouse/touch players. */
  private buildArrows(): void {
    const rowY = 168 + 108;
    const make = (x: number, glyph: string, delta: number) => {
      this.add
        .text(x, rowY, glyph, {
          fontFamily: GAME.FONT,
          fontSize: '46px',
          fontStyle: 'bold',
          color: TXT.heading,
        })
        .setOrigin(0.5)
        .setDepth(60)
        .setShadow(0, 3, '#00000088', 6)
        .setInteractive({ useHandCursor: true })
        .on('pointerover', function (this: Phaser.GameObjects.Text) {
          this.setColor(TXT.gold);
        })
        .on('pointerout', function (this: Phaser.GameObjects.Text) {
          this.setColor(TXT.heading);
        })
        .on('pointerdown', () => this.move(delta));
    };
    make(44, '‹', -1);
    make(GAME.WIDTH - 44, '›', 1);
  }

  /** A draggable scrollbar under the strip that scrubs through every level. */
  private buildSlider(): void {
    const w = 440;
    const x0 = GAME.WIDTH / 2 - w / 2;
    const y = GAME.HEIGHT - 78;
    this.sliderGeo = { x0, w, y };

    this.slider = this.add.graphics().setDepth(60);

    const zone = this.add
      .rectangle(GAME.WIDTH / 2, y, w + 24, 30, 0x000000, 0)
      .setDepth(61)
      .setInteractive({ useHandCursor: true });

    const scrub = (pointer: Phaser.Input.Pointer) => this.scrubTo(pointer.x);
    zone.on('pointerdown', scrub);
    zone.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (pointer.isDown) scrub(pointer);
    });

    this.drawSlider();
  }

  private drawSlider(): void {
    const { x0, w, y } = this.sliderGeo;
    const n = this.cards.length;
    const g = this.slider;
    g.clear();
    if (n <= 1) return;

    // Track.
    g.fillStyle(UI.panelSoft, 0.9);
    g.fillRoundedRect(x0, y - 5, w, 10, 5);
    g.lineStyle(1, UI.white, 0.12);
    g.strokeRoundedRect(x0, y - 5, w, 10, 5);

    // Thumb.
    const thumbW = Math.max(44, w / n);
    const thumbX = x0 + (this.selected / (n - 1)) * (w - thumbW);
    g.fillStyle(UI.gold, 1);
    g.fillRoundedRect(thumbX, y - 7, thumbW, 14, 7);
  }

  private scrubTo(px: number): void {
    const n = this.cards.length;
    if (n <= 1) return;
    const { x0, w } = this.sliderGeo;
    const t = Phaser.Math.Clamp((px - x0) / w, 0, 1);
    this.select(Math.round(t * (n - 1)));
  }

  /** Position/scale every card for the current scroll of its world. */
  private layout(animated: boolean): void {
    this.cards.forEach((card) => {
      const centre = this.worldScroll[card.worldIndex] ?? 0;
      const offset = card.localIndex - centre;
      const active = this.cards[this.selected] === card;
      const targetX = GAME.WIDTH / 2 + offset * STEP;
      const targetY = card.rowY - (active ? 10 : 0);
      const targetScale = active ? 1 : 0.86;
      const targetAlpha = Math.abs(offset) >= 2 ? 0.35 : active ? 1 : 0.7;

      card.container.setDepth(active ? 40 : 30 - Math.abs(offset));

      if (!animated) {
        card.container.setPosition(targetX, targetY).setScale(targetScale).setAlpha(targetAlpha);
        return;
      }
      this.tweens.add({
        targets: card.container,
        x: targetX,
        y: targetY,
        scale: targetScale,
        alpha: targetAlpha,
        duration: 180,
        ease: 'Cubic.easeOut',
      });
    });
  }

  private select(index: number): void {
    if (this.cards.length === 0) return;
    this.selected = (index + this.cards.length) % this.cards.length;
    const focused = this.cards[this.selected];
    this.worldScroll[focused.worldIndex] = focused.localIndex;

    this.cards.forEach((card, i) => card.redraw(i === this.selected));
    this.layout(true);
    this.drawSlider();
  }

  private move(delta: number): void {
    this.select(this.selected + delta);
  }

  private startSelected(): void {
    const card = this.cards[this.selected];
    if (!card) return;

    if (card.locked) {
      this.cameras.main.shake(120, 0.004);
      return;
    }

    gameState.startRun(card.level.id);
    this.scene.start(SCENES.GAME, { levelId: card.level.id });
  }
}
