import { describe, expect, it } from 'vitest';
import { WORLDS, getLevel, nextLevel } from '@/levels/worlds';
import { validateLevel } from '@/utils/validateLevel';

/**
 * Guards the shipped level roster: enough levels for the brief, each one
 * structurally valid, unique ids, and the custom Glitchling actually used in the
 * new levels.
 */
describe('world content', () => {
  const levels = WORLDS.flatMap((world) => world.levels);

  it('ships at least four levels', () => {
    expect(levels.length).toBeGreaterThanOrEqual(4);
  });

  it('every bundled level is structurally valid', () => {
    for (const level of levels) {
      const { errors } = validateLevel(level, level.id);
      expect(errors).toEqual([]);
    }
  });

  it('has unique level ids', () => {
    const ids = levels.map((level) => level.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('uses the custom enemies and shards in the new levels', () => {
    for (const id of ['1-3', '1-4']) {
      const level = getLevel(id);
      expect(level, `level ${id} should exist`).toBeDefined();
      const types = (level?.objects ?? []).map((object) => object.type);
      expect(types).toContain('enemy.glitchling');
      expect(types).toContain('enemy.seeker');
      expect(types).toContain('shard');
      expect(types).toContain('goal');
    }
  });

  it('every level offers at least one Data Shard', () => {
    for (const level of levels) {
      const types = (level.objects ?? []).map((object) => object.type);
      expect(types, `level ${level.id} should have a shard`).toContain('shard');
    }
  });

  it('links the levels in order', () => {
    expect(nextLevel('1-1')?.id).toBe('1-2');
    expect(nextLevel('1-2')?.id).toBe('1-3');
    expect(nextLevel('1-3')?.id).toBe('1-4');
  });
});
