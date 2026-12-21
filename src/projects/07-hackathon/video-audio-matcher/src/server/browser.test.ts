import 'fake-indexeddb/auto';
import { beforeAll, describe, expect, it } from 'vitest';
import { call } from '../../../../../backend/testing';
import { backend } from './browser';

describe('Video–Audio Matcher in the browser host', () => {
  beforeAll(() => call(backend, 'POST', '/__reset'));

  it('seeds the genres and placeholder songs on first use', async () => {
    const genres = await call(backend, 'GET', '/api/genres');
    expect(genres.body.map((g: { name: string }) => g.name)).toEqual(['oriental', 'jazz', 'rock', 'folk', 'ambient']);
    const jazz = await call(backend, 'GET', '/api/songs', { query: { keyword: 'jazz' } });
    expect(jazz.body).toHaveLength(2);
    expect(jazz.body[0]).toMatchObject({ artist: 'Kevin MacLeod', genre_id: 2 });
    expect(typeof jazz.body[0].id).toBe('string');
  });

  it('registers a song in this browser and validates input', async () => {
    const created = await call(backend, 'POST', '/api/songs', {
      json: { title: 'Mine', artist: 'Me', url: 'https://example.com/a.mp3', genre_id: 3 },
    });
    expect(created.status).toBe(201);
    expect((await call(backend, 'GET', '/api/songs', { query: { genre_id: '3' } })).body).toHaveLength(1);
    expect((await call(backend, 'POST', '/api/songs', { json: { title: 'x', artist: 'y', url: 'nope', genre_id: 3 } })).status).toBe(400);
  });

  it('resets to the seeded data', async () => {
    await call(backend, 'POST', '/__reset');
    expect((await call(backend, 'GET', '/api/songs', { query: { genre_id: '3' } })).body).toHaveLength(0);
    expect((await call(backend, 'GET', '/api/genres')).body).toHaveLength(5);
  });
});
