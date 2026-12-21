/// <reference lib="webworker" />
// The service worker: answers fetches to `<site>/_api/<project>/...` with the project's backend.
// Everything else passes through untouched.
import { handleRequest } from './browser';
import { backends, parseApiPath } from './registry';

declare const self: ServiceWorkerGlobalScope;

// The registration scope is the site's base path, e.g. `/` or `/coding-campfire/`.
const apiRoot = new URL('_api', self.registration.scope).pathname;

// Take over without waiting for old tabs to close, so an update is live immediately.
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  const target = parseApiPath(url.pathname, apiRoot);
  if (!target) return;
  event.respondWith(
    handleRequest(backends[target.slug], event.request, target.subPath, {
      language: self.navigator.languages?.join(',') || self.navigator.language,
      userAgent: self.navigator.userAgent,
    }),
  );
});
