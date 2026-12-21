import { existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';

if (existsSync('.env')) process.loadEnvFile('.env');

const { connectDb } = await import('./db.js');
const { mountBackend } = await import('../../../../backend/express');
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
    referrerPolicy: { policy: 'same-origin' },
    // The views use inline scripts and a CDN-hosted jQuery (no CSP was set originally)
    contentSecurityPolicy: false
  })
);
app.use('/public', express.static(process.cwd() + '/public'));

app.use(cors({ origin: '*' })); // For FCC testing purposes only

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Sample front-end
app.route('/b/:board/').get((_req, res) => {
  res.sendFile(process.cwd() + '/views/board.html');
});
app.route('/b/:board/:threadid').get((_req, res) => {
  res.sendFile(process.cwd() + '/views/thread.html');
});

// Index page (static HTML)
app.route('/').get((_req, res) => {
  res.sendFile(process.cwd() + '/views/index.html');
});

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
