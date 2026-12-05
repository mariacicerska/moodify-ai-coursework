
import { z } from 'zod';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { MODELS } from './models';
import { MoodRequestSchema } from './mood-request';
import { MoodAnalysisSchema } from './mood-analysis';

const OllamaAnalysisSchema = z.object({
  mood: z.string().min(1),
  genre: z.string().min(1),
  energy: z.enum(['low', 'medium', 'high']),
  message: z.string().default(''),
});

const McpTextContentSchema = z.object({
  type: z.literal('text'),
  text: z.string(),
});

const MusicRecommendationsSchema = z.array(
  z.object({
    title: z.string(),
    artist: z.string(),
    mood: z.string(),
    genre: z.string(),
    energy: z.enum(['low', 'medium', 'high']),
  }),
);

async function searchMusicWithMcp(input: {
  mood: string;
  genre: string;
  energy: 'low' | 'medium' | 'high';
  limit: number;
}) {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: ['node_modules/tsx/dist/cli.mjs', 'src/mcp-server.ts'],
  });

  const client = new Client({
    name: 'moodify-agent',
    version: '1.0.0',
  });

  try {
    await client.connect(transport);

    const result = await client.callTool({
      name: 'search_music',
      arguments: input,
    });

    if (result.isError) {
      throw new Error('MCP music search failed');
    }

    const content = z.array(z.unknown()).parse(result.content);
    const textContent = content
      .map((item) => McpTextContentSchema.safeParse(item))
      .find((item) => item.success);

    if (!textContent?.success) {
      throw new Error('MCP returned no music recommendations');
    }

    const recommendations: unknown = JSON.parse(textContent.data.text);

    return MusicRecommendationsSchema.parse(recommendations);
  } finally {
    await client.close();
  }
}

export async function runMoodAgent(input: unknown) {
  const request = MoodRequestSchema.parse(input);
  const model = MODELS.local;

  if (!model.baseUrl) {
    throw new Error('Ollama base URL is not configured');
  }

  let response: Response;

  try {
    response = await fetch(
      `${model.baseUrl.replace(/\/$/, '')}/api/chat`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(60_000),
        body: JSON.stringify({
          model: model.id,
          messages: [
            {
              role: 'system',
              content: [
                'You are Moodify AI.',
                'Analyze the emotional mood described by the user.',
                'Choose a suitable music genre and energy level.',
                'Return only valid JSON with keys: mood, genre, energy, message.',
                'Energy must be low, medium, or high.',
                'Write the message in the same language as the user.',
                'Do not include markdown or reasoning.',
              ].join(' '),
            },
            {
              role: 'user',
              content: [
                `Description: ${request.text}`,
                request.preferredGenre
                  ? `Preferred genre: ${request.preferredGenre}`
                  : '',
              ].filter(Boolean).join('\n'),
            },
          ],
          format: 'json',
          stream: false,
          think: false,
          keep_alive: '5m',
          options: {
            temperature: 0.2,
            num_predict: 128,
          },
        }),
      },
    );
  } catch (error) {
    if (error instanceof Error && error.name === 'TimeoutError') {
      throw new Error('Ollama response timed out after 60 seconds');
    }
    throw error;
  }

  if (!response.ok) {
    throw new Error(`Ollama request failed: ${response.status}`);
  }

  const rawResponse: unknown = await response.json();

  const responseSchema = z.object({
    message: z.object({
      content: z.string(),
    }),
  });

  const parsedResponse = responseSchema.parse(rawResponse);
  const rawAnalysis: unknown = JSON.parse(parsedResponse.message.content);
  const parsedAnalysis = OllamaAnalysisSchema.parse(rawAnalysis);

  const analysis = MoodAnalysisSchema.parse({
    mood: parsedAnalysis.mood,
    genre: request.preferredGenre || parsedAnalysis.genre,
    energy: parsedAnalysis.energy,
    description: request.text,
  });

  const recommendations = await searchMusicWithMcp({
    mood: analysis.mood,
    genre: analysis.genre,
    energy: analysis.energy,
    limit: 3,
  });

  return {
    analysis,
    recommendations,
    message: parsedAnalysis.message,
  };
}
