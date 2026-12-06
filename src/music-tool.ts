
import { z } from 'zod';
import { musicCatalog } from './music-catalog';

export const MusicSearchInputSchema = z.object({
  mood: z.string().min(1),
  genre: z.string().optional(),
  energy: z.enum(['low', 'medium', 'high']).optional(),
  limit: z.number().int().min(1).max(10).default(3),
});

export type MusicSearchInput = z.input<typeof MusicSearchInputSchema>;

export const searchMusicTool = {
  name: 'search_music',
  description:
    'Search and rank music recommendations by mood, genre and energy. Returns the closest available matches when exact matches are unavailable.',
  inputSchema: MusicSearchInputSchema,
};

const moodAliases: Record<string, string[]> = {
  calm: ['calm', 'relaxed'],
  relaxed: ['relaxed', 'calm'],
  happy: ['happy', 'joyful'],
  joyful: ['happy', 'joyful'],
  sad: ['sad', 'melancholic'],
  melancholic: ['sad', 'melancholic'],
  motivated: ['motivated', 'energetic'],
  energetic: ['motivated', 'energetic'],
  stressed: ['stressed', 'anxious', 'tired', 'overwhelmed'],
  anxious: ['stressed', 'anxious', 'tired', 'overwhelmed'],
  tired: ['stressed', 'anxious', 'tired', 'overwhelmed', 'relaxed'],
  overwhelmed: ['stressed', 'anxious', 'tired', 'overwhelmed', 'relaxed'],
};

const genreAliases: Record<string, string[]> = {
  'chill lo-fi': ['ambient', 'electronic'],
  lofi: ['ambient', 'electronic'],
  'lo-fi': ['ambient', 'electronic'],
  chill: ['ambient', 'electronic', 'classical'],
};

export function searchMusic(input: MusicSearchInput) {
  const validatedInput = MusicSearchInputSchema.parse(input);

  const mood = validatedInput.mood.toLowerCase().trim();
  const genre = validatedInput.genre?.toLowerCase().trim();

  const acceptedMoods = moodAliases[mood] ?? [mood];
  const acceptedGenres = genre
    ? genreAliases[genre] ?? [genre]
    : undefined;

  const rankedTracks = musicCatalog
    .map((track) => {
      let score = 0;

      const trackMood = track.mood.toLowerCase();
      const trackGenre = track.genre.toLowerCase();

      if (acceptedMoods.includes(trackMood)) {
        score += 5;
      }

      if (
        acceptedGenres &&
        acceptedGenres.includes(trackGenre)
      ) {
        score += 3;
      }

      if (validatedInput.energy === track.energy) {
        score += 2;
      }

      return {
        track,
        score,
      };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score);

  return rankedTracks
    .slice(0, validatedInput.limit)
    .map(({ track }) => track);
}
