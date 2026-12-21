import { handleRequest } from './browser';
import type { Backend } from './types';

export interface Call {
  json?: unknown;
  form?: Record<string, string>;
  multipart?: FormData;
  query?: Record<string, string | string[]>;
  headers?: Record<string, string>;
}

/** Sends a request through the browser host, the way the service worker does (no worker needed). */
export async function call(backend: Backend, method: string, path: string, options: Call = {}) {
  const url = new URL(`https://site.test/_api/x${path}`);
  for (const [k, v] of Object.entries(options.query ?? {})) [v].flat().forEach(x => url.searchParams.append(k, x));
  const headers = new Headers(options.headers);
  let body: BodyInit | undefined;
  if (options.json !== undefined) {
    headers.set('content-type', 'application/json');
    body = JSON.stringify(options.json);
  } else if (options.form) {
    headers.set('content-type', 'application/x-www-form-urlencoded');
    body = new URLSearchParams(options.form).toString();
  } else if (options.multipart) {
    body = options.multipart;
  }
  const res = await handleRequest(backend, new Request(url, { method, headers, body, redirect: 'manual' }), path, {
    language: 'de-DE,de',
    userAgent: 'TestBrowser/1.0',
  });
  const text = await res.text();
  let parsed: unknown = text;
  try {
    parsed = JSON.parse(text);
  } catch {
    // not JSON
  }
  return { status: res.status, text, body: parsed as any, headers: res.headers }; // eslint-disable-line @typescript-eslint/no-explicit-any
}
