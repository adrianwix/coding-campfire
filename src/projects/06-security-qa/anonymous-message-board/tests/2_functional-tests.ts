import { afterAll, beforeAll, describe, it } from 'vitest';
/*
 *       FILL IN EACH FUNCTIONAL TEST BELOW COMPLETELY
 *       -----[Keep the tests in the same order!]-----
 *       (if additional are added, keep them at the very end!)
 */

import * as chai from 'chai';
import { request } from 'chai-http';

// With NODE_ENV=test, POST /api/threads/:board returns the thread as JSON
process.env.NODE_ENV = 'test';

const { app } = await import('../src/server.js');
const { connectDb, disconnectDb } = await import('../src/db.js');
const { Thread } = await import('../src/models/Thread.js');

const assert: typeof chai.assert = chai.assert;

describe('Functional Tests', () => {
  let thread_id: string;

  beforeAll(async () => {
    await connectDb();
    await Thread.deleteMany({});
  });
  afterAll(async () => {
    await disconnectDb();
  });

  describe('API ROUTING FOR /api/threads/:board', () => {
    describe('POST', () => {
      it('Create a thread', async () => {
        const res = await request
          .execute(app)
          .post('/api/threads/general')
          .send({ text: 'Mocha test', delete_password: '123' });
        const data = res.body;
        // Save Thread Id in a "global" variable
        thread_id = data._id;

        assert.equal(res.status, 200);
        assert.equal(data.text, 'Mocha test');
        assert.equal(data.board, 'general');
        assert.isNotNull(data.created_on);
        assert.isNumber(Date.parse(data.created_on));
        assert.isNotNull(data.bumped_on);
        assert.isNumber(Date.parse(data.bumped_on));
        assert.equal(data.reported, false);
        assert.isBoolean(data.reported);
        assert.exists(data.delete_password);
        assert.isArray(data.replies);
      });
    });

    describe('GET', () => {
      it('Get array of threads', async () => {
        const res = await request.execute(app).get('/api/threads/general');
        const data = res.body[0];
        assert.equal(res.status, 200);
        assert.equal(data.text, 'Mocha test');
        assert.equal(data.board, 'general');
        assert.isNotNull(data.created_on);
        assert.isNumber(Date.parse(data.created_on));
        assert.isNotNull(data.bumped_on);
        assert.isNumber(Date.parse(data.bumped_on));
        assert.isArray(data.replies);
        assert.notExists(data.reported);
        assert.notExists(data.delete_password);
      });
    });

    describe('DELETE', () => {
      it('Delete thread', async () => {
        const res = await request
          .execute(app)
          .delete('/api/threads/general')
          .send({ thread_id, delete_password: '123' });
        assert.equal(res.status, 200);
        assert.equal(res.text, 'success');
        const res2 = await request.execute(app).get('/api/threads/general');
        assert.equal(res2.status, 200);
        assert.equal(res2.body[0].text, '[deleted]');
      });
    });

    describe('PUT', () => {
      it('Report thread', async () => {
        const res = await request
          .execute(app)
          .put('/api/threads/general')
          .send({ report_id: thread_id });
        assert.equal(res.status, 200);
        assert.equal(res.text, 'success');
      });
    });
  });

  describe('API ROUTING FOR /api/replies/:board', () => {
    let reply_id: string;
    describe('POST', () => {
      it('Create reply to a thread', async () => {
        const res = await request
          .execute(app)
          .post('/api/replies/general')
          .send({ text: 'Mocha Reply Test', delete_password: '123', thread_id });
        const data = res.body.replies[0];
        assert.equal(res.status, 200);
        assert.isArray(res.body.replies);
        assert.equal(res.body.replies.length, 1);
        assert.isTrue(res.body.reported);
        // Reply
        reply_id = data._id;
        assert.equal(data.text, 'Mocha Reply Test');
        // Reply - Reported
        assert.equal(data.reported, false);
        assert.isBoolean(data.reported);
        // Reply - Password
        assert.exists(data.delete_password);
        // Stored hashed, never as typed.
        assert.notEqual(data.delete_password, '123');
        assert.match(data.delete_password, /^pbkdf2-sha256\$/);
      });
    });

    describe('GET', () => {
      it('Get one thread with its replies', async () => {
        const res = await request
          .execute(app)
          .get('/api/replies/general')
          .query({ thread_id });
        const data = res.body;
        assert.equal(res.status, 200);
        assert.equal(data.text, '[deleted]');
        assert.equal(data.board, 'general');
        // Thread - Dates
        assert.isNotNull(data.created_on);
        assert.isNumber(Date.parse(data.created_on));
        assert.isNotNull(data.bumped_on);
        assert.isNumber(Date.parse(data.bumped_on));
        assert.isArray(data.replies);
        // No Reported nor delete_password
        assert.notExists(data.reported);
        assert.notExists(data.delete_password);
        // Reply
        assert.equal(data.replies[0].text, 'Mocha Reply Test');
        assert.notExists(data.replies[0].reported);
        assert.notExists(data.replies[0].delete_password);
      });
    });

    describe('PUT', () => {
      it('Report reply', async () => {
        const res = await request
          .execute(app)
          .put('/api/replies/general')
          .send({ thread_id, reply_id });
        assert.equal(res.status, 200);
        assert.equal(res.body.replies[0].reported, true);
      });
    });

    describe('DELETE', () => {
      it('Delete a reply', async () => {
        const res = await request
          .execute(app)
          .delete('/api/replies/general')
          .send({ thread_id, reply_id, delete_password: '123' });
        assert.equal(res.status, 200);
        assert.equal(res.body.replies[0].text, '[deleted]');
      });
    });
  });
});
