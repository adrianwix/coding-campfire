import express, { type NextFunction, type Request, type Response } from 'express';
import path from 'node:path';
import { existsSync } from 'node:fs';
import { mountBackend } from '../../../../../backend/express';
import { createBackend } from './core.js';
import { Genre, Song } from './models.js';
import { AnalyzeError, analyzeFrames } from './analyze.js';

export function createApp() {
  const app = express();
  // Frames are base64 JPEGs: allow a generous body.
  app.use(express.json({ limit: '25mb' }));

  // Genres and songs are shared with the in-browser backend (see core.ts).
  mountBackend(app, createBackend({ Genre, Song }));

  const api = express.Router();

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
