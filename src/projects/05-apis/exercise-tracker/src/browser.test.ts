import 'fake-indexeddb/auto';
import { beforeAll, describe, expect, it } from 'vitest';
import { call } from '../../../../backend/testing';
import { backend } from './browser';

describe('Exercise Tracker in the browser host', () => {
  let userId: string;
  beforeAll(() => call(backend, 'POST', '/__reset'));

  it('creates a user and lists users', async () => {
    const created = await call(backend, 'POST', '/api/exercise/new-user', { form: { username: 'alice' } });
    expect(created.body.username).toBe('alice');
    userId = created.body._id;
    expect(userId).toMatch(/^[0-9a-f]{24}$/);
    const users = await call(backend, 'GET', '/api/exercise/users');
    expect(users.body).toHaveLength(1);
    expect(users.body[0].log).toBeUndefined();
  });

  it('adds exercises and reads the log with from/to/limit', async () => {
    await call(backend, 'POST', '/api/exercise/add', { form: { userId, description: 'run', duration: '30', date: '2018-01-10' } });
    await call(backend, 'POST', '/api/exercise/add', { form: { userId, description: 'swim', duration: '45', date: '2018-02-20' } });
    const walk = await call(backend, 'POST', '/api/exercise/add', { form: { userId, description: 'walk', duration: '10' } });
    expect(walk.body.log[0].date).toMatch(/^\d+$/);

    const all = await call(backend, 'GET', '/api/exercise/log', { query: { userId } });
    expect(all.body.count).toBe(3);
    const ranged = await call(backend, 'GET', '/api/exercise/log', { query: { userId, from: '2018-02-01', to: '2018-03-01' } });
    expect(ranged.body.log.map((e: { description: string }) => e.description)).toEqual(['swim']);
    const limited = await call(backend, 'GET', '/api/exercise/log', { query: { userId, limit: '1' } });
    expect(limited.body.log).toHaveLength(1);
  });

  it('answers 404 without a userId and a text error for a missing username', async () => {
    expect((await call(backend, 'GET', '/api/exercise/log')).status).toBe(404);
    const bad = await call(backend, 'POST', '/api/exercise/new-user', { form: {} });
    expect(bad).toMatchObject({ status: 400, text: 'Path `username` is required.' });
  });
});
