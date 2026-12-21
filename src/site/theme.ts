import { useSyncExternalStore } from 'react';
import { colors, nightColors } from './tokens';

/**
 * Day and night. The theme lives on <html data-theme>, set before first paint by the inline script in
 * index.html (keep the two in step: the storage key and the theme-color values). With nothing stored the
 * page follows the system's colour scheme, live; the switch stores the visitor's choice, and choosing the
 * system's own scheme again clears it, so the page goes back to following the system.
 */
export type Theme = 'light' | 'dark';

export const THEME_KEY = 'pixel-station:theme';

const darkQuery = () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null);

export function systemTheme(): Theme {
	return darkQuery()?.matches ? 'dark' : 'light';
}

function storedTheme(): Theme | null {
	try {
		const t = localStorage.getItem(THEME_KEY);
		return t === 'light' || t === 'dark' ? t : null;
	} catch {
		return null;
	}
}

export function currentTheme(): Theme {
	if (typeof document === 'undefined') return 'light';
	return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

function apply(theme: Theme): void {
	const root = document.documentElement;
	if (root.dataset.theme === theme) return;
	root.dataset.theme = theme;
	for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
		meta.content = (theme === 'dark' ? nightColors : colors).paper;
	}
}

export function setTheme(theme: Theme): void {
	try {
		if (theme === systemTheme()) localStorage.removeItem(THEME_KEY);
		else localStorage.setItem(THEME_KEY, theme);
	} catch {
		/* remembered for this page only */
	}
	apply(theme);
}

/** While nothing is stored, follow the system's scheme as it changes. Returns the cleanup. */
export function followSystem(): () => void {
	const mq = darkQuery();
	if (!mq) return () => {};
	const sync = () => apply(storedTheme() ?? systemTheme());
	sync();
	mq.addEventListener('change', sync);
	return () => mq.removeEventListener('change', sync);
}

function subscribe(onChange: () => void): () => void {
	const observer = new MutationObserver(onChange);
	observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
	return () => observer.disconnect();
}

/** The theme on the page, re-rendering on every switch: canvases repaint with it. */
export function useTheme(): Theme {
	return useSyncExternalStore(subscribe, currentTheme, () => 'light');
}
