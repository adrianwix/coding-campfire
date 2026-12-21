import { describe, expect, it } from 'vitest';
import { call } from '../../../../backend/testing';
import { backend } from './browser';
import { IP_UNAVAILABLE } from './core';

describe('Request Header Parser in the browser host', () => {
  it('returns the browser language and software, and says the IP is unavailable', async () => {
    const res = await call(backend, 'GET', '/api/whoami');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ipaddress: IP_UNAVAILABLE, language: 'de-DE,de', software: 'TestBrowser/1.0' });
  });

  it('prefers the request headers when present', async () => {
    const res = await call(backend, 'GET', '/api/whoami', { headers: { 'accept-language': 'fr', 'user-agent': 'X/1' } });
    expect(res.body).toMatchObject({ language: 'fr', software: 'X/1' });
  });
});
