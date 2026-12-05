
import { afterEach, describe, expect, it, vi } from 'vitest';
import { runMoodAgent } from './ollama-agent';

function ollamaResponse(content: string) {
  return new Response(
    JSON.stringify({
      message: {
        role: 'assistant',
        content,
      },
    }),
    {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    },
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('runMoodAgent', () => {
  it('analyzes mood and returns music recommendations', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      ollamaResponse(
        JSON.stringify({
          mood: 'relaxed',
          genre: 'ambient',
          energy: 'low',
          message: 'Рекомендую спокійну музику для відпочинку.',
        }),
      ),
    );

    vi.stubGlobal('fetch', fetchMock);

    const result = await runMoodAgent({
      text: 'I feel stressed and want to relax.',
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result.analysis.mood).toBe('relaxed');
    expect(result.analysis.genre).toBe('ambient');
    expect(result.recommendations.length).toBeGreaterThan(0);
    expect(result.recommendations[0]?.title).toBe('Weightless');
    expect(result.message).toContain('музику');
  });

  it('rejects an empty mood description', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    await expect(
      runMoodAgent({ text: '   ' }),
    ).rejects.toThrow();

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects an invalid model response', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      ollamaResponse('not valid json'),
    );

    vi.stubGlobal('fetch', fetchMock);

    await expect(
      runMoodAgent({ text: 'I feel happy.' }),
    ).rejects.toThrow();
  });
});
