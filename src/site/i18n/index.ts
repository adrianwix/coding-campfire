/**
 * Coding Campfire i18n: English at the root, Spanish under /es/, German under /de/. See docs/i18n.md.
 *
 *   import { useT, Link } from '../../../site/i18n';
 *   import { messages } from './i18n';
 *   const { t } = useT(messages);
 */
export { locales, defaultLocale, localeNames, isLocale, type Locale } from './locales';
export { splitLocale, localizePath, detectLocale } from './paths';
export {
	translator,
	formatters,
	type Catalog,
	type Translation,
	type MessageTree,
	type MessageKey,
	type PluralForms,
	type Translator,
	type Formatters,
} from './messages';
export { LocaleProvider, StaticLocale, useLocale, useT, getLocale } from './context';
export { Link, NavLink, Navigate, useNavigate, useLocalePath, localizeTo } from './router';
