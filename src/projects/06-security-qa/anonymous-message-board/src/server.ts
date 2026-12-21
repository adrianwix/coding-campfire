import { existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';

if (existsSync('.env')) process.loadEnvFile('.env');

const { connectDb } = await import('./db.js');
const { mountApiIndex, mountBackend } = await import('../../../../backend/express');
const { createBackend } = await import('./core');
const { Thread } = await import('./models/Thread');
const { json, redirect } = await import('../../../../backend/types');

export const app = express();

app.use(
  helmet({
    // Only allow the site to be loaded in an iFrame on its own pages
    frameguard: { action: 'sameorigin' },
    // Do not allow DNS prefetching
    dnsPrefetchControl: { allow: false },
    // Only send the referrer for the site's own pages
    referrerPolicy: { policy: 'same-origin' }
  })
);
app.use(cors({ origin: '*' })); // For FCC testing purposes only

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

mountApiIndex(app, 'anonymous-message-board');

// Routing for API
mountBackend(app, {
  ...createBackend({
    Thread,
    // With NODE_ENV=test the thread is returned as JSON (the functional tests read it).
    created: (_board, thread) => (process.env.NODE_ENV === 'test' ? json(thread) : redirect('/b/general/')),
  }),
  reset: async () => void (await Thread.deleteMany({})),
});

// 404 Not Found Middleware
app.use((_req, res) => {
  res.status(404).type('text').send('Not Found');
});

export default app;

// Start the server only when run as the entry point
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await connectDb();
  const port = process.env.PORT ?? 3065;
  app.listen(port, () => {
    console.log('Listening on port ' + port);
  });
}
