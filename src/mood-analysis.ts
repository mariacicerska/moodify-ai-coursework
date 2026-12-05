import { z } from 'zod';

export const MoodAnalysisSchema = z.object({
  mood: z.string().min(1),
  genre: z.string().min(1),
  energy: z.enum(['low', 'medium', 'high']),
  description: z.string().min(1),
});

export type MoodAnalysis = z.infer<typeof MoodAnalysisSchema>;