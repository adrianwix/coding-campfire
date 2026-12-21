import { get, json, post, type Backend } from '../../../../../backend/types';
import type { ModelLike } from '../../../../../backend/db/types';
import type { NewSong } from '../shared/types';
import type { IGenre, ISong } from './schema';

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

interface Models {
  Genre: ModelLike<IGenre>;
  Song: ModelLike<ISong>;
}

const songJson = (s: { _id: unknown } & ISong) => ({
  id: String(s._id),
  title: s.title,
  artist: s.artist,
  url: s.url,
  genre_id: s.genre_id,
});

/** Genres and songs: GET /api/genres, GET|POST /api/songs. (The key-holding /api/analyze route stays in the Node server.) */
export function createBackend({ Genre, Song }: Models): Backend {
  return {
    routes: [
      // GET /api/genres  (was: music_genre { id name })
      get('/api/genres', async () => {
        const genres = await Genre.find({}, null, { sort: { id: 1 } });
        return json(genres.map(g => ({ id: g.id, name: g.name })));
      }),

      // GET /api/songs?keyword=jazz | ?genre_id=2
      // (was: music_genre(where: {name: {_like: "%keyword%"}}) { songs { ... } })
      get('/api/songs', async req => {
        const { keyword, genre_id } = req.query;
        const conditions: Record<string, unknown>[] = [];
        if (typeof genre_id === 'string' && genre_id !== '') {
          const id = Number(genre_id);
          if (!Number.isInteger(id)) return json({ error: 'genre_id must be an integer' }, 400);
          conditions.push({ genre_id: id });
        }
        if (typeof keyword === 'string' && keyword !== '') {
          const genres = await Genre.find({ name: new RegExp(escapeRegex(keyword), 'i') });
          conditions.push({ genre_id: { $in: genres.map(g => g.id) } });
        }
        const filter = conditions.length ? { $and: conditions } : {};
        const songs = await Song.find(filter, null, { sort: { genre_id: 1, _id: 1 } });
        return json(songs.map(songJson));
      }),

      // POST /api/songs  (was: insert_songs mutation)
      post('/api/songs', async req => {
        const body = (req.body ?? {}) as Partial<Record<keyof NewSong, unknown>>;
        const { title, artist, url } = body;
        const genre_id = Number(body.genre_id);
        if (typeof title !== 'string' || !title.trim() || typeof artist !== 'string' || !artist.trim()) {
          return json({ error: 'title and artist are required' }, 400);
        }
        if (typeof url !== 'string' || !/^https?:\/\/\S+$/i.test(url.trim())) {
          return json({ error: 'url must be an http(s) URL' }, 400);
        }
        if (!Number.isInteger(genre_id) || !(await Genre.exists({ id: genre_id }))) {
          return json({ error: 'genre_id must be the id of an existing genre' }, 400);
        }
        const song = await Song.create({ title: title.trim(), artist: artist.trim(), url: url.trim(), genre_id });
        return json(songJson(song), 201);
      }),
    ],
  };
}
