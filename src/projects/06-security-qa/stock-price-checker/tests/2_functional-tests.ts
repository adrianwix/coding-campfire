import { afterAll, beforeAll, describe, it } from 'vitest';
/*
 *       FILL IN EACH FUNCTIONAL TEST BELOW COMPLETELY
 *       -----[Keep the tests in the same order!]-----
 *       (if additional are added, keep them at the very end!)
 */

import * as chai from 'chai';
import { request } from 'chai-http';
import { app } from '../src/server.js';
import { connectDb, disconnectDb } from '../src/db.js';
import { Stock } from '../src/models/Stock.js';

const assert: typeof chai.assert = chai.assert;

// Offline: the API serves the recorded prices in routes/fakeResponse.json
// (same switch the original project used) instead of calling the live price proxy.
process.env.NODE_ENV = 'testing';

describe('Functional Tests', () => {
  beforeAll(async () => {
    await connectDb();
  });
  afterAll(async () => {
    await disconnectDb();
  });

  describe('GET /api/stock-prices => stockData object', () => {
    beforeAll(async () => {
      await Stock.deleteMany({});
    });

    it('1 stock', async () => {
      const res = await request.execute(app).get('/api/stock-prices').query({ stock: 'GOOG' });
      const data = res.body.stockData;
      assert.equal(res.status, 200);
      assert.equal(data.stock, 'GOOG');
      assert.equal(data.likes, 0);
    });

    it('1 stock with like', async () => {
      const res = await request
        .execute(app)
        .get('/api/stock-prices')
        .query({ stock: 'GOOG', like: true });
      const data = res.body.stockData;
      assert.equal(res.status, 200);
      assert.equal(data.stock, 'GOOG');
      assert.equal(data.likes, 1);
      assert.isObject(data.price);
    });

    it('1 stock with like again (ensure likes arent double counted)', async () => {
      const res = await request
        .execute(app)
        .get('/api/stock-prices')
        .query({ stock: 'GOOG', like: true });
      const data = res.body.stockData;
      assert.equal(res.status, 200);
      assert.equal(data.stock, 'GOOG');
      assert.equal(data.likes, 1);
      assert.isObject(data.price);
    });

    it('2 stocks', async () => {
      const res = await request
        .execute(app)
        .get('/api/stock-prices')
        .query({ stock: ['TSLA', 'MSFT'] });
      const data = res.body.stockData;
      const stocks = data.map((x: { stock: string }) => x.stock);
      assert.equal(res.status, 200);
      assert.includeMembers(stocks, ['TSLA', 'MSFT']);
      assert.isNumber(data[0].likes);
      assert.isNumber(data[1].likes);
      assert.equal(data[0].likes, 0);
      assert.equal(data[1].likes, 0);
      assert.isObject(data[0].price);
      assert.isObject(data[1].price);
    });

    it('2 stocks with like', async () => {
      const res = await request
        .execute(app)
        .get('/api/stock-prices')
        .query({ stock: ['TSLA', 'MSFT'], like: true });
      const data = res.body.stockData;
      const stocks = data.map((x: { stock: string }) => x.stock);
      assert.equal(res.status, 200);
      assert.includeMembers(stocks, ['TSLA', 'MSFT']);
      assert.isNumber(data[0].likes);
      assert.isNumber(data[1].likes);
      assert.equal(data[0].likes, 1);
      assert.equal(data[1].likes, 1);
      assert.isObject(data[0].price);
      assert.isObject(data[1].price);
    });
  });
});
