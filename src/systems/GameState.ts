import { bus } from '@/core/EventBus';

/**
 * Run state that must survive a scene restart: lives, coins, score.
 *
 * Kept as a module singleton on purpose — restarting the GameScene (death,
 * retry) should not wipe the run.
 */
class GameState {
  lives = 3;
  /** Coins collected across the whole run (shown in the HUD). */
  coins = 0;
  score = 0;
  /** Rare Data Shards collected across the whole run. */
  shards = 0;
  /** Coins collected in the current level (saved as the level best). */
  levelCoins = 0;
  currentLevelId = '';
  /** Deaths per level this run — drives the adaptive AI hint. Survives restarts. */
  private deaths: Record<string, number> = {};
  /** Stomp-combo state: consecutive stomps inside a time window stack a multiplier. */
  private comboCount = 0;
  private comboExpires = 0;

  startRun(levelId: string): void {
    this.lives = 3;
    this.coins = 0;
    this.score = 0;
    this.shards = 0;
    this.deaths = {};
    this.startLevel(levelId);
  }

  /** Entering a new level keeps lives/score, resets per-level counters. */
  startLevel(levelId: string): void {
    this.currentLevelId = levelId;
    this.levelCoins = 0;
    this.resetCombo();
  }

  addCoin(): void {
    this.coins += 1;
    this.levelCoins += 1;
    this.addScore(10);
    bus.emit('coins:changed', { coins: this.coins });
  }

  /** Collect a Data Shard: a big score bump worth chasing. */
  addShard(): void {
    this.shards += 1;
    this.addScore(250);
    bus.emit('shards:changed', { shards: this.shards });
  }

  /**
   * Register a stomp and advance the combo. Chaining stomps within the window
   * stacks a score multiplier (x2, x3…). Returns the current combo count.
   */
  bumpCombo(now: number, windowMs = 1600): number {
    this.comboCount = now <= this.comboExpires ? this.comboCount + 1 : 1;
    this.comboExpires = now + windowMs;
    return this.comboCount;
  }

  resetCombo(): void {
    this.comboCount = 0;
    this.comboExpires = 0;
  }

  addScore(points: number): void {
    this.score += points;
    bus.emit('score:changed', { score: this.score });
  }

  /** Returns true when the player still has lives left. */
  loseLife(): boolean {
    this.lives = Math.max(0, this.lives - 1);
    bus.emit('lives:changed', { lives: this.lives });
    return this.lives > 0;
  }

  /** Record a death on a level and return the new total for that level. */
  noteDeath(levelId: string): number {
    this.deaths[levelId] = (this.deaths[levelId] ?? 0) + 1;
    return this.deaths[levelId];
  }

  /** How many times the player has died on this level this run. */
  deathsOn(levelId: string): number {
    return this.deaths[levelId] ?? 0;
  }

  reset(): void {
    this.lives = 3;
    this.coins = 0;
    this.score = 0;
    this.shards = 0;
    this.levelCoins = 0;
    this.currentLevelId = '';
    this.deaths = {};
    this.resetCombo();
  }
}

export const gameState = new GameState();
