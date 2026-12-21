import { describe, expect, it } from 'vitest';
import { call } from '../../../../backend/testing';
import { backend } from './browser';

describe('Metric-Imperial Converter in the browser host', () => {
  it('converts 10L', async () => {
    const res = await call(backend, 'GET', '/api/convert', { query: { input: '10L' } });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ initNum: 10, initUnit: 'l', returnUnit: 'gal' });
    expect(res.body.returnNum).toBeCloseTo(2.64172, 4);
  });

  it('defaults the number to 1 and reports invalid input', async () => {
    expect((await call(backend, 'GET', '/api/convert', { query: { input: 'kg' } })).body).toMatchObject({ initNum: 1, returnUnit: 'lbs' });
    expect(await call(backend, 'GET', '/api/convert', { query: { input: '32g' } })).toMatchObject({ status: 400, text: 'invalid unit' });
    expect(await call(backend, 'GET', '/api/convert', { query: { input: '32/12/4l' } })).toMatchObject({ status: 400, text: 'invalid number' });
  });
});
