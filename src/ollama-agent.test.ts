
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { runMoodAgent } from './ollama-agent';
import { searchMusicViaMcp } from './mcp-music-client';

vi.mock('./mcp-music-client', () => ({
  searchMusicViaMcp: vi.fn(),
}));

function geminiResponse(content: string) {
  return new Response(
    JSON.stringify({
      candidates: [
        {
          content: {
            parts: [{ text: content }],
          },
        },
      ],
    }),
    {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    },
  );
}

const mockRecommendations = [
  {
    title: 'Weightless',
    artist: 'Marconi Union',
    genre: 'ambient',
    energy: 'low',
  },
];

beforeEach(() => {
  vi.stubEnv('GEMINI_API_KEY', 'test-api-key');
  vi.stubEnv('GEMINI_MODEL', 'gemini-2.5-flash');

  vi.mocked(searchMusicViaMcp).mockResolvedValue(
    mockRecommendations,
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe('runMoodAgent', () => {
  it('analyzes mood and returns music recommendations through MCP', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      geminiResponse(
        JSON.stringify({
          mood: 'calm',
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

    expect(result.analysis.mood).toBe('calm');
    expect(result.analysis.genre).toBe('ambient');
    expect(result.analysis.energy).toBe('low');

    expect(searchMusicViaMcp).toHaveBeenCalledTimes(1);
    expect(searchMusicViaMcp).toHaveBeenCalledWith({
      mood: 'calm',
      genre: 'ambient',
      energy: 'low',
      limit: 3,
    });

    expect(result.recommendations).toEqual(mockRecommendations);
    expect(result.message).toContain('музику');
  });

  it('uses the preferred genre when provided', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      geminiResponse(
        JSON.stringify({
          mood: 'happy',
          genre: 'pop',
          energy: 'high',
          message: 'Час для енергійної музики!',
        }),
      ),
    );

    vi.stubGlobal('fetch', fetchMock);

    const result = await runMoodAgent({
      text: 'I feel happy.',
      preferredGenre: 'electronic',
    });

    expect(result.analysis.genre).toBe('electronic');

    expect(searchMusicViaMcp).toHaveBeenCalledWith({
      mood: 'happy',
      genre: 'electronic',
      energy: 'high',
      limit: 3,
    });
  });

  it('rejects an empty mood description', async () => {
    const fetchMock = vi.fn();

    vi.stubGlobal('fetch', fetchMock);

    await expect(
      runMoodAgent({ text: '   ' }),
    ).rejects.toThrow();

    expect(fetchMock).not.toHaveBeenCalled();
    expect(searchMusicViaMcp).not.toHaveBeenCalled();
  });

  it('rejects an invalid Gemini JSON response', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      geminiResponse('not valid json'),
    );

    vi.stubGlobal('fetch', fetchMock);

    await expect(
      runMoodAgent({ text: 'I feel happy.' }),
    ).rejects.toThrow();

    expect(searchMusicViaMcp).not.toHaveBeenCalled();
  });

  it('rejects an invalid mood returned by Gemini', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      geminiResponse(
        JSON.stringify({
          mood: 'relaxed',
          genre: 'ambient',
          energy: 'low',
          message: 'Спокійна музика для відпочинку.',
        }),
      ),
    );

    vi.stubGlobal('fetch', fetchMock);

    await expect(
      runMoodAgent({ text: 'I want to relax.' }),
    ).rejects.toThrow();

    expect(searchMusicViaMcp).not.toHaveBeenCalled();
  });

  it('handles Gemini API errors', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      new Response('API error', { status: 500 }),
    );

    vi.stubGlobal('fetch', fetchMock);

    await expect(
      runMoodAgent({ text: 'I feel happy.' }),
    ).rejects.toThrow('Gemini API request failed (500): API error');

    expect(searchMusicViaMcp).not.toHaveBeenCalled();
  });

  it('rejects requests when the Gemini API key is missing', async () => {
    vi.stubEnv('GEMINI_API_KEY', '');

    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    await expect(
      runMoodAgent({ text: 'I feel happy.' }),
    ).rejects.toThrow('Gemini API key is missing');

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('handles MCP music search errors', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      geminiResponse(
        JSON.stringify({
          mood: 'happy',
          genre: 'pop',
          energy: 'high',
          message: 'Чудовий настрій для музики!',
        }),
      ),
    );

    vi.stubGlobal('fetch', fetchMock);

    vi.mocked(searchMusicViaMcp).mockRejectedValueOnce(
      new Error('MCP connection failed'),
    );

    await expect(
      runMoodAgent({ text: 'I feel happy.' }),
    ).rejects.toThrow('MCP connection failed');
  });
});
