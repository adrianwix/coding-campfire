import { fetchLivePrice } from './core';
import fakeResponse from './routes/fakeResponse.json' with { type: 'json' };
import type { TimeSeriesEntry } from './schema';

interface FakeStockResponse {
  'Meta Data': { '3. Last Refreshed': string };
  'Time Series (5min)': Record<string, TimeSeriesEntry>;
}

/** Node host: NODE_ENV=testing serves the recorded 5min entry from fakeResponse.json instead of calling the proxy. */
export async function fetchPrice(symbol: string): Promise<number | TimeSeriesEntry> {
  if (process.env.NODE_ENV === 'testing') {
    const fake = (fakeResponse as Record<string, FakeStockResponse>)[symbol];
    if (!fake) throw new Error('Unknown symbol');
    return fake['Time Series (5min)'][fake['Meta Data']['3. Last Refreshed']];
  }
  return fetchLivePrice(symbol);
}
