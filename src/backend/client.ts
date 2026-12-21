// What the site's pages use to call a project's API. The same code works on every host:
//  - default: the in-browser backend (service worker), with an in-page fallback until the worker controls the page
//  - `VITE_BACKEND=node npm run dev`: the real Node servers, proxied by Vite
import { handleRequest } from './browser';
import { apiPrefix } from './types';

export const USE_NODE = import.meta.env.VITE_BACKEND === 'node';

const base = import.meta.env.BASE_URL;

/** The URL prefix of a project's API, e.g. `/coding-campfire/_api/issue-tracker`. */
export const apiBase = (slug: string) => apiPrefix(slug, base);

type Mode = 'worker' | 'page';
let ready: Promise<Mode> | undefined;

/**
 * Node mode: a worker registered earlier by `npm run dev` on this origin would keep answering `/_api/...` from
 * IndexedDB. Unregister it and reload once so the page's requests reach the network.
 */
async function dropServiceWorker(): Promise<void> {
  if (!('serviceWorker' in navigator)) return;
  try {
    const controlled = !!navigator.serviceWorker.controller;
    const regs = (await navigator.serviceWorker.getRegistrations()).filter(r => new URL(r.scope).pathname === base);
    await Promise.all(regs.map(r => r.unregister()));
    if (!controlled) sessionStorage.removeItem('ps-sw-dropped');
    if (controlled && !sessionStorage.getItem('ps-sw-dropped')) {
      sessionStorage.setItem('ps-sw-dropped', '1');
      location.reload();
      await new Promise(() => {}); // the page is going away: never let a request through the old worker
    }
  } catch (err) {
    console.warn('Could not remove the old service worker', err);
  }
}

/** Registers the service worker and waits until it controls the page; `page` means answer in the page instead. */
export function startBackend(): Promise<Mode> {
  return (ready ??= (async (): Promise<Mode> => {
    if (USE_NODE) {
      await dropServiceWorker();
      return 'page';
    }
    if (!('serviceWorker' in navigator)) return 'page';
    try {
      const hadWorker = !!(await navigator.serviceWorker.getRegistration(base))?.active;
      await navigator.serviceWorker.register(`${base}sw.js`, { scope: base });
      // `ready` never settles when the browser silently refuses the worker: don't wait forever.
      const active = await Promise.race([navigator.serviceWorker.ready, new Promise<null>(r => setTimeout(() => r(null), 5000))]);
      if (!active) return 'page';
      if (navigator.serviceWorker.controller) return 'worker';
      // A page loaded before the worker's first activation is claimed by it a moment later. A forced reload
      // (shift-reload) is never controlled although the worker is active, so don't wait for that.
      if (!hadWorker) {
        const claimed = await new Promise<boolean>(resolve => {
          const timer = setTimeout(() => resolve(false), 3000);
          navigator.serviceWorker.addEventListener(
            'controllerchange',
            () => {
              clearTimeout(timer);
              resolve(true);
            },
            { once: true },
          );
          if (navigator.serviceWorker.controller) resolve(true);
        });
        if (claimed) return 'worker';
      }
    } catch (err) {
      console.warn('Service worker unavailable, answering API calls in the page', err);
    }
    return 'page';
  })());
}

/** Whether links to the API (e.g. a short URL redirect) will be answered by the worker when followed. */
export const workerControls = () => !USE_NODE && !!navigator.serviceWorker?.controller;

/** fetch() for `<project API>/<path>`; path starts with `/`, e.g. `/api/issues/apitest?open=true`. */
export async function apiFetch(slug: string, path: string, init?: RequestInit): Promise<Response> {
  const url = `${apiBase(slug)}${path}`;
  if (USE_NODE) {
    await startBackend();
    return fetch(url, init);
  }
  if ((await startBackend()) === 'worker') return fetch(url, init);
  const { backends } = await import('./registry');
  const backend = backends[slug];
  const request = new Request(new URL(url, location.href), init);
  const subPath = new URL(request.url).pathname.slice(apiBase(slug).length) || '/';
  return handleRequest(backend, request, subPath, {
    language: navigator.languages?.join(',') || navigator.language,
    userAgent: navigator.userAgent,
  });
}

/** Parses a JSON response, whatever its status. */
export async function apiJson<T = unknown>(slug: string, path: string, init?: RequestInit): Promise<{ status: number; ok: boolean; body: T }> {
  const res = await apiFetch(slug, path, init);
  const raw = await res.text();
  let body: unknown = raw;
  try {
    body = JSON.parse(raw);
  } catch {
    // plain text answer
  }
  return { status: res.status, ok: res.ok, body: body as T };
}

/** Deletes the project's data in this browser ("Reset this project's data"). */
export async function resetProject(slug: string): Promise<void> {
  await apiFetch(slug, '/__reset', { method: 'POST' });
}
