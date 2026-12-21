import { defaultLocale, isLocale, type Locale } from './locales.ts';

/**
 * Locale prefixes in router paths (below the base, e.g. `/coding-campfire`). English has no prefix;
 * Spanish and German live under `/es/…` and `/de/…`. Pure functions, unit-tested in i18n.test.ts.
 */

const PREFIX = /^\/(es|de)(?=[/?#]|$)/;

/** Splits `/es/drum-machine` into `{ locale: 'es', path: '/drum-machine' }`; unprefixed paths are English. */
export function splitLocale(pathname: string): { locale: Locale; path: string } {
	const match = PREFIX.exec(pathname);
	if (!match) return { locale: defaultLocale, path: pathname || '/' };
	const rest = pathname.slice(match[0].length);
	return { locale: match[1] as Locale, path: rest.startsWith('/') ? rest : `/${rest}` };
}

/**
 * An absolute in-app path (`/drum-machine`, `/?line=data`, `/#projects`) in `locale`. Relative paths and
 * full URLs are returned unchanged, and an already prefixed path is re-prefixed, so it is idempotent.
 * The index of a prefixed locale is `/es/`, with the trailing slash, which GitHub Pages serves directly.
 */
export function localizePath(path: string, locale: Locale): string {
	if (!path.startsWith('/') || path.startsWith('//')) return path;
	const bare = splitLocale(path).path;
	if (locale === defaultLocale) return bare;
	return `/${locale}${bare}`;
}

/** The locale a list of browser languages (`navigator.languages`) prefers: the first one the site has. */
export function detectLocale(languages: readonly string[]): Locale {
	for (const tag of languages) {
		const primary = tag.toLowerCase().split(/[-_]/)[0];
		if (isLocale(primary)) return primary;
	}
	return defaultLocale;
}

export interface BootState {
	/** The router path on load (below the base), with search and hash. */
	path: string;
	/** An explicit choice from the switcher, if any. */
	stored: Locale | null;
	/** `navigator.languages`. */
	languages: readonly string[];
	/** The browser-language redirect already ran in this tab. */
	detected: boolean;
}

/**
 * Where to send a page load, or null to stay. The rules:
 * - A prefixed URL (`/es/…`, `/de/…`) is never redirected: a shared link opens in its language.
 * - `/en/…` is not a real prefix: it goes to the unprefixed English URL.
 * - On an unprefixed (English) URL, an explicit choice wins: it goes to that language.
 * - Without a choice, the first visit in a tab goes once to the browser's language, if the site has it.
 */
export function bootRedirect({ path, stored, languages, detected }: BootState): string | null {
	if (/^\/en(?=[/?#]|$)/.test(path)) {
		const rest = path.slice(3);
		return rest.startsWith('/') ? rest : `/${rest}`;
	}
	const { locale } = splitLocale(path);
	if (locale !== defaultLocale) return null;
	const target = stored ?? (detected ? defaultLocale : detectLocale(languages));
	return target === defaultLocale ? null : localizePath(path, target);
}
