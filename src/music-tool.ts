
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
  description: 'Search the music catalog by mood, genre and energy.',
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
  pop: ['pop'],
  classical: ['classical'],
  ambient: ['ambient'],
  electronic: ['electronic'],
  'hip-hop': ['hip-hop'],
};

export function searchMusic(input: MusicSearchInput) {
  const validatedInput = MusicSearchInputSchema.parse(input);

  const mood = validatedInput.mood.toLowerCase().trim();
  const genre = validatedInput.genre?.toLowerCase().trim();

  const acceptedMoods = moodAliases[mood] ?? [mood];
  const acceptedGenres = genre
    ? genreAliases[genre] ?? [genre]
    : [];

  const scoredTracks = musicCatalog.map((track) => {
    const trackMood = track.mood.toLowerCase();
    const trackGenre = track.genre.toLowerCase();

    let score = 0;

    if (acceptedMoods.includes(trackMood)) {
      score += 5;
    }

    if (genre && acceptedGenres.includes(trackGenre)) {
      score += 3;
    }

    if (validatedInput.energy === track.energy) {
      score += 2;
    }

    return { track, score };
  });

  return scoredTracks
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, validatedInput.limit)
    .map(({ track }) => track);
}
