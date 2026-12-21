import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router';
import { defaultLocale, type Locale } from './locales';
import { translator, type Catalog, type MessageTree, type Translator } from './messages';
import { splitLocale } from './paths';

const LocaleContext = createContext<Locale>(defaultLocale);

let current: Locale = defaultLocale;

/**
 * The current locale outside React (plain-DOM charts, `data-view/frame.ts`). Set while the provider
 * renders, so code that runs during or after a render sees the page's locale.
 */
export function getLocale(): Locale {
	return current;
}

/**
 * Provides the locale of the current URL (`/es/…` → `es`) and keeps `<html lang>` in step. Mounted once,
 * inside the router.
 */
export function LocaleProvider({ children }: { children: ReactNode }) {
	const { pathname } = useLocation();
	const { locale } = splitLocale(pathname);
	current = locale;
	useEffect(() => {
		document.documentElement.lang = locale;
	}, [locale]);
	return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

/** Only for tests and isolated renders (e.g. `renderToString`) that have no router. */
export function StaticLocale({ locale, children }: { locale: Locale; children: ReactNode }) {
	current = locale;
	return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export function useLocale(): Locale {
	return useContext(LocaleContext);
}

/**
 * Messages of a catalog in the current locale:
 *
 *   const { t, rich, format, tree, locale } = useT(messages);
 *   t('verdict.yes')                       // "Palindrome" / "Palíndromo" / "Palindrom"
 *   t('why.same', { count: 7 })            // plural chosen with Intl.PluralRules
 *   rich('intro', { link: c => <a href="…">{c}</a> })
 *   format.number(1234.5), format.date(new Date(), { dateStyle: 'long' }), format.list(['a', 'b'])
 */
export function useT<E extends MessageTree>(catalog: Catalog<E>): Translator<E> {
	return translator(catalog, useLocale());
}
