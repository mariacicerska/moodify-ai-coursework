
import { describe, expect, it } from 'vitest';
import { recommendMusic } from './mood-recommender';

describe('recommendMusic', () => {
  it('returns music recommendations for a valid mood analysis', () => {
    const result = recommendMusic({
      mood: 'relaxed',
      genre: 'ambient',
      energy: 'low',
      description: 'Music for relaxation',
    });

    expect(result.analysis.mood).toBe('relaxed');
    expect(result.recommendations.length).toBeGreaterThan(0);
    expect(
      result.recommendations.some(
        (track) => track.title === 'Weightless',
      ),
    ).toBe(true);
  });

  it('rejects invalid mood analysis', () => {
    expect(() =>
      recommendMusic({
        mood: 'happy',
        genre: 'pop',
        energy: 'extreme',
        description: 'Energetic music',
      }),
    ).toThrow();
  });
});
