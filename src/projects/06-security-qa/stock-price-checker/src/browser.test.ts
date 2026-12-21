import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { call } from '../../../../backend/testing';
import { backend } from './browser';

const prices: Record<string, number> = { GOOG: 1188.38, MSFT: 310.5, TSLA: 250 };

describe('Stock Price Checker in the browser host', () => {
  beforeEach(async () => {
    await call(backend, 'POST', '/__reset');
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const symbol = String(input).match(/stock\/([^/]+)\/quote/)?.[1] ?? '';
        return Response.json(prices[symbol] ? { latestPrice: prices[symbol] } : 'Unknown symbol');
      }),
    );
  });
  afterEach(() => vi.unstubAllGlobals());

  it('gets a price from the freeCodeCamp proxy and counts one like per browser', async () => {
    const plain = await call(backend, 'GET', '/api/stock-prices', { query: { stock: 'GOOG' } });
    expect(plain.body.stockData).toEqual({ stock: 'GOOG', likes: 0, price: 1188.38 });
    expect(fetch).toHaveBeenCalledWith('https://stock-price-checker-proxy.freecodecamp.rocks/v1/stock/GOOG/quote');
    const liked = await call(backend, 'GET', '/api/stock-prices', { query: { stock: 'GOOG', like: 'true' } });
    expect(liked.body.stockData.likes).toBe(1);
    const again = await call(backend, 'GET', '/api/stock-prices', { query: { stock: 'GOOG', like: 'true' } });
    expect(again.body.stockData.likes).toBe(1);
  });

  it('compares two stocks', async () => {
    const res = await call(backend, 'GET', '/api/stock-prices', { query: { stock: ['TSLA', 'MSFT'], like: 'true' } });
    expect(res.body.stockData.map((s: { stock: string }) => s.stock).sort()).toEqual(['MSFT', 'TSLA']);
    expect(res.body.stockData.every((s: { likes: number }) => s.likes === 1)).toBe(true);
  });

  it('reports an unknown symbol and a missing stock', async () => {
    expect(await call(backend, 'GET', '/api/stock-prices', { query: { stock: 'NOPE' } })).toMatchObject({ status: 404 });
    expect((await call(backend, 'GET', '/api/stock-prices')).body).toEqual({ error: 'stock is required' });
  });
});
