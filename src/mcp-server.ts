
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createMoodifyMcpServer } from './mcp-factory';

async function main() {
  const server = createMoodifyMcpServer();
  const transport = new StdioServerTransport();

  await server.connect(transport);
}

main().catch((error) => {
  console.error('MCP server error:', error);
  process.exit(1);
});
