export interface Track {
  title: string;
  artist: string;
  mood: string;
  genre: string;
  energy: 'low' | 'medium' | 'high';
}

export const musicCatalog: Track[] = [
  {
    title: 'Weightless',
    artist: 'Marconi Union',
    mood: 'relaxed',
    genre: 'ambient',
    energy: 'low',
  },
  {
    title: 'Clair de Lune',
    artist: 'Claude Debussy',
    mood: 'calm',
    genre: 'classical',
    energy: 'low',
  },
  {
    title: 'Happy',
    artist: 'Pharrell Williams',
    mood: 'happy',
    genre: 'pop',
    energy: 'high',
  },
  {
    title: 'Stronger',
    artist: 'Kanye West',
    mood: 'motivated',
    genre: 'hip-hop',
    energy: 'high',
  },
  {
    title: 'Sunset Lover',
    artist: 'Petit Biscuit',
    mood: 'relaxed',
    genre: 'electronic',
    energy: 'medium',
  },
];