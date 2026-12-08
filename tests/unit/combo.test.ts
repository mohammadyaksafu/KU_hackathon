import { afterEach, describe, expect, it } from 'vitest';
import { gameState } from '@/systems/GameState';

/**
 * The stomp-combo multiplier and the Data Shard economy are pure state logic, so
 * they are fully unit-testable without Phaser.
 */
describe('combo multiplier', () => {
  afterEach(() => gameState.reset());

  it('stacks for stomps inside the time window', () => {
    gameState.startRun('1-1');
    expect(gameState.bumpCombo(1000)).toBe(1);
    expect(gameState.bumpCombo(1500)).toBe(2); // within 1600ms
    expect(gameState.bumpCombo(2900)).toBe(3);
  });

  it('resets once the window lapses', () => {
    gameState.startRun('1-1');
    expect(gameState.bumpCombo(1000)).toBe(1);
    expect(gameState.bumpCombo(5000)).toBe(1); // gap larger than the window
  });

  it('resetCombo and startLevel both clear the chain', () => {
    gameState.startRun('1-1');
    gameState.bumpCombo(1000);
    gameState.resetCombo();
    expect(gameState.bumpCombo(1200)).toBe(1);

    gameState.bumpCombo(1300);
    gameState.startLevel('1-2');
    expect(gameState.bumpCombo(1400)).toBe(1);
  });
});

describe('data shards', () => {
  afterEach(() => gameState.reset());

  it('count up and award a premium score', () => {
    gameState.startRun('1-1');
    const before = gameState.score;
    gameState.addShard();
    gameState.addShard();
    expect(gameState.shards).toBe(2);
    expect(gameState.score).toBe(before + 500);
  });

  it('are cleared by startRun', () => {
    gameState.startRun('1-1');
    gameState.addShard();
    gameState.startRun('1-1');
    expect(gameState.shards).toBe(0);
  });
});
