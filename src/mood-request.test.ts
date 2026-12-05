import { describe, expect, it } from 'vitest';
import { MoodRequestSchema } from './mood-request';

describe('MoodRequestSchema', () => {
  it('accepts a valid mood request', () => {
    const result = MoodRequestSchema.safeParse({
      text: 'I feel tired and want relaxing music',
      preferredGenre: 'ambient',
    });

    expect(result.success).toBe(true);
  });

  it('accepts a request without preferred genre', () => {
    const result = MoodRequestSchema.safeParse({
      text: 'I feel happy',
    });

    expect(result.success).toBe(true);
  });

  it('rejects an empty description', () => {
    const result = MoodRequestSchema.safeParse({
      text: '   ',
    });

    expect(result.success).toBe(false);
  });
});