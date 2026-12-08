import { beforeEach, describe, expect, it } from 'vitest';
import { gameState } from '@/systems/GameState';

describe('GameState', () => {
  beforeEach(() => gameState.reset());

  it('startRun gives 3 lives and zeroes score/coins', () => {
    gameState.score = 500;
    gameState.coins = 9;
    gameState.lives = 1;
    gameState.startRun('1-1');

    expect(gameState.lives).toBe(3);
    expect(gameState.coins).toBe(0);
    expect(gameState.score).toBe(0);
    expect(gameState.currentLevelId).toBe('1-1');
  });

  it('addCoin bumps coins, levelCoins, and adds 10 to score', () => {
    gameState.startRun('1-1');
    gameState.addCoin();
    gameState.addCoin();

    expect(gameState.coins).toBe(2);
    expect(gameState.levelCoins).toBe(2);
    expect(gameState.score).toBe(20);
  });

  it('startLevel keeps run totals but resets per-level coins', () => {
    gameState.startRun('1-1');
    gameState.addCoin(); // score 10, coins 1, levelCoins 1
    gameState.lives = 2;

    gameState.startLevel('1-2');

    expect(gameState.lives).toBe(2); // carries between levels
    expect(gameState.score).toBe(10); // carries
    expect(gameState.coins).toBe(1); // run total carries
    expect(gameState.levelCoins).toBe(0); // per-level resets
    expect(gameState.currentLevelId).toBe('1-2');
  });

  it('loseLife floors at zero and reports whether lives remain', () => {
    gameState.startRun('1-1');
    expect(gameState.loseLife()).toBe(true); // 3 -> 2
    expect(gameState.loseLife()).toBe(true); // 2 -> 1
    expect(gameState.loseLife()).toBe(false); // 1 -> 0
    expect(gameState.lives).toBe(0);
    expect(gameState.loseLife()).toBe(false); // stays 0
    expect(gameState.lives).toBe(0);
  });

  it('counts deaths per level and keeps them across a level restart', () => {
    gameState.startRun('1-1');
    expect(gameState.noteDeath('1-1')).toBe(1);
    expect(gameState.noteDeath('1-1')).toBe(2);

    gameState.startLevel('1-1'); // dying restarts the level
    expect(gameState.deathsOn('1-1')).toBe(2); // must NOT be wiped
    expect(gameState.deathsOn('1-2')).toBe(0);
  });

  it('startRun clears death history', () => {
    gameState.noteDeath('1-1');
    gameState.startRun('1-1');
    expect(gameState.deathsOn('1-1')).toBe(0);
  });
});
