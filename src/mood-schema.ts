import { z } from 'zod';

export const MoodRequestSchema = z.object({
  mood: z.string().trim().min(1, 'Mood is required'),
  genre: z.string().trim().min(1, 'Genre is required'),
  energy: z.number().int().min(1).max(10),
  preferences: z.array(z.string().trim().min(1)).default([]),
});

export type MoodRequest = z.infer<typeof MoodRequestSchema>;