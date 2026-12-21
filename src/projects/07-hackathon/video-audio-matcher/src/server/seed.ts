import GenreToDescriptive from '../shared/genre-to-descriptive.js';
import { Genre, Song } from './models.js';

// Placeholder songs: Kevin MacLeod (incompetech.com), CC BY 4.0
// https://creativecommons.org/licenses/by/4.0/ - URLs checked with curl -I.
// The original 2018 song data is lost. There are no placeholders for rock/folk.
const BASE = 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/';
const PLACEHOLDER_SONGS: { genre: string; title: string; artist: string; file: string }[] = [
  { genre: 'oriental', title: 'Desert City', artist: 'Kevin MacLeod', file: 'Desert%20City.mp3' },
  { genre: 'jazz', title: 'Local Forecast - Elevator', artist: 'Kevin MacLeod', file: 'Local%20Forecast%20-%20Elevator.mp3' },
  { genre: 'jazz', title: 'Sneaky Snitch', artist: 'Kevin MacLeod', file: 'Sneaky%20Snitch.mp3' },
  { genre: 'ambient', title: 'Ethereal Relaxation', artist: 'Kevin MacLeod', file: 'Ethereal%20Relaxation.mp3' },
];

export async function seed(): Promise<void> {
  if ((await Genre.countDocuments()) === 0) {
    await Genre.insertMany(
      GenreToDescriptive.map((g, i) => ({ id: i + 1, name: g.name })),
    );
    console.log(`Seeded ${GenreToDescriptive.length} genres`);

    if ((await Song.countDocuments()) === 0) {
      const genres = await Genre.find();
      const idByName = new Map(genres.map((g) => [g.name, g.id]));
      await Song.insertMany(
        PLACEHOLDER_SONGS.map(({ genre, title, artist, file }) => ({
          title,
          artist,
          url: BASE + file,
          genre_id: idByName.get(genre),
        })),
      );
      console.log(`Seeded ${PLACEHOLDER_SONGS.length} placeholder songs`);
    }
  }
}
