
import { describe, expect, it } from 'vitest';
import { searchMusic } from './music-tool';

describe('searchMusic', () => {
  it('finds tracks by exact mood', () => {
    const result = searchMusic({
      mood: 'happy',
      limit: 3,
    });

    expect(result.length).toBeGreaterThan(0);
    expect(result.every((track) => track.mood === 'happy')).toBe(true);
  });

  it('finds tracks using mood aliases', () => {
    const result = searchMusic({
      mood: 'relaxed',
      limit: 3,
    });

    expect(result.length).toBeGreaterThan(0);
    expect(
      result.every((track) =>
        ['relaxed', 'calm'].includes(track.mood),
      ),
    ).toBe(true);
  });

  it('ranks tracks by mood, genre and energy', () => {
    const result = searchMusic({
      mood: 'happy',
      genre: 'pop',
      energy: 'high',
      limit: 3,
    });

    expect(result.length).toBeGreaterThan(0);

    const firstTrack = result[0];

    expect(firstTrack).toBeDefined();
    expect(firstTrack?.mood).toBe('happy');
    expect(firstTrack?.genre).toBe('pop');
    expect(firstTrack?.energy).toBe('high');
  });

  it('returns fallback tracks when exact genre matches are unavailable', () => {
    const result = searchMusic({
      mood: 'happy',
      genre: 'classical',
      energy: 'high',
      limit: 3,
    });

    expect(result.length).toBeGreaterThan(0);

    const firstTrack = result[0];

    expect(firstTrack).toBeDefined();
    expect(firstTrack?.mood).toBe('happy');
  });

  it('supports genre aliases', () => {
    const result = searchMusic({
      mood: 'relaxed',
      genre: 'chill',
      limit: 3,
    });

    expect(result.length).toBeGreaterThan(0);
  });

  it('respects the requested result limit', () => {
    const result = searchMusic({
      mood: 'relaxed',
      limit: 1,
    });

    expect(result).toHaveLength(1);
  });

  it('returns an empty array when no relevant tracks exist', () => {
    const result = searchMusic({
      mood: 'unknown-mood',
      limit: 3,
    });

    expect(result).toEqual([]);
  });

  it('rejects an empty mood', () => {
    expect(() =>
      searchMusic({
        mood: '',
      }),
    ).toThrow();
  });

  it('rejects an invalid energy value', () => {
    expect(() =>
      searchMusic({
        mood: 'happy',
        energy: 'extreme' as 'high',
      }),
    ).toThrow();
  });

  it('rejects a limit greater than 10', () => {
    expect(() =>
      searchMusic({
        mood: 'happy',
        limit: 11,
      }),
    ).toThrow();
  });
});
