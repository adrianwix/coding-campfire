import { isFilter } from './catalog';

/**
 * Remembers the index filter and the last ticket opened, so "Projects" (or Back) returns the visitor
 * to the same line with focus on the ticket they left from. Lives in sessionStorage: per tab, per visit.
 */
const KEY = 'pixel-station:index';

export interface IndexMemory {
	filter: string;
	slug: string | null;
}

export function readIndexMemory(): IndexMemory {
	try {
		const raw = JSON.parse(sessionStorage.getItem(KEY) ?? '{}') as Partial<IndexMemory>;
		return { filter: isFilter(raw.filter ?? null) ? raw.filter! : 'all', slug: raw.slug ?? null };
	} catch {
		return { filter: 'all', slug: null };
	}
}

export function writeIndexMemory(patch: Partial<IndexMemory>): void {
	try {
		sessionStorage.setItem(KEY, JSON.stringify({ ...readIndexMemory(), ...patch }));
	} catch {
		/* storage unavailable: nothing to restore later */
	}
}

/** The index URL for the remembered filter, e.g. `/?line=data`. */
export function indexHref(filter = readIndexMemory().filter): { pathname: string; search: string } {
	return { pathname: '/', search: filter === 'all' ? '' : `?line=${filter}` };
}

/** In-app navigations so far; restoring focus on Back only applies after one (not on a fresh load). */
let routes = 0;
export function countRoute(): void {
	routes++;
}
export function routesShown(): number {
	return routes;
}
