import 'fake-indexeddb/auto';
import { beforeAll, describe, expect, it } from 'vitest';
import { call } from '../../../../backend/testing';
import { backend } from './browser';

describe('Issue Tracker in the browser host', () => {
  beforeAll(() => call(backend, 'POST', '/__reset'));

  it('creates issues, lists and filters them', async () => {
    const a = await call(backend, 'POST', '/api/issues/apitest', {
      form: { issue_title: 'Title', issue_text: 'text', created_by: 'me', assigned_to: 'you', status_text: 'In QA' },
    });
    expect(a.status).toBe(200);
    expect(a.body).toMatchObject({ issue_title: 'Title', assigned_to: 'you', open: true });
    expect(a.body._id).toMatch(/^[0-9a-f]{24}$/);
    await call(backend, 'POST', '/api/issues/apitest', { form: { issue_title: 'Other', issue_text: 't', created_by: 'me' } });

    const all = await call(backend, 'GET', '/api/issues/apitest');
    expect(all.body).toHaveLength(2);
    const filtered = await call(backend, 'GET', '/api/issues/apitest', { query: { issue_title: 'Title', open: 'true' } });
    expect(filtered.body.map((i: { issue_title: string }) => i.issue_title)).toEqual(['Title']);
  });

  it('rejects an issue without required fields', async () => {
    const res = await call(backend, 'POST', '/api/issues/apitest', { form: { issue_title: 'Title' } });
    expect(res.status).toBe(404);
    expect(res.body._message).toBe('Project validation failed');
  });

  it('updates (closes) and deletes an issue', async () => {
    const list = await call(backend, 'GET', '/api/issues/apitest');
    const id = list.body[0]._id;
    const put = await call(backend, 'PUT', '/api/issues/apitest', { form: { _id: id, open: 'false' } });
    expect(put.body).toMatchObject({ message: 'successfully updated', updatedFields: 2 });
    expect((await call(backend, 'GET', '/api/issues/apitest', { query: { open: 'false' } })).body).toHaveLength(1);
    expect(await call(backend, 'PUT', '/api/issues/apitest', { form: {} })).toMatchObject({ status: 400, text: 'no updated field sent' });

    const del = await call(backend, 'DELETE', '/api/issues/apitest', { form: { _id: id } });
    expect(del.body.message).toBe('valid _id');
    expect((await call(backend, 'GET', '/api/issues/apitest')).body).toHaveLength(1);
    expect(await call(backend, 'DELETE', '/api/issues/apitest', { form: {} })).toMatchObject({ status: 400, text: '_id error' });
  });
});
