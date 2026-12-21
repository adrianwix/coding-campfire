/** The site's languages. English is the default and the source of every message. */
export const locales = ['en', 'es', 'de'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'en';

/** Each language's name in itself, for the switcher and `hreflang` labels. */
export const localeNames: Record<Locale, string> = {
	en: 'English',
	es: 'Español',
	de: 'Deutsch',
};

export function isLocale(value: unknown): value is Locale {
	return typeof value === 'string' && (locales as readonly string[]).includes(value);
}

/** localStorage key for an explicit choice made with the switcher. Only the locale code is stored. */
export const LOCALE_STORAGE_KEY = 'pixel-station:locale';
/** sessionStorage key: the browser-language redirect already ran in this tab. */
export const DETECTED_SESSION_KEY = 'pixel-station:locale-detected';

export function readStoredLocale(): Locale | null {
	try {
		const value = localStorage.getItem(LOCALE_STORAGE_KEY);
		return isLocale(value) ? value : null;
	} catch {
		return null;
	}
}

export function storeLocale(locale: Locale): void {
	try {
		localStorage.setItem(LOCALE_STORAGE_KEY, locale);
	} catch {
		/* private mode: the choice lasts for this visit (the URL carries it) */
	}
}
