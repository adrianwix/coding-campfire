import type { ComponentType } from 'react';
import { datasetsBySlug, fetchJson } from './datasets';
import { projects } from './projects';

/**
 * Route-chunk loading with one in-flight promise per project, shared by the router and every prefetch
 * (ticket hover, focus and touch, tickets in view at idle time, the Next project link). The promise
 * carries React's thenable fields once settled, so `use()` renders an already-loaded page without
 * suspending at all.
 */

type PageModule = { default: ComponentType };
export type Tracked<T> = Promise<T> & { status?: 'pending' | 'fulfilled' | 'rejected'; value?: T; reason?: unknown };

const pages = new Map<string, Tracked<PageModule>>();

/** Lazy pages that are not projects, by route slug. */
export const sitePages: Record<string, { title: string; load: () => Promise<PageModule> }> = {
	'thank-you': { title: 'A thank-you to freeCodeCamp', load: () => import('./thank-you/ThankYou') },
};
const loaders = new Map<string, () => Promise<PageModule>>([
	...projects.map(p => [p.slug, p.load] as const),
	...Object.entries(sitePages).map(([slug, page]) => [slug, page.load] as const),
]);

/**
 * A route's module (a project or a site page), loading it once. Returns null for slugs without a lazy page.
 * A failed load stays failed for the router (so the page can show its error) until Retry calls
 * forgetProject; a prefetch (`retryFailed`) tries again instead.
 */
export function loadProject(slug: string, { retryFailed = false }: { retryFailed?: boolean } = {}): Tracked<PageModule> | null {
	const existing = pages.get(slug);
	if (existing && !(retryFailed && existing.status === 'rejected')) return existing;
	const load = loaders.get(slug);
	if (!load) return null;
	const pending: Tracked<PageModule> = load();
	pending.status = 'pending';
	pending.then(
		mod => {
			pending.status = 'fulfilled';
			pending.value = mod;
		},
		reason => {
			pending.status = 'rejected';
			pending.reason = reason;
		},
	);
	pages.set(slug, pending);
	return pending;
}

/** Forget a failed or cached load (used by Retry). */
export function forgetProject(slug: string): void {
	pages.delete(slug);
}

/**
 * Warm a project: its route chunk and, with `data`, its chart datasets through the same cache the
 * chart reads from. Errors are left for the page itself to report.
 */
export function preloadProject(slug: string, { data = true }: { data?: boolean } = {}): void {
	loadProject(slug, { retryFailed: true })?.catch(() => {});
	if (data) for (const url of datasetsBySlug[slug] ?? []) fetchJson(url).catch(() => {});
}

interface NetworkInformation {
	saveData?: boolean;
	effectiveType?: string;
}

/** Speculative prefetching is skipped when the visitor asked to save data or the connection is 2G-slow. */
export function canPrefetchIdle(): boolean {
	const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection;
	if (!connection) return true;
	if (connection.saveData) return false;
	return !/(^|-)2g$/.test(connection.effectiveType ?? '');
}

export function whenIdle(callback: () => void): () => void {
	if (typeof window.requestIdleCallback === 'function') {
		const id = window.requestIdleCallback(callback, { timeout: 4000 });
		return () => window.cancelIdleCallback(id);
	}
	const id = globalThis.setTimeout(callback, 250);
	return () => globalThis.clearTimeout(id);
}

/** Handlers that warm a project on intent: pointer over, keyboard focus or the first touch. */
export function intentHandlers(slug: string) {
	const warm = () => preloadProject(slug);
	return { onPointerEnter: warm, onFocus: warm, onTouchStart: warm };
}
