import 'fake-indexeddb/auto';
import { beforeAll, describe, expect, it } from 'vitest';
import { call } from '../../../../backend/testing';
import { backend } from './browser';

/** Every key at any depth of a JSON value. */
const keys = (v: unknown): string[] =>
  Array.isArray(v) ? v.flatMap(keys) : v && typeof v === 'object' ? Object.entries(v).flatMap(([k, x]) => [k, ...keys(x)]) : [];

describe('Anonymous Message Board in the browser host', () => {
  let threadId: string;
  let replyId: string;
  beforeAll(() => call(backend, 'POST', '/__reset'));

  it('posts a thread and lists it without secrets', async () => {
    const created = await call(backend, 'POST', '/api/threads/general', { form: { text: 'Hello', delete_password: 'pw' } });
    expect(created.status).toBe(200);
    expect(created.body).toMatchObject({ text: 'Hello', board: 'general', replies: [] });
    expect(created.body._id).toMatch(/^[0-9a-f]{24}$/);
    threadId = created.body._id;

    const list = await call(backend, 'GET', '/api/threads/general');
    expect(list.body[0]).toMatchObject({ text: 'Hello', replycount: 0 });
    expect(list.body[0].delete_password).toBeUndefined();
    expect(list.body[0].reported).toBeUndefined();
  });

  it('posts, reports and deletes a reply', async () => {
    const posted = await call(backend, 'POST', '/api/replies/general', { form: { thread_id: threadId, text: 'Reply', delete_password: 'rpw' } });
    expect(posted.body.replies).toHaveLength(1);
    replyId = posted.body.replies[0]._id;
    expect(replyId).toMatch(/^[0-9a-f]{24}$/);

    const thread = await call(backend, 'GET', '/api/replies/general', { query: { thread_id: threadId } });
    expect(thread.body.replies[0]).toMatchObject({ text: 'Reply' });
    expect(thread.body.replies[0].delete_password).toBeUndefined();

    const reported = await call(backend, 'PUT', '/api/replies/general', { form: { thread_id: threadId, reply_id: replyId } });
    expect(reported.body.replies[0]).toMatchObject({ text: 'Reply' });
    const wrong = await call(backend, 'DELETE', '/api/replies/general', { form: { thread_id: threadId, reply_id: replyId, delete_password: 'x' } });
    expect(wrong).toMatchObject({ status: 404, body: { error: 'Invalid Password' } });
    const deleted = await call(backend, 'DELETE', '/api/replies/general', { form: { thread_id: threadId, reply_id: replyId, delete_password: 'rpw' } });
    expect(deleted.body.replies[0].text).toBe('[deleted]');
  });

  it('never sends delete_password or reported in any response', async () => {
    const all = [] as unknown[];
    const send = async (...a: Parameters<typeof call>) => (all.push((await call(...a)).body), undefined);
    const t = (await call(backend, 'POST', '/api/threads/leak', { form: { text: 'T', delete_password: 'pw' } })).body;
    all.push(t);
    await send(backend, 'POST', '/api/replies/leak', { form: { thread_id: t._id, text: 'R', delete_password: 'rpw' } });
    const r = (await call(backend, 'GET', '/api/replies/leak', { query: { thread_id: t._id } })).body;
    await send(backend, 'PUT', '/api/replies/leak', { form: { thread_id: t._id, reply_id: r.replies[0]._id } });
    await send(backend, 'DELETE', '/api/replies/leak', { form: { thread_id: t._id, reply_id: r.replies[0]._id, delete_password: 'rpw' } });
    await send(backend, 'GET', '/api/threads/leak');
    await send(backend, 'GET', '/api/replies/leak', { query: { thread_id: t._id } });
    expect(all.length).toBe(6);
    const found = keys(all);
    expect(found).toContain('replies');
    expect(found).not.toContain('delete_password');
    expect(found).not.toContain('reported');
  });

  it('reports and deletes a thread', async () => {
    expect((await call(backend, 'PUT', '/api/threads/general', { form: { report_id: threadId } })).text).toBe('success');
    expect((await call(backend, 'DELETE', '/api/threads/general', { form: { thread_id: threadId, delete_password: 'pw' } })).text).toBe('success');
    expect((await call(backend, 'GET', '/api/threads/general')).body[0].text).toBe('[deleted]');
  });
});
