import type { AddressInfo } from 'node:net';
import express from 'express';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mountBackend } from './express';
import type { Backend } from './types';

async function postReset(env: Record<string, string>) {
  for (const [k, v] of Object.entries(env)) vi.stubEnv(k, v);
  const reset = vi.fn(async () => {});
  const app = express();
  mountBackend(app, { routes: [], reset } as unknown as Backend);
  const server = app.listen(0);
  try {
    const { port } = server.address() as AddressInfo;
    const res = await fetch(`http://127.0.0.1:${port}/__reset`, { method: 'POST' });
    return { status: res.status, called: reset.mock.calls.length };
  } finally {
    server.close();
  }
}

describe('POST /__reset on the Node host', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('is not mounted unless explicitly enabled', async () => {
    expect(await postReset({ NODE_ENV: 'production', ALLOW_RESET: '' })).toEqual({ status: 404, called: 0 });
  });
  it('is mounted with ALLOW_RESET=1', async () => {
    expect(await postReset({ NODE_ENV: 'production', ALLOW_RESET: '1' })).toEqual({ status: 200, called: 1 });
  });
  it('is mounted under NODE_ENV=test', async () => {
    expect(await postReset({ NODE_ENV: 'test', ALLOW_RESET: '' })).toEqual({ status: 200, called: 1 });
  });
});
