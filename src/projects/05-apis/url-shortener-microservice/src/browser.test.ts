import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { call } from '../../../../backend/testing';
import { backend, resolvesViaDoh } from './browser';

/** A DNS-over-HTTPS answer for the hosts in `known`. */
function fakeDoh(known: string[]) {
  return vi.fn(async (input: RequestInfo | URL) => {
    const url = new URL(String(input));
    const ok = known.includes(url.searchParams.get('name') ?? '') && url.searchParams.get('type') === 'A';
    return Response.json(ok ? { Status: 0, Answer: [{ data: '93.184.216.34' }] } : { Status: 3 });
  });
}

describe('URL Shortener in the browser host', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', fakeDoh(['example.com']));
  });
  afterEach(async () => {
    vi.unstubAllGlobals();
    await call(backend, 'POST', '/__reset');
  });

  it('creates a short URL and redirects to the original', async () => {
    const created = await call(backend, 'POST', '/api/shorturl/new', { form: { url: 'https://example.com/page' } });
    expect(created.status).toBe(200);
    expect(created.body).toMatchObject({ original_url: 'https://example.com/page', short_url: '1' });
    const visit = await call(backend, 'GET', '/api/shorturl/1');
    expect(visit.status).toBe(302);
    expect(visit.headers.get('location')).toBe('https://example.com/page');
  });

  it('checks the host with DNS-over-HTTPS and rejects unknown hosts', async () => {
    const res = await call(backend, 'POST', '/api/shorturl/new', { form: { url: 'http://nonexistent.invalid' } });
    expect(res.body).toEqual({ error: 'invalid URL' });
    expect(fetch).toHaveBeenCalledWith(expect.stringContaining('https://cloudflare-dns.com/dns-query?name=nonexistent.invalid'), {
      headers: { accept: 'application/dns-json' },
    });
  });

  it('rejects URLs that are not http(s), even when their host resolves', async () => {
    for (const url of ['javascript://example.com/%0aalert(1)', 'ftp://example.com/file', 'data://example.com/x', 'example.com']) {
      const res = await call(backend, 'POST', '/api/shorturl/new', { form: { url } });
      expect(res.body, url).toEqual({ error: 'invalid URL' });
    }
  });

  it('answers 404 for an unknown short URL', async () => {
    expect((await call(backend, 'GET', '/api/shorturl/99')).status).toBe(404);
  });

  it('resolvesViaDoh ignores a port', async () => {
    expect(await resolvesViaDoh('example.com:8080', fakeDoh(['example.com']) as never)).toBe(true);
  });
});
