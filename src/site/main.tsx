import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { DETECTED_SESSION_KEY, readStoredLocale } from './i18n/locales';
import { bootRedirect } from './i18n/paths';

// Scroll positions are handed over by the app (project pages open at the top, the index restores its
// own), inside the page transition; the browser's own restoration would land a frame late.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

/** Before the first render: send an unprefixed URL to the chosen or the browser's language (i18n/paths.ts). */
function redirectToLocale() {
	const base = import.meta.env.BASE_URL;
	const { pathname, search, hash } = window.location;
	if (!pathname.startsWith(base) && `${pathname}/` !== base) return;
	const path = `/${pathname.slice(base.length)}`;
	let detected = false;
	try {
		detected = sessionStorage.getItem(DETECTED_SESSION_KEY) === '1';
		sessionStorage.setItem(DETECTED_SESSION_KEY, '1');
	} catch {
		detected = true; // no storage: never guess, so the visitor is not sent back on every load
	}
	const target = bootRedirect({ path, stored: readStoredLocale(), languages: navigator.languages ?? [navigator.language], detected });
	if (target !== null) history.replaceState(history.state, '', `${base.replace(/\/$/, '')}${target}${search}${hash}`);
}
redirectToLocale();

createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<App />
	</StrictMode>,
);
