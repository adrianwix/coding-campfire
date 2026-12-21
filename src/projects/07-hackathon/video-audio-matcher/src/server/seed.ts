import type { ModelLike } from '../../../../../backend/db/types';
import GenreToDescriptive from '../shared/genre-to-descriptive';
import type { IGenre, ISong } from './schema';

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

/** Seeds the genres (and placeholder songs) into an empty database. Returns true if it seeded. */
export async function seed(Genre: ModelLike<IGenre>, Song: ModelLike<ISong>): Promise<boolean> {
  if ((await Genre.countDocuments()) !== 0) return false;
  await Genre.insertMany(GenreToDescriptive.map((g, i) => ({ id: i + 1, name: g.name })));

  if ((await Song.countDocuments()) === 0) {
    const genres = await Genre.find();
    const idByName = new Map(genres.map(g => [g.name, g.id]));
    await Song.insertMany(
      PLACEHOLDER_SONGS.map(({ genre, title, artist, file }) => ({
        title,
        artist,
        url: BASE + file,
        genre_id: idByName.get(genre)!,
      })),
    );
  }
  return true;
}
