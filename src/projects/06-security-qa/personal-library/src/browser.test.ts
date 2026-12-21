import 'fake-indexeddb/auto';
import { beforeAll, describe, expect, it } from 'vitest';
import { call } from '../../../../backend/testing';
import { backend } from './browser';

describe('Personal Library in the browser host', () => {
  beforeAll(() => call(backend, 'POST', '/__reset'));

  it('adds a book, comments on it, lists and deletes it', async () => {
    const created = await call(backend, 'POST', '/api/books', { form: { title: 'Dune' } });
    expect(created.body).toMatchObject({ title: 'Dune', commentcount: 0, comments: [] });
    const id = created.body._id;

    const commented = await call(backend, 'POST', `/api/books/${id}`, { form: { comment: 'great' } });
    expect(commented.body).toMatchObject({ commentcount: 1, comments: ['great'] });
    expect((await call(backend, 'GET', `/api/books/${id}`)).body.comments).toEqual(['great']);
    expect((await call(backend, 'GET', '/api/books')).body).toHaveLength(1);

    expect((await call(backend, 'DELETE', `/api/books/${id}`)).text).toBe('delete successful');
    expect((await call(backend, 'GET', '/api/books')).body).toEqual([]);
  });

  it('validates input like the Node server', async () => {
    expect(await call(backend, 'POST', '/api/books')).toMatchObject({ status: 400, text: 'No title send' });
    const bad = await call(backend, 'GET', '/api/books/31253546235');
    expect(bad.status).toBe(404);
    expect(bad.body.message).toContain('Cast to ObjectId failed');
    await call(backend, 'POST', '/api/books', { form: { title: 'a' } });
    expect((await call(backend, 'DELETE', '/api/books')).text).toBe('complete delete successful');
  });
});
