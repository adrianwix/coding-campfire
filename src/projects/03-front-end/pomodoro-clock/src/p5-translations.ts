// p5 fetches translations of its friendly error messages when it loads (first from this site, then from a CDN).
// Both requests 404 and show up as console errors. This clock needs no translated messages, so store an empty
// translation under the key p5 looks for, before p5 is imported (ES modules run in import order).
try {
  const key = `${navigator.language}-${__P5_VERSION__}`;
  if (window.localStorage.getItem(key) === null) window.localStorage.setItem(key, '{}');
} catch {
  // storage unavailable: p5 falls back to fetching the translation
}
