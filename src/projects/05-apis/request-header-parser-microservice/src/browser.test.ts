import { describe, expect, it } from 'vitest';
import { call } from '../../../../backend/testing';
import { backend } from './browser';

describe('Request Header Parser in the browser host', () => {
  it('returns the whoami shape with a simulated IPv4 address', async () => {
    const res = await call(backend, 'GET', '/api/whoami');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      ipaddress: expect.stringMatching(/^(\d{1,3})(\.\d{1,3}){3}$/),
      language: 'de-DE,de',
      software: 'TestBrowser/1.0',
    });
    const octets = (res.body as { ipaddress: string }).ipaddress.split('.').map(Number);
    expect(octets.every(o => o >= 0 && o <= 255)).toBe(true);
  });

  it('prefers the request headers when present', async () => {
    const res = await call(backend, 'GET', '/api/whoami', { headers: { 'accept-language': 'fr', 'user-agent': 'X/1' } });
    expect(res.body).toMatchObject({ language: 'fr', software: 'X/1' });
  });
});
