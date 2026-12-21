import { describe, expect, it } from 'vitest';
import { call } from '../../../../backend/testing';
import { backend } from './browser';

describe('Timestamp in the browser host', () => {
  it('returns unix and utc for an ISO date and for a unix timestamp', async () => {
    const iso = await call(backend, 'GET', '/api/timestamp/2015-12-15');
    expect(iso.body).toEqual({ unix: 1450137600000, utc: 'Tue, 15 Dec 2015 00:00:00 GMT' });
    expect((await call(backend, 'GET', '/api/timestamp/1450137600')).body.unix).toBe(1450137600000);
  });

  it('uses now for an empty date and reports an invalid one', async () => {
    const before = Date.now();
    const now = await call(backend, 'GET', '/api/timestamp');
    expect(now.body.unix).toBeGreaterThanOrEqual(before);
    expect((await call(backend, 'GET', '/api/timestamp/not-a-date')).body).toEqual({ unix: null, utc: 'Invalid Date' });
  });
});
