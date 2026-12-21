import { siteMessages } from '../site.i18n.ts';
import { locales, type Locale } from './locales.ts';
import { localizePath } from './paths.ts';

/**
 * What search engines need per page and language: `<html lang>`, a localized title and description,
 * and `hreflang` alternates for every language plus `x-default`. Used at build time to write each
 * language's HTML files (scripts/vite-service-worker.ts) and at run time to keep the head in step.
 */

export interface PageHead {
	lang: Locale;
	title: string;
	description: string;
	/** `{ hreflang, href }`; `href` is absolute when `origin` is given. */
	alternates: { hreflang: string; href: string }[];
	canonical: string;
}

type Projects = typeof siteMessages.en.projects;

/** `/drum-machine` (unprefixed router path) in `locale`, below `base`. */
export function pageHref(path: string, locale: Locale, base: string, origin = ''): string {
	const local = localizePath(path, locale);
	return `${origin}${base.replace(/\/$/, '')}${local === '/' ? '/' : local}`;
}

/** The head for a top-level page: `slug` is a project or site page slug, or null for the index. */
export function pageHead(slug: string | null, locale: Locale, base: string, origin = ''): PageHead {
	const m = siteMessages[locale];
	const path = slug ? `/${slug}` : '/';
	const project = slug ? (m.projects as Projects)[slug as keyof Projects] : undefined;
	const title = project ? m.meta.projectTitle.replace('{number} ', numberOf(slug!)).replace('{title}', project.title) : m.meta.title;
	return {
		lang: locale,
		title,
		description: m.meta.description,
		alternates: [
			...locales.map(l => ({ hreflang: l, href: pageHref(path, l, base, origin) })),
			{ hreflang: 'x-default', href: pageHref(path, 'en', base, origin) },
		],
		canonical: pageHref(path, locale, base, origin),
	};
}

const order = Object.keys(siteMessages.en.projects).filter(slug => slug !== 'thank-you');
function numberOf(slug: string): string {
	const i = order.indexOf(slug);
	return i < 0 ? '' : `${String(i + 1).padStart(2, '0')} `;
}

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Rewrites a built index.html for one page and language. */
export function localizeHtml(html: string, head: PageHead): string {
	const tags = [
		`<meta name="description" content="${escape(head.description)}" />`,
		`<link rel="canonical" href="${escape(head.canonical)}" />`,
		...head.alternates.map(a => `<link rel="alternate" hreflang="${a.hreflang}" href="${escape(a.href)}" />`),
	].join('\n    ');
	return html
		.replace(/<html lang="[^"]*"/, `<html lang="${head.lang}"`)
		.replace(/<title>[^<]*<\/title>/, `<title>${escape(head.title)}</title>`)
		.replace(/\s*<meta name="description"[^>]*>/, '')
		.replace(/\s*<\/head>/, `\n    ${tags}\n  </head>`);
}

/** Keeps the live document's description, canonical and alternates in step with the page (client side). */
export function applyHead(head: PageHead): void {
	const set = (selector: string, make: () => HTMLElement, attrs: Record<string, string>) => {
		let el = document.head.querySelector<HTMLElement>(selector);
		if (!el) {
			el = make();
			document.head.append(el);
		}
		for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
	};
	set('meta[name="description"]', () => document.createElement('meta'), { name: 'description', content: head.description });
	set('link[rel="canonical"]', () => document.createElement('link'), { rel: 'canonical', href: head.canonical });
	for (const alt of head.alternates) {
		set(`link[rel="alternate"][hreflang="${alt.hreflang}"]`, () => document.createElement('link'), { rel: 'alternate', hreflang: alt.hreflang, href: alt.href });
	}
}
