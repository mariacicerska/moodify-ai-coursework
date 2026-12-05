import { describe, expect, it } from 'vitest';
import { MoodRequestSchema } from './mood-schema';

describe('MoodRequestSchema', () => {
  it('accepts a valid mood request', () => {
    const result = MoodRequestSchema.safeParse({
      mood: 'calm',
      genre: 'ambient',
      energy: 3,
      preferences: ['instrumental'],
    });

    expect(result.success).toBe(true);
  });

  it('rejects an empty mood', () => {
    const result = MoodRequestSchema.safeParse({
      mood: '',
      genre: 'ambient',
      energy: 3,
    });

    expect(result.success).toBe(false);
  });

  it('rejects energy outside the allowed range', () => {
    const result = MoodRequestSchema.safeParse({
      mood: 'happy',
      genre: 'pop',
      energy: 11,
    });

    expect(result.success).toBe(false);
  });

  it('uses an empty preferences array by default', () => {
    const result = MoodRequestSchema.safeParse({
      mood: 'relaxed',
      genre: 'jazz',
      energy: 2,
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.preferences).toEqual([]);
    }
  });
});