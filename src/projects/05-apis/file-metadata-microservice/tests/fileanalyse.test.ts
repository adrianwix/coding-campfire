import { describe, it } from 'vitest';
import * as chai from 'chai';
import { default as chaiHttp, request } from 'chai-http';
import { app } from '../src/app.js';

chai.use(chaiHttp);
const { expect } = chai;

describe('POST /api/fileanalyse', () => {
  it('returns name, type and size of the uploaded file', async () => {
    const res = await request
      .execute(app)
      .post('/api/fileanalyse')
      .attach('upfile', Buffer.from('hello world'), {
        filename: 'hello.txt',
        contentType: 'text/plain',
      });
    expect(res).to.have.status(200);
    expect(res.body).to.deep.equal({ name: 'hello.txt', type: 'text/plain', size: 11 });
  });

  it('responds 400 when no file is sent', async () => {
    const res = await request.execute(app).post('/api/fileanalyse');
    expect(res).to.have.status(400);
  });
});
