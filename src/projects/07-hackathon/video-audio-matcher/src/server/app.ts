import express, { type NextFunction, type Request, type Response } from 'express';
import path from 'node:path';
import { existsSync } from 'node:fs';
import { Genre, Song } from './models.js';
import { AnalyzeError, analyzeFrames } from './analyze.js';
import type { NewSong } from '../shared/types.js';

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function createApp() {
  const app = express();
  // Frames are base64 JPEGs: allow a generous body.
  app.use(express.json({ limit: '25mb' }));

  const api = express.Router();

  // GET /api/genres  (was: music_genre { id name })
  api.get('/genres', async (_req, res) => {
    res.json(await Genre.find().sort({ id: 1 }));
  });

  // GET /api/songs?keyword=jazz | ?genre_id=2
  // (was: music_genre(where: {name: {_like: "%keyword%"}}) { songs { ... } })
  api.get('/songs', async (req, res) => {
    const { keyword, genre_id } = req.query;
    const conditions: Record<string, unknown>[] = [];
    if (typeof genre_id === 'string' && genre_id !== '') {
      const id = Number(genre_id);
      if (!Number.isInteger(id)) {
        res.status(400).json({ error: 'genre_id must be an integer' });
        return;
      }
      conditions.push({ genre_id: id });
    }
    if (typeof keyword === 'string' && keyword !== '') {
      const genres = await Genre.find({ name: new RegExp(escapeRegex(keyword), 'i') });
      conditions.push({ genre_id: { $in: genres.map((g) => g.id) } });
    }
    const filter = conditions.length ? { $and: conditions } : {};
    res.json(await Song.find(filter).sort({ genre_id: 1, _id: 1 }));
  });

  // POST /api/songs  (was: insert_songs mutation)
  api.post('/songs', async (req, res) => {
    const body = (req.body ?? {}) as Partial<Record<keyof NewSong, unknown>>;
    const { title, artist, url } = body;
    const genre_id = Number(body.genre_id);
    if (typeof title !== 'string' || !title.trim() || typeof artist !== 'string' || !artist.trim()) {
      res.status(400).json({ error: 'title and artist are required' });
      return;
    }
    if (typeof url !== 'string' || !/^https?:\/\/\S+$/i.test(url.trim())) {
      res.status(400).json({ error: 'url must be an http(s) URL' });
      return;
    }
    if (!Number.isInteger(genre_id) || !(await Genre.exists({ id: genre_id }))) {
      res.status(400).json({ error: 'genre_id must be the id of an existing genre' });
      return;
    }
    const song = await Song.create({ title: title.trim(), artist: artist.trim(), url: url.trim(), genre_id });
    res.status(201).json(song);
  });

  // POST /api/analyze  {frames: [base64 jpeg, ...]} -> {frames: [{concepts: []}]}
  api.post('/analyze', async (req, res) => {
    res.json(await analyzeFrames((req.body as { frames?: unknown } | undefined)?.frames));
  });

  api.use((_req, res) => {
    res.status(404).json({ error: 'Not found' });
  });
  app.use('/api', api);

  // Serve the built site (npm run build -> dist/ at the repo root) for `npm run api`.
  const dist = path.resolve(import.meta.dirname, '../../../../../dist');
  if (existsSync(dist)) {
    app.use(express.static(dist));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(dist, 'index.html'));
    });
  }

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof AnalyzeError) {
      res.status(err.status).json({ error: err.message });
      return;
    }
    const status = (err as { status?: number }).status;
    if (status === 413) {
      res.status(413).json({ error: 'Request too large (send fewer or smaller frames).' });
      return;
    }
    if (status && status >= 400 && status < 500) {
      res.status(status).json({ error: (err as Error).message });
      return;
    }
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}
