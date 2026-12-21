import { describe, it } from 'vitest';
import * as chai from 'chai';
import { default as chaiHttp, request } from 'chai-http';
import { app } from '../src/app.js';

chai.use(chaiHttp);
const { expect } = chai;

describe('GET /api/whoami', () => {
  it('returns ipaddress, language and software', async () => {
    const res = await request
      .execute(app)
      .get('/api/whoami')
      .set('Accept-Language', 'en-US,en;q=0.5')
      .set('User-Agent', 'TestAgent/1.0');
    expect(res).to.have.status(200);
    expect(res.body.language).to.equal('en-US,en;q=0.5');
    expect(res.body.software).to.equal('TestAgent/1.0');
    expect(res.body.ipaddress).to.be.a('string').and.not.empty;
  });
});
