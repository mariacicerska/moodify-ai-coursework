
import { describe, expect, it } from 'vitest';
import {
  MusicSearchInputSchema,
  searchMusic,
  searchMusicTool,
} from './music-tool';

describe('MusicSearchInputSchema', () => {
  it('accepts valid search parameters', () => {
    const result = MusicSearchInputSchema.safeParse({
      mood: 'relaxed',
      genre: 'ambient',
      energy: 'low',
      limit: 5,
    });

    expect(result.success).toBe(true);
  });

  it('uses the default limit', () => {
    const result = MusicSearchInputSchema.safeParse({
      mood: 'happy',
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.limit).toBe(3);
    }
  });

  it('rejects an invalid energy value', () => {
    const result = MusicSearchInputSchema.safeParse({
      mood: 'happy',
      energy: 'extreme',
    });

    expect(result.success).toBe(false);
  });

  it('defines the search_music tool', () => {
    expect(searchMusicTool.name).toBe('search_music');
    expect(searchMusicTool.inputSchema).toBe(MusicSearchInputSchema);
  });
});

describe('searchMusic', () => {
  it('finds tracks by mood', () => {
    const result = searchMusic({ mood: 'relaxed' });

    expect(result).toHaveLength(3);
  });

  it('finds relaxed music when the requested mood is calm', () => {
    const result = searchMusic({
      mood: 'calm',
      genre: 'ambient',
      energy: 'low',
    });

    expect(result).toHaveLength(1);
    expect(result[0]?.title).toBe('Weightless');
  });

  it('filters tracks by genre and energy', () => {
    const result = searchMusic({
      mood: 'relaxed',
      genre: 'ambient',
      energy: 'low',
    });

    expect(result).toHaveLength(1);
    expect(result[0]?.title).toBe('Weightless');
  });

  it('returns an empty list when no tracks match', () => {
    const result = searchMusic({ mood: 'sad' });

    expect(result).toHaveLength(0);
  });
});
