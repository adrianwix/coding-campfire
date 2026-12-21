import { afterAll, beforeAll, describe, it } from 'vitest';
import * as chai from 'chai';
import { default as chaiHttp, request } from 'chai-http';
import { app } from '../src/app.js';
import { connectDb, disconnectDb } from '../src/db.js';

chai.use(chaiHttp);
const { expect } = chai;

describe('Exercise tracker API', function () {

  let userId: string;

  beforeAll(async () => {
    await connectDb();
  });
  afterAll(disconnectDb);

  it('POST /new-user creates a user', async () => {
    const res = await request
      .execute(app)
      .post('/api/exercise/new-user')
      .type('form')
      .send({ username: 'alice' });
    expect(res).to.have.status(200);
    expect(res.body.username).to.equal('alice');
    expect(res.body._id).to.be.a('string');
    userId = res.body._id;
  });

  it('GET /users lists all users', async () => {
    const res = await request.execute(app).get('/api/exercise/users');
    expect(res.body).to.be.an('array').with.lengthOf(1);
    expect(res.body[0].username).to.equal('alice');
  });

  it('POST /add adds exercises (with and without a date)', async () => {
    const a = await request
      .execute(app)
      .post('/api/exercise/add')
      .type('form')
      .send({ userId, description: 'run', duration: 30, date: '2018-01-10' });
    expect(a).to.have.status(200);
    expect(a.body.log[0]).to.include({ description: 'run', duration: 30, date: '2018-01-10' });

    const b = await request
      .execute(app)
      .post('/api/exercise/add')
      .type('form')
      .send({ userId, description: 'swim', duration: 45, date: '2018-02-20' });
    expect(b.body.log).to.have.lengthOf(2);

    const c = await request
      .execute(app)
      .post('/api/exercise/add')
      .type('form')
      .send({ userId, description: 'walk', duration: 10 });
    expect(c.body.log[0].date).to.be.a('string').and.not.empty;
  });

  it('GET /log returns the log with a count, and supports from/to/limit', async () => {
    const all = await request.execute(app).get('/api/exercise/log').query({ userId });
    expect(all.body.count).to.equal(3);
    expect(all.body.log).to.have.lengthOf(3);

    const ranged = await request
      .execute(app)
      .get('/api/exercise/log')
      .query({ userId, from: '2018-02-01', to: '2018-03-01' });
    expect(ranged.body.count).to.equal(1);
    expect(ranged.body.log[0].description).to.equal('swim');

    const limited = await request
      .execute(app)
      .get('/api/exercise/log')
      .query({ userId, limit: 1 });
    expect(limited.body.log).to.have.lengthOf(1);
  });

  it('GET /log without userId responds 404', async () => {
    const res = await request.execute(app).get('/api/exercise/log');
    expect(res).to.have.status(404);
  });
});
