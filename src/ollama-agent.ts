
import { z } from 'zod';
import { mkdir, writeFile } from 'node:fs/promises';
import { searchMusicViaMcp } from './mcp-music-client';
import { MoodRequestSchema } from './mood-request';
import { MoodAnalysisSchema } from './mood-analysis';

const MAX_AGENT_STEPS = 2;

const MoodLabelSchema = z.enum([
  'happy',
  'sad',
  'stressed',
  'motivated',
  'calm',
  'tired',
  'anxious',
]);

const AnalysisResponseSchema = z.object({
  mood: MoodLabelSchema,
  genre: z.string().min(1),
  energy: z.enum(['low', 'medium', 'high']),
  message: z.string().default(''),
});

const GeminiResponseSchema = z.object({
  candidates: z.array(
    z.object({
      content: z.object({
        parts: z.array(
          z.object({
            text: z.string(),
          }),
        ),
      }),
    }),
  ),
  usageMetadata: z.object({
    promptTokenCount: z.number().optional(),
    candidatesTokenCount: z.number().optional(),
    totalTokenCount: z.number().optional(),
    cachedContentTokenCount: z.number().optional(),
  }).optional(),
});

async function saveTrace(trace: Record<string, unknown>) {
  try {
    await mkdir('docs/traces', { recursive: true });

    const filename = `docs/traces/${new Date()
      .toISOString()
      .replace(/[:.]/g, '-')}.json`;

    await writeFile(filename, JSON.stringify(trace, null, 2), 'utf-8');
  } catch (error) {
    console.error('Failed to save agent trace:', error);
  }
}

export async function runMoodAgent(input: unknown) {
  const request = MoodRequestSchema.parse(input);

  let stepsUsed = 0;

  function nextStep() {
    stepsUsed += 1;

    if (stepsUsed > MAX_AGENT_STEPS) {
      throw new Error('Agent step limit exceeded');
    }
  }

  nextStep();

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error('Gemini API key is missing. Configure GEMINI_API_KEY.');
  }

  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const startedAt = Date.now();

  let response: Response;

  try {
    response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        signal: AbortSignal.timeout(60000),
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
                text: [
                  'You are Moodify AI, a personalized music recommendation assistant.',
                  'Analyze the emotional state described by the user.',
                  'Choose exactly one mood from this list: happy, sad, stressed, motivated, calm, tired, anxious.',
                  'Never return synonyms or alternative mood labels.',
                  'Choose a suitable music genre.',
                  'Energy must be low, medium, or high.',
                  'Return only valid JSON with keys: mood, genre, energy, message.',
                  'Always write the message in Ukrainian, regardless of the language used by the user.',
                  'Never write the message in Russian or English.',
                  'Use natural, grammatically correct Ukrainian.',
                  'Keep the message short, friendly and relevant to the detected mood.',
                  'Do not translate song titles or artist names.',
                  'Do not include markdown or reasoning.',
                ].join(' '),
              },
            ],
          },
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: [
                    `Description: ${request.text}`,
                    request.preferredGenre
                      ? `Preferred genre: ${request.preferredGenre}`
                      : '',
                  ]
                    .filter(Boolean)
                    .join('\n'),
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.2,
            maxOutputTokens: 300,
          },
        }),
      },
    );
  } catch (error) {
    await saveTrace({
      timestamp: new Date().toISOString(),
      model,
      status: 'request_failed',
      latencyMs: Date.now() - startedAt,
      error: error instanceof Error ? error.message : String(error),
    });

    if (error instanceof Error && error.name === 'TimeoutError') {
      throw new Error('Gemini request timed out after 60 seconds');
    }

    throw error;
  }

  const latencyMs = Date.now() - startedAt;

  if (!response.ok) {
    const errorText = await response.text();

    await saveTrace({
      timestamp: new Date().toISOString(),
      model,
      status: 'http_error',
      httpStatus: response.status,
      latencyMs,
      error: errorText,
    });

    throw new Error(
      `Gemini API request failed (${response.status}): ${errorText}`,
    );
  }

  const rawResponse: unknown = await response.json();
  const parsedResponse = GeminiResponseSchema.parse(rawResponse);
  const firstCandidate = parsedResponse.candidates[0];

  await saveTrace({
    timestamp: new Date().toISOString(),
    model,
    status: 'success',
    latencyMs,
    usage: {
      inputTokens: parsedResponse.usageMetadata?.promptTokenCount ?? null,
      outputTokens: parsedResponse.usageMetadata?.candidatesTokenCount ?? null,
      totalTokens: parsedResponse.usageMetadata?.totalTokenCount ?? null,
      cachedTokens:
        parsedResponse.usageMetadata?.cachedContentTokenCount ?? null,
    },
  });

  if (!firstCandidate) {
    throw new Error('Gemini returned no candidates');
  }

  const content = firstCandidate.content.parts
    .map((part) => part.text)
    .join('');

  if (!content) {
    throw new Error('Gemini returned an empty response');
  }

  const rawAnalysis: unknown = JSON.parse(content);
  const parsedAnalysis = AnalysisResponseSchema.parse(rawAnalysis);

  const analysis = MoodAnalysisSchema.parse({
    mood: parsedAnalysis.mood,
    genre: request.preferredGenre || parsedAnalysis.genre,
    energy: parsedAnalysis.energy,
    description: request.text,
  });

  nextStep();

  const recommendations = await searchMusicViaMcp({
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
