import { useSyncExternalStore } from 'react';
import { colors, nightColors } from './tokens';

/**
 * Day and night. The theme lives on <html data-theme>, set before first paint by the inline script in
 * index.html (keep the two in step: the storage key, the default and the theme-color values). Night is the
 * default, whatever the system's scheme: the campfire is the point. The switch stores only a departure from
 * it (day); choosing night again clears the key.
 */
export type Theme = 'light' | 'dark';

export const THEME_KEY = 'pixel-station:theme';

/** What a first visit gets. */
export const DEFAULT_THEME: Theme = 'dark';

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
		if (theme === DEFAULT_THEME) localStorage.removeItem(THEME_KEY);
		else localStorage.setItem(THEME_KEY, theme);
	} catch {
		/* remembered for this page only */
	}
	apply(theme);
}

/** Apply the stored choice, or the default, and keep other tabs in step when the choice changes. Returns the cleanup. */
export function syncTheme(): () => void {
	const sync = () => apply(storedTheme() ?? DEFAULT_THEME);
	sync();
	const onStorage = (e: StorageEvent) => {
		if (e.key === THEME_KEY || e.key === null) sync();
	};
	window.addEventListener('storage', onStorage);
	return () => window.removeEventListener('storage', onStorage);
}

function subscribe(onChange: () => void): () => void {
	const observer = new MutationObserver(onChange);
	observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
	return () => observer.disconnect();
}

/** The theme on the page, re-rendering on every switch: canvases repaint with it. */
export function useTheme(): Theme {
	return useSyncExternalStore(subscribe, currentTheme, () => DEFAULT_THEME);
}
