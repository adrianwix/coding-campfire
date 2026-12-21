export interface IStock {
  stock: string;
  likes: string[];
}

/** Used for the Mongoose model (Node) and for the IndexedDB model (browser). */
export const stockSchemaDef = {
  stock: { type: String, required: true },
  likes: { type: [String], default: [] },
};

export interface TimeSeriesEntry {
  '1. open': string;
  '2. high': string;
  '3. low': string;
  '4. close': string;
  '5. volume': string;
}

export interface StockData {
  stock: string;
  likes: number;
  // Live mode: the latest price (number). NODE_ENV=testing: the 5min fixture entry (object).
  price: number | TimeSeriesEntry;
}
