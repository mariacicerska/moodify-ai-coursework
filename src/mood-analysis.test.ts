import { describe, expect, it } from 'vitest';
import { MoodAnalysisSchema } from './mood-analysis';

describe('MoodAnalysisSchema', () => {
  it('accepts valid mood analysis', () => {
    const result = MoodAnalysisSchema.safeParse({
      mood: 'calm',
      genre: 'ambient',
      energy: 'low',
      description: 'Music for relaxation',
    });

    expect(result.success).toBe(true);
  });

  it('rejects invalid energy', () => {
    const result = MoodAnalysisSchema.safeParse({
      mood: 'happy',
      genre: 'pop',
      energy: 'very high',
      description: 'Energetic music',
    });

    expect(result.success).toBe(false);
  });

  it('rejects missing mood', () => {
    const result = MoodAnalysisSchema.safeParse({
      genre: 'jazz',
      energy: 'medium',
      description: 'Music for focus',
    });

    expect(result.success).toBe(false);
  });
});