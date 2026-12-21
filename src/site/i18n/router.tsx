import { forwardRef, useCallback } from 'react';
import {
	Link as RouterLink,
	NavLink as RouterNavLink,
	Navigate as RouterNavigate,
	useNavigate as useRouterNavigate,
	type LinkProps,
	type NavigateFunction,
	type NavigateOptions,
	type NavLinkProps,
	type NavigateProps,
	type To,
} from 'react-router';
import { useLocale } from './context';
import type { Locale } from './locales';
import { localizePath } from './paths';

/** An absolute `to` (string or `{ pathname }`) in `locale`; relative ones already keep the prefix. */
export function localizeTo(to: To, locale: Locale): To {
	if (typeof to === 'string') return localizePath(to, locale);
	if (to.pathname === undefined) return to;
	return { ...to, pathname: localizePath(to.pathname, locale) };
}

/** `(path) => path in the current locale`, for hrefs built by hand. `/drum-machine` → `/es/drum-machine`. */
export function useLocalePath(): (path: string) => string {
	const locale = useLocale();
	return useCallback((path: string) => localizePath(path, locale), [locale]);
}

/** react-router's Link, keeping the current locale on absolute paths. Same props. */
export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link({ to, ...props }, ref) {
	return <RouterLink ref={ref} to={localizeTo(to, useLocale())} {...props} />;
});

/** react-router's NavLink, keeping the current locale on absolute paths. Same props. */
export const NavLink = forwardRef<HTMLAnchorElement, NavLinkProps>(function NavLink({ to, ...props }, ref) {
	return <RouterNavLink ref={ref} to={localizeTo(to, useLocale())} {...props} />;
});

/** react-router's Navigate, keeping the current locale. */
export function Navigate({ to, ...props }: NavigateProps) {
	return <RouterNavigate to={localizeTo(to, useLocale())} {...props} />;
}

/** react-router's useNavigate, keeping the current locale on absolute paths. */
export function useNavigate(): NavigateFunction {
	const navigate = useRouterNavigate();
	const locale = useLocale();
	return useCallback(
		((to: To | number, options?: NavigateOptions) =>
			typeof to === 'number' ? navigate(to) : navigate(localizeTo(to, locale), options)) as NavigateFunction,
		[navigate, locale],
	);
}
