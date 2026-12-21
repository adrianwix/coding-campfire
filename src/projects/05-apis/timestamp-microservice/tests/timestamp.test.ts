import { describe, it } from 'vitest';
import * as chai from 'chai';
import { default as chaiHttp, request } from 'chai-http';
import { app } from '../src/app.js';

chai.use(chaiHttp);
const { expect } = chai;

describe('GET /api/timestamp/:date?', () => {
  it('returns unix and utc for a valid ISO date', async () => {
    const res = await request.execute(app).get('/api/timestamp/2015-12-15');
    expect(res).to.have.status(200);
    expect(res.body).to.deep.equal({
      unix: 1450137600000,
      utc: 'Tue, 15 Dec 2015 00:00:00 GMT',
    });
  });

  it('treats a numeric string as a unix timestamp (seconds)', async () => {
    const res = await request.execute(app).get('/api/timestamp/1450137600');
    expect(res.body.unix).to.equal(1450137600000);
    expect(res.body.utc).to.equal('Tue, 15 Dec 2015 00:00:00 GMT');
  });

  it('uses the current time when the date is empty', async () => {
    const before = Date.now();
    const res = await request.execute(app).get('/api/timestamp');
    expect(res).to.have.status(200);
    expect(res.body.unix).to.be.within(before, Date.now());
  });

  it('returns null / Invalid Date for an invalid date', async () => {
    const res = await request.execute(app).get('/api/timestamp/not-a-date');
    expect(res.body).to.deep.equal({ unix: null, utc: 'Invalid Date' });
  });
});
