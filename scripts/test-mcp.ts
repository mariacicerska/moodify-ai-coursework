
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

async function main() {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: ['node_modules/tsx/dist/cli.mjs', 'src/mcp-server.ts'],
  });

  const client = new Client({
    name: 'moodify-test-client',
    version: '1.0.0',
  });

  try {
    await client.connect(transport);

    const tools = await client.listTools();
    console.log('Available MCP tools:', tools.tools.map((tool) => tool.name));

    const result = await client.callTool({
      name: 'search_music',
      arguments: {
        mood: 'happy',
        energy: 'high',
        limit: 3,
      },
    });

    console.log('Music search result:');
    console.log(JSON.stringify(result, null, 2));
  } finally {
    await client.close();
  }
}

main().catch((error) => {
  console.error('MCP test failed:', error);
  process.exitCode = 1;
});
