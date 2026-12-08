import { afterEach, describe, expect, it, vi } from 'vitest';
import { ask, askJson, askLines } from '@/ai/client';

/** A minimal OpenAI-style chat completion body. */
function completion(content: string): unknown {
  return { choices: [{ message: { content } }] };
}

function mockFetch(body: unknown, ok = true): void {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok, json: async () => body }));
}

afterEach(() => vi.unstubAllGlobals());

describe('ai client — happy path', () => {
  it('ask returns trimmed content on a 200', async () => {
    mockFetch(completion('  hello world  '));
    expect(await ask('hi')).toBe('hello world');
  });

  it('askLines splits lines and strips list markers / blanks', async () => {
    mockFetch(completion('- One\n* Two\n\n3. Three'));
    expect(await askLines('x')).toEqual(['One', 'Two', 'Three']);
  });

  it('askJson parses, strips ``` fences, and validates with the guard', async () => {
    mockFetch(completion('```json\n{"title":"hi"}\n```'));
    const guard = (v: unknown): v is { title: string } =>
      typeof (v as { title?: unknown })?.title === 'string';
    expect(await askJson('x', guard)).toEqual({ title: 'hi' });
  });
});

describe('ai client — fallback-ready (every failure yields null, never throws)', () => {
  it('ask returns null on a non-ok response', async () => {
    mockFetch({}, false);
    expect(await ask('hi')).toBeNull();
  });

  it('ask returns null when fetch rejects (offline / no key)', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network down')));
    expect(await ask('hi')).toBeNull();
  });

  it('ask returns null on empty content', async () => {
    mockFetch(completion('   '));
    expect(await ask('hi')).toBeNull();
  });

  it('askLines returns null on failure (so authored lines stay)', async () => {
    mockFetch({}, false);
    expect(await askLines('x')).toBeNull();
  });

  it('askJson returns null when the guard rejects the shape', async () => {
    mockFetch(completion('{"nope":1}'));
    const guard = (v: unknown): v is { title: string } =>
      typeof (v as { title?: unknown })?.title === 'string';
    expect(await askJson('x', guard)).toBeNull();
  });

  it('askJson returns null on invalid JSON', async () => {
    mockFetch(completion('definitely not json'));
    const guard = (v: unknown): v is { title: string } =>
      typeof (v as { title?: unknown })?.title === 'string';
    expect(await askJson('x', guard)).toBeNull();
  });
});
