import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import * as chai from 'chai';
import { default as chaiHttp, request } from 'chai-http';
import { app, Url } from '../src/app.js';
import { connectDb, disconnectDb } from '../src/db.js';

chai.use(chaiHttp);
const { expect } = chai;

describe('URL shortener', function () {

  beforeAll(connectDb);
  afterAll(disconnectDb);
  beforeEach(async () => {
    await Url.deleteMany({});
  });

  it('POST /api/shorturl/new returns original_url and short_url', async () => {
    const res = await request
      .execute(app)
      .post('/api/shorturl/new')
      .type('form')
      .send({ url: 'http://localhost' });
    expect(res).to.have.status(200);
    expect(res.body.original_url).to.equal('http://localhost');
    expect(res.body.short_url).to.equal('1');
  });

  it('POST /api/shorturl/new returns an error for an invalid URL', async () => {
    const res = await request
      .execute(app)
      .post('/api/shorturl/new')
      .type('form')
      .send({ url: 'http://nonexistent.invalid' });
    expect(res.body).to.deep.equal({ error: 'invalid URL' });
  });

  it('POST /api/shorturl/new rejects URLs that are not http(s)', async () => {
    for (const url of ['javascript://localhost/%0aalert(1)', 'ftp://localhost/file']) {
      const res = await request.execute(app).post('/api/shorturl/new').type('form').send({ url });
      expect(res.body, url).to.deep.equal({ error: 'invalid URL' });
    }
  });

  it('GET /api/shorturl/:id redirects to the original URL', async () => {
    await request.execute(app).post('/api/shorturl/new').type('form').send({ url: 'http://localhost' });
    const res = await request.execute(app).get('/api/shorturl/1').redirects(0);
    expect(res).to.have.status(302);
    expect(res).to.have.header('location', 'http://localhost');
  });

  it('GET /api/shorturl/:id returns 404 for an unknown id', async () => {
    const res = await request.execute(app).get('/api/shorturl/99');
    expect(res).to.have.status(404);
  });
});
