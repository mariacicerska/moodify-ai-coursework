
import { NextRequest } from 'next/server';
import { MoodRequestSchema } from '../../../src/mood-request';
import { runMoodAgent } from '../../../src/ollama-agent';

export async function POST(request: NextRequest): Promise<Response> {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: 'Invalid request body' },
      { status: 400 },
    );
  }

  const validation = MoodRequestSchema.safeParse(body);

  if (!validation.success) {
    return Response.json(
      {
        error: 'Invalid mood request',
        details: validation.error.issues,
      },
      { status: 400 },
    );
  }

  try {
    const result = await runMoodAgent(validation.data);

    return Response.json(result, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unknown agent error';

    return Response.json(
      {
        error: 'Moodify AI agent failed',
        details: message,
      },
      { status: 502 },
    );
  }
}

