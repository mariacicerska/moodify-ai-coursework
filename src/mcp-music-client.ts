
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { searchMusic } from './music-tool';

const MusicSearchInputSchema = z.object({
  mood: z.string().min(1),
  genre: z.string().optional(),
  energy: z.enum(['low', 'medium', 'high']).optional(),
  limit: z.number().int().min(1).max(10).default(3),
});

type MusicSearchInput = z.input<typeof MusicSearchInputSchema>;

const McpResultSchema = z.object({
  content: z.array(
    z.object({
      type: z.string(),
      text: z.string().optional(),
    }),
  ),
  isError: z.boolean().optional(),
});

export async function searchMusicViaMcp(input: MusicSearchInput) {
  const validatedInput = MusicSearchInputSchema.parse(input);

  const server = new McpServer({
    name: 'moodify-music-server',
    version: '1.0.0',
  });

  server.registerTool(
    'search_music',
    {
      title: 'Search Music',
      description: 'Find music based on mood, genre and energy.',
      inputSchema: {
        mood: z.string().min(1),
        genre: z.string().optional(),
        energy: z.enum(['low', 'medium', 'high']).optional(),
        limit: z.number().int().min(1).max(10).default(3),
      },
    },
    async ({ mood, genre, energy, limit }) => {
      const recommendations = searchMusic({
        mood,
        genre,
        energy,
        limit,
      });

      return {
        content: [
          {
            type: 'text' as const,
            text: JSON.stringify(recommendations),
          },
        ],
      };
    },
  );

  const client = new Client({
    name: 'moodify-agent',
    version: '1.0.0',
  });

  const [clientTransport, serverTransport] =
    InMemoryTransport.createLinkedPair();

  try {
    await Promise.all([
      server.connect(serverTransport),
      client.connect(clientTransport),
    ]);

    const rawResult: unknown = await client.callTool({
      name: 'search_music',
      arguments: validatedInput,
    });

    const validation = McpResultSchema.safeParse(rawResult);

    if (!validation.success) {
      throw new Error('MCP returned an invalid response structure');
    }

    const result = validation.data;

    if (result.isError) {
      throw new Error('MCP music search failed');
    }

    const textContent = result.content.find(
      (item) => item.type === 'text' && typeof item.text === 'string',
    );

    if (!textContent?.text) {
      throw new Error('MCP returned an empty response');
    }

    try {
      return JSON.parse(textContent.text);
    } catch {
      throw new Error('MCP returned invalid JSON');
    }
  } finally {
    await Promise.allSettled([
      client.close(),
      server.close(),
    ]);
  }
}
