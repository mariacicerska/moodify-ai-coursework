import { z } from 'zod';

export const MoodRequestSchema = z.object({
  text: z.string().trim().min(1, 'Mood description is required'),
  preferredGenre: z.string().trim().optional(),
});

export type MoodRequest = z.infer<typeof MoodRequestSchema>;