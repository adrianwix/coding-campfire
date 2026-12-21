import { stopBySlug } from './catalog';

/**
 * Which way a navigation goes, for the page transition (styles/transitions.css reads it from
 * `html[data-nav]`): `open` from the index into a project, `close` back out, `forward` and `back`
 * between projects, `swap` for anything else. Previous and Next leave a hint, so wrapping from 01 to
 * 26 still reads as a step back.
 */
export type NavDirection = 'open' | 'close' | 'forward' | 'back' | 'swap';

let hint: NavDirection | null = null;

export function setNavHint(direction: NavDirection): void {
	hint = direction;
}

/** The page a pathname belongs to: a project slug, `index`, or the first path segment. */
export function pageKey(pathname: string): string {
	return pathname.replace(/^\/+/, '').split('/')[0] || 'index';
}

export function navDirection(from: string, to: string): NavDirection {
	const given = hint;
	hint = null;
	const a = stopBySlug.get(from);
	const b = stopBySlug.get(to);
	if (a && b) return given === 'forward' || given === 'back' ? given : b.index > a.index ? 'forward' : 'back';
	if (from === 'index' && b) return 'open';
	if (a && to === 'index') return 'close';
	return 'swap';
}
