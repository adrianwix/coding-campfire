import { describe, expect, it } from 'vitest';
import { call } from '../../../../backend/testing';
import { backend } from './browser';

describe('File Metadata in the browser host', () => {
  it('returns name, type and size of the uploaded File', async () => {
    const form = new FormData();
    form.append('upfile', new File(['hello world'], 'hello.txt', { type: 'text/plain' }));
    const res = await call(backend, 'POST', '/api/fileanalyse', { multipart: form });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ name: 'hello.txt', type: 'text/plain', size: 11 });
  });

  it('responds 400 when no file is sent', async () => {
    expect((await call(backend, 'POST', '/api/fileanalyse')).status).toBe(400);
  });
});
