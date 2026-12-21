import './env.js';
import { createApp } from './app.js';
import { connectDb } from './db.js';
import { seed } from './seed.js';
import { Genre, Song } from './models.js';

const port = Number(process.env.PORT ?? 3070);

await connectDb();
if (await seed(Genre, Song)) console.log('Seeded genres and placeholder songs');
createApp().listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
  if (!process.env.ANTHROPIC_API_KEY) {
    console.warn('ANTHROPIC_API_KEY is not set: POST /api/analyze will return an error');
  }
});
