import { describe, expect, it } from 'vitest';
import { call } from './testing';
import { parseApiPath } from './registry';
import { get, json, post, redirect, text, type Backend } from './types';

const backend: Backend = {
  notFound: 'nope',
  reset: async () => {
    reset = true;
  },
  routes: [
    get(['/echo', '/echo/:name'], req => json({ params: req.params, query: req.query, language: req.headers['accept-language'], ua: req.headers['user-agent'] })),
    post('/body', req => json(req.body)),
    get('/go', () => redirect('https://example.com/')),
    get('/text', () => text('plain', 418)),
    get('/boom', () => {
      throw new Error('boom');
    }),
    post('/file', req => json(req.file), 'upfile'),
  ],
};
let reset = false;

describe('browser host', () => {
  it('matches paths with and without optional params, and reads the query', async () => {
    const res = await call(backend, 'GET', '/echo/bob', { query: { a: '1', b: ['x', 'y'] } });
    expect(res.body.params).toEqual({ name: 'bob' });
    expect(res.body.query).toEqual({ a: '1', b: ['x', 'y'] });
    expect((await call(backend, 'GET', '/echo')).body.params).toEqual({});
  });

  it('fills language and software from the browser when the request has no such headers', async () => {
    const res = await call(backend, 'GET', '/echo');
    expect(res.body).toMatchObject({ language: 'de-DE,de', ua: 'TestBrowser/1.0' });
  });

  it('parses JSON, urlencoded and multipart bodies', async () => {
    expect((await call(backend, 'POST', '/body', { json: { a: 1 } })).body).toEqual({ a: 1 });
    expect((await call(backend, 'POST', '/body', { form: { a: '1' } })).body).toEqual({ a: '1' });
    const form = new FormData();
    form.append('upfile', new File(['hello world'], 'hello.txt', { type: 'text/plain' }));
    expect((await call(backend, 'POST', '/file', { multipart: form })).body).toEqual({ name: 'hello.txt', type: 'text/plain', size: 11 });
  });

  it('answers redirects, text, unknown paths and handler errors', async () => {
    const go = await call(backend, 'GET', '/go');
    expect(go.status).toBe(302);
    expect(go.headers.get('location')).toBe('https://example.com/');
    expect(await call(backend, 'GET', '/text')).toMatchObject({ status: 418, text: 'plain' });
    expect(await call(backend, 'GET', '/missing')).toMatchObject({ status: 404, text: 'nope' });
    expect((await call(backend, 'GET', '/boom')).status).toBe(500);
  });

  it('runs the backend reset on POST /__reset', async () => {
    expect((await call(backend, 'POST', '/__reset')).body).toEqual({ ok: true });
    expect(reset).toBe(true);
  });
});

describe('service worker routing', () => {
  it('maps <scope>_api/<slug>/<path> to a project and its path, and ignores everything else', () => {
    expect(parseApiPath('/coding-campfire/_api/issue-tracker/api/issues/x', '/coding-campfire/_api')).toEqual({
      slug: 'issue-tracker',
      subPath: '/api/issues/x',
    });
    expect(parseApiPath('/_api/timestamp-microservice', '/_api')).toEqual({ slug: 'timestamp-microservice', subPath: '/' });
    expect(parseApiPath('/_api/unknown/api', '/_api')).toBeUndefined();
    expect(parseApiPath('/drum-machine', '/_api')).toBeUndefined();
    expect(parseApiPath('/api/books', '/_api')).toBeUndefined();
  });
});
