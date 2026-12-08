import Phaser from 'phaser';
import { GAME } from '@/config/game';

/**
 * One UI design system for every menu and overlay.
 *
 * The problem this solves: light menu text was being drawn straight onto the
 * bright sky/hills, so it washed out. The rule here is simple — text always
 * sits on a dark, slightly translucent surface (a `panel` or a `scrim`), and
 * uses the contrast-checked colours below. Change a value here and the whole
 * game's UI follows.
 */

/** Colours as 0xRRGGBB numbers, for Phaser shapes (rectangles, graphics). */
export const UI = {
  panel: 0x121d31, // standard surface behind content
  panelDeep: 0x0b1322, // darker surface (HUD bar, deep overlays)
  panelSoft: 0x1d2a44, // raised surface (selected card)
  cardIdle: 0x16233a,
  cardActive: 0x243a5e,
  gold: 0xffce5a, // highlights, coins, primary CTA text
  teal: 0x56e0b0, // positive actions, success
  violet: 0x9a8cff, // accent
  red: 0xff8aa0, // danger, game over
  white: 0xffffff,
  ink: 0x0a1120, // near-black, for scrims and strokes
} as const;

/** The same intent as hex strings, for Phaser Text `color`/`stroke`. */
export const TXT = {
  heading: '#f5f8ff',
  body: '#e3ebfb',
  muted: '#aebbd6',
  faint: '#8191b0',
  gold: '#ffce5a',
  teal: '#72f0c8',
  violet: '#b3a8ff',
  red: '#ff9fb2',
  ink: '#0a1120',
} as const;

export interface PanelOptions {
  radius?: number;
  fill?: number;
  alpha?: number;
  stroke?: number;
  strokeAlpha?: number;
  depth?: number;
  scrollFactor?: number;
}

/**
 * A rounded, translucent surface centred on (cx, cy). Drawn with Graphics so
 * the corners are soft. Returns the Graphics so the caller can tween it.
 */
export function panel(
  scene: Phaser.Scene,
  cx: number,
  cy: number,
  w: number,
  h: number,
  opts: PanelOptions = {},
): Phaser.GameObjects.Graphics {
  const radius = opts.radius ?? 18;
  const x = cx - w / 2;
  const y = cy - h / 2;

  const g = scene.add.graphics();
  g.fillStyle(opts.fill ?? UI.panel, opts.alpha ?? 0.88);
  g.fillRoundedRect(x, y, w, h, radius);
  g.lineStyle(1.5, opts.stroke ?? UI.white, opts.strokeAlpha ?? 0.1);
  g.strokeRoundedRect(x, y, w, h, radius);

  if (opts.depth !== undefined) g.setDepth(opts.depth);
  if (opts.scrollFactor !== undefined) g.setScrollFactor(opts.scrollFactor);
  return g;
}

/**
 * A full-screen dark wash that calms a busy background so text reads cleanly.
 * Add it right after the background and before any text.
 */
export function scrim(
  scene: Phaser.Scene,
  alpha = 0.4,
  depth = -10,
): Phaser.GameObjects.Rectangle {
  return scene.add
    .rectangle(0, 0, GAME.WIDTH, GAME.HEIGHT, UI.ink, alpha)
    .setOrigin(0)
    .setScrollFactor(0)
    .setDepth(depth);
}
