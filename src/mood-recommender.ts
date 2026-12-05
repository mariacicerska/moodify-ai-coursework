import { MoodAnalysisSchema } from './mood-analysis';
import { searchMusic } from './music-tool';

export function recommendMusic(input: unknown) {
  const analysis = MoodAnalysisSchema.parse(input);

  const tracks = searchMusic({
    mood: analysis.mood,
    genre: analysis.genre,
    energy: analysis.energy,
  });

  return {
    analysis,
    recommendations: tracks,
  };
}