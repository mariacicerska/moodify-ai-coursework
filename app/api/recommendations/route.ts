
import { NextRequest } from 'next/server';
import { ZodError } from 'zod';

import { MoodRequestSchema } from '../../../src/mood-request';
import { runMoodAgent } from '../../../src/ollama-agent';

export const runtime = 'nodejs';
export const maxDuration = 60;

const MAX_REQUEST_SIZE = 10_000;

export async function POST(request: NextRequest): Promise<Response> {
  if (!request.headers.get('content-type')?.includes('application/json')) {
    return Response.json(
      { error: 'Content-Type must be application/json' },
      { status: 415 },
    );
  }

  const contentLength = Number(request.headers.get('content-length') || 0);

  if (contentLength > MAX_REQUEST_SIZE) {
    return Response.json(
      { error: 'Request body is too large' },
      { status: 413 },
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: 'Invalid request body. Expected JSON.' },
      { status: 400 },
    );
  }

  const validation = MoodRequestSchema.safeParse(body);

  if (!validation.success) {
    return Response.json(
      {
        error: 'Invalid mood request',
        details: validation.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      },
      { status: 400 },
    );
  }

  try {
    const result = await runMoodAgent(validation.data);

    return Response.json(
      {
        success: true,
        ...result,
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'no-store',
        },
      },
    );
  } catch (error) {
    if (error instanceof ZodError) {
      return Response.json(
        {
          error: 'Invalid AI response',
          details: error.issues.map((issue) => ({
            field: issue.path.join('.'),
            message: issue.message,
          })),
        },
        { status: 502 },
      );
    }

    const message =
      error instanceof Error ? error.message : 'Unknown agent error';

    console.error('Moodify AI API error:', message);

    return Response.json(
      {
        success: false,
        error: 'Moodify AI agent failed',
        details: message,
      },
      { status: 502 },
    );
  }
}
