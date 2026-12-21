import type { Express, Request } from 'express';
import type { HydratedDocument } from 'mongoose';
import { Stock, type IStock } from '../models/Stock.js';
import fakeResponse from './fakeResponse.json' with { type: 'json' };

type StockDoc = HydratedDocument<IStock>;

interface TimeSeriesEntry {
  '1. open': string;
  '2. high': string;
  '3. low': string;
  '4. close': string;
  '5. volume': string;
}

interface FakeStockResponse {
  'Meta Data': { '3. Last Refreshed': string };
  'Time Series (5min)': Record<string, TimeSeriesEntry>;
}

export interface StockData {
  stock: string;
  likes: number;
  // Live mode: the latest price (number). NODE_ENV=testing: the 5min fixture entry (object).
  price: number | TimeSeriesEntry;
}

// The old Alpha Vantage/Google Finance endpoints need a key or are gone; freeCodeCamp's
// proxy replaces them.
const PROXY_URL = 'https://stock-price-checker-proxy.freecodecamp.rocks/v1/stock';

async function fetchPrice(symbol: string): Promise<number | TimeSeriesEntry> {
  if (process.env.NODE_ENV === 'testing') {
    const fake = (fakeResponse as Record<string, FakeStockResponse>)[symbol];
    if (!fake) throw new Error('Unknown symbol');
    return fake['Time Series (5min)'][fake['Meta Data']['3. Last Refreshed']];
  }
  const response = await fetch(`${PROXY_URL}/${encodeURIComponent(symbol)}/quote`);
  const body = (await response.json()) as { latestPrice?: number } | string;
  if (typeof body === 'string' || typeof body.latestPrice !== 'number') {
    throw new Error(typeof body === 'string' ? body : 'Unexpected response');
  }
  return body.latestPrice;
}

export default function apiRoutes(app: Express): void {
  app.route('/api/stock-prices').get(async (req: Request, res) => {
    const query = req.query as { stock?: string | string[]; like?: string };
    const { stock, like } = query;
    const ip = req.ip ?? '';

    async function stockResObj(doc: StockDoc): Promise<StockData> {
      return {
        stock: doc.stock,
        likes: doc.likes.length,
        price: await fetchPrice(doc.stock.toUpperCase())
      };
    }

    async function createResponse(dbStock: StockDoc): Promise<StockData> {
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
        const stockData = dbStock
          ? await createResponse(dbStock)
          : await createStockAndResponse(stock);
        return res.json({ stockData });
      }
      if (!Array.isArray(stock)) {
        return res.status(404).json({ error: 'stock is required' });
      }
      // 2 stocks in array
      const dbStocks = await Stock.find({ stock: { $in: [...stock] } });
      // Paths depend of the presence of the stocks in the DB
      if (dbStocks.length === 2) {
        const stockData0 = await createResponse(dbStocks[0]);
        const stockData1 = await createResponse(dbStocks[1]);
        return res.json({ stockData: [stockData0, stockData1] });
      } else if (dbStocks.length === 1) {
        const missingStock = stock.find(s => s !== dbStocks[0].stock) as string;
        const stockData0 = await createResponse(dbStocks[0]);
        const stockData1 = await createStockAndResponse(missingStock);
        return res.json({ stockData: [stockData0, stockData1] });
      }
      const stockData0 = await createStockAndResponse(stock[0]);
      const stockData1 = await createStockAndResponse(stock[1]);
      return res.json({ stockData: [stockData0, stockData1] });
    } catch (error) {
      console.log(error);
      return res.status(404).json({ error: error instanceof Error ? error.message : String(error) });
    }
  });
}
