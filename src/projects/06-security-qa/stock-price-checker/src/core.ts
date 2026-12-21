import { get, json, type Backend } from '../../../../backend/types';
import type { Doc, ModelLike } from '../../../../backend/db/types';
import type { IStock, StockData, TimeSeriesEntry } from './schema';

// The old Alpha Vantage/Google Finance endpoints need a key or are gone; freeCodeCamp's
// proxy replaces them. It sends `access-control-allow-origin: *`, so browsers can call it too.
const PROXY_URL = 'https://stock-price-checker-proxy.freecodecamp.rocks/v1/stock';

/** The latest price from the freeCodeCamp proxy. */
export async function fetchLivePrice(symbol: string, doFetch: typeof fetch = fetch): Promise<number> {
  const response = await doFetch(`${PROXY_URL}/${encodeURIComponent(symbol)}/quote`);
  const body = (await response.json()) as { latestPrice?: number } | string;
  if (typeof body === 'string' || typeof body.latestPrice !== 'number') {
    throw new Error(typeof body === 'string' ? body : 'Unexpected response');
  }
  return body.latestPrice;
}

export interface Deps {
  Stock: ModelLike<IStock>;
  fetchPrice: (symbol: string) => Promise<number | TimeSeriesEntry>;
}

/** Likes are counted per client address; the browser has none, so its likes count per browser. */
const BROWSER_CLIENT = 'this-browser';

export function createBackend({ Stock, fetchPrice }: Deps): Backend {
  return {
    routes: [
      get('/api/stock-prices', async req => {
        const { stock, like } = req.query;
        const ip = req.ip ?? BROWSER_CLIENT;

        async function stockResObj(doc: Doc<IStock>): Promise<StockData> {
          return {
            stock: doc.stock,
            likes: doc.likes.length,
            price: await fetchPrice(doc.stock.toUpperCase()),
          };
        }

        async function createResponse(dbStock: Doc<IStock>): Promise<StockData> {
          if (like && !dbStock.likes.includes(ip)) {
            dbStock.likes.unshift(ip);
            return stockResObj(await dbStock.save());
          }
          return stockResObj(dbStock);
        }

        async function createStockAndResponse(name: string): Promise<StockData> {
          const newStock = new Stock({ stock: name });
          if (like) newStock.likes = [ip];
          return stockResObj(await newStock.save());
        }

        try {
          if (typeof stock === 'string') {
            const dbStock = await Stock.findOne({ stock });
            const stockData = dbStock ? await createResponse(dbStock) : await createStockAndResponse(stock);
            return json({ stockData });
          }
          if (!Array.isArray(stock)) return json({ error: 'stock is required' }, 404);
          // 2 stocks in array
          const dbStocks = await Stock.find({ stock: { $in: [...stock] } });
          // Paths depend of the presence of the stocks in the DB
          if (dbStocks.length === 2) {
            const stockData0 = await createResponse(dbStocks[0]);
            const stockData1 = await createResponse(dbStocks[1]);
            return json({ stockData: [stockData0, stockData1] });
          } else if (dbStocks.length === 1) {
            const missingStock = stock.find(s => s !== dbStocks[0].stock) as string;
            const stockData0 = await createResponse(dbStocks[0]);
            const stockData1 = await createStockAndResponse(missingStock);
            return json({ stockData: [stockData0, stockData1] });
          }
          const stockData0 = await createStockAndResponse(stock[0]);
          const stockData1 = await createStockAndResponse(stock[1]);
          return json({ stockData: [stockData0, stockData1] });
        } catch (error) {
          console.log(error);
          return json({ error: error instanceof Error ? error.message : String(error) }, 404);
        }
      }),
    ],
  };
}
