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

/**
 * Seed documents get deterministic ObjectId-shaped `_id`s (sortable by position). The browser model layer's
 * `save()` is a put, so two contexts that both see an empty store (service worker + page, two tabs) write the
 * same keys and leave one copy of each. Mongoose rejects a repeated `_id` (E11000), which we ignore.
 */
const seedId = (kind: 'genre' | 'song', n: number) => (kind === 'genre' ? 'a' : 'b') + 'eed' + n.toString(16).padStart(20, '0');

const isDuplicateKey = (e: unknown) => (e as { code?: number })?.code === 11000;

async function put<T>(Model: ModelLike<T>, doc: Partial<T> & { _id: string }): Promise<void> {
  try {
    await Model.create(doc as Partial<T>);
  } catch (e) {
    if (!isDuplicateKey(e)) throw e;
  }
}

/** Seeds the genres (and placeholder songs) into an empty database. Returns true if it seeded. Safe to run concurrently. */
export async function seed(Genre: ModelLike<IGenre>, Song: ModelLike<ISong>): Promise<boolean> {
  if ((await Genre.countDocuments()) !== 0) return false;
  await Promise.all(GenreToDescriptive.map((g, i) => put(Genre, { _id: seedId('genre', i + 1), id: i + 1, name: g.name })));

  if ((await Song.countDocuments()) === 0) {
    const idByName = new Map(GenreToDescriptive.map((g, i) => [g.name, i + 1]));
    await Promise.all(
      PLACEHOLDER_SONGS.map(({ genre, title, artist, file }, i) =>
        put(Song, { _id: seedId('song', i + 1), title, artist, url: BASE + file, genre_id: idByName.get(genre)! }),
      ),
    );
  }
  return true;
}
