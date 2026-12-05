
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { searchMusic } from './music-tool';

const server = new McpServer({
  name: 'moodify-music-server',
  version: '1.0.0',
});

server.registerTool(
  'search_music',
  {
    title: 'Search Music',
    description:
      'Find music recommendations based on mood, genre and energy.',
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
          type: 'text',
          text: JSON.stringify(recommendations, null, 2),
        },
      ],
    };
  },
);

async function main() {
  const transport = new StdioServerTransport();

  await server.connect(transport);
}

main().catch((error) => {
  console.error('MCP server error:', error);
  process.exit(1);
});
