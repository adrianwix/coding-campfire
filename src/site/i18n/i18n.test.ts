import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { bootRedirect, detectLocale, localizePath, splitLocale } from './paths';
import { localizeTo } from './router';
import { translator, type Catalog } from './messages';
import { catalogProblems } from './testing';
import { localizeHtml, pageHead } from './head';

describe('locale paths', () => {
	it('splits the prefix off a router path', () => {
		expect(splitLocale('/es/drum-machine')).toEqual({ locale: 'es', path: '/drum-machine' });
		expect(splitLocale('/de')).toEqual({ locale: 'de', path: '/' });
		expect(splitLocale('/de/')).toEqual({ locale: 'de', path: '/' });
		expect(splitLocale('/drum-machine')).toEqual({ locale: 'en', path: '/drum-machine' });
		expect(splitLocale('/')).toEqual({ locale: 'en', path: '/' });
		// Only a whole segment is a prefix.
		expect(splitLocale('/estonia')).toEqual({ locale: 'en', path: '/estonia' });
		expect(splitLocale('/en/drum-machine').locale).toBe('en');
	});

	it('prefixes absolute paths and leaves the rest alone', () => {
		expect(localizePath('/drum-machine', 'es')).toBe('/es/drum-machine');
		expect(localizePath('/', 'de')).toBe('/de/');
		expect(localizePath('/?line=data', 'es')).toBe('/es/?line=data');
		expect(localizePath('/#projects', 'de')).toBe('/de/#projects');
		expect(localizePath('/issue-tracker/apitest?open=true', 'de')).toBe('/de/issue-tracker/apitest?open=true');
		expect(localizePath('/drum-machine', 'en')).toBe('/drum-machine');
		// Idempotent, and switching language swaps the prefix.
		expect(localizePath('/es/drum-machine', 'es')).toBe('/es/drum-machine');
		expect(localizePath('/es/drum-machine', 'de')).toBe('/de/drum-machine');
		expect(localizePath('/es/drum-machine', 'en')).toBe('/drum-machine');
		expect(localizePath('/es/', 'en')).toBe('/');
		// Relative paths keep the current prefix by themselves; external URLs are not ours.
		expect(localizePath('match', 'es')).toBe('match');
		expect(localizePath('../b/general', 'es')).toBe('../b/general');
		expect(localizePath('https://example.com/x', 'es')).toBe('https://example.com/x');
		expect(localizePath('//example.com/x', 'es')).toBe('//example.com/x');
	});

	it('localizes Link targets, strings and objects', () => {
		expect(localizeTo('/thank-you', 'de')).toBe('/de/thank-you');
		expect(localizeTo({ pathname: '/', search: '?line=apis', hash: '#projects' }, 'es')).toEqual({
			pathname: '/es/',
			search: '?line=apis',
			hash: '#projects',
		});
		expect(localizeTo({ search: '?line=apis' }, 'es')).toEqual({ search: '?line=apis' });
		expect(localizeTo('b/general', 'de')).toBe('b/general');
	});
});

describe('locale detection and the first-visit redirect', () => {
	it('takes the first browser language the site has', () => {
		expect(detectLocale(['de-AT', 'en-US'])).toBe('de');
		expect(detectLocale(['fr-FR', 'es-VE', 'en'])).toBe('es');
		expect(detectLocale(['ES'])).toBe('es');
		expect(detectLocale(['fr', 'it'])).toBe('en');
		expect(detectLocale([])).toBe('en');
	});

	const visit = (path: string, more: Partial<Parameters<typeof bootRedirect>[0]> = {}) =>
		bootRedirect({ path, stored: null, languages: ['en-US'], detected: false, ...more });

	it('sends a first visit to a root URL to the browser language, once', () => {
		expect(visit('/drum-machine', { languages: ['es-VE', 'es'] })).toBe('/es/drum-machine');
		expect(visit('/', { languages: ['de-DE'] })).toBe('/de/');
		expect(visit('/drum-machine', { languages: ['de-DE'], detected: true })).toBeNull();
		expect(visit('/drum-machine')).toBeNull();
	});

	it('never redirects a prefixed link away', () => {
		expect(visit('/es/drum-machine', { languages: ['de-DE'] })).toBeNull();
		expect(visit('/de/', { stored: 'es' })).toBeNull();
		expect(visit('/es/thank-you', { stored: 'en' })).toBeNull();
	});

	it('lets an explicit choice win over detection', () => {
		expect(visit('/drum-machine', { stored: 'de', languages: ['es'] })).toBe('/de/drum-machine');
		expect(visit('/drum-machine', { stored: 'en', languages: ['es'] })).toBeNull();
		// Even after the one-time detection ran.
		expect(visit('/thank-you', { stored: 'es', detected: true })).toBe('/es/thank-you');
	});

	it('sends /en/… to the unprefixed English URL', () => {
		expect(visit('/en/drum-machine')).toBe('/drum-machine');
		expect(visit('/en')).toBe('/');
	});
});

const en = {
	hello: 'Hello, {name}!',
	count: { one: '{count} project', other: '{count} projects' },
	note: 'Read <link>the note</link> by {who}.',
	group: { deep: 'Deep' },
} as const;
const sample = {
	en,
	es: {
		hello: '¡Hola, {name}!',
		count: { one: '{count} proyecto', other: '{count} proyectos' },
		note: 'Lee <link>la nota</link> de {who}.',
		group: { deep: 'Profundo' },
	},
	de: {
		hello: 'Hallo, {name}!',
		count: { one: '{count} Projekt', other: '{count} Projekte' },
		note: 'Lies <link>den Text</link> von {who}.',
		group: { deep: 'Tief' },
	},
} satisfies Catalog<typeof en>;

describe('translator', () => {
	it('fills placeholders and picks plurals with Intl.PluralRules', () => {
		const es = translator(sample, 'es');
		expect(es.t('hello', { name: 'Ana' })).toBe('¡Hola, Ana!');
		expect(es.t('count', { count: 1 })).toBe('1 proyecto');
		expect(es.t('count', { count: 26 })).toBe('26 proyectos');
		expect(translator(sample, 'de').t('count', { count: 1234 })).toBe('1.234 Projekte');
		expect(translator(sample, 'en').t('count', { count: 1234 })).toBe('1,234 projects');
		expect(es.t('group.deep')).toBe('Profundo');
	});

	it('renders rich messages with tags and node params', () => {
		const de = translator(sample, 'de');
		const html = renderToStaticMarkup(
			createElement(Fragment, null, de.rich('note', { who: createElement('b', null, 'Adrian'), link: c => createElement('a', { href: '#n' }, c) })),
		);
		expect(html).toBe('Lies <a href="#n">den Text</a> von <b>Adrian</b>.');
	});

	it('falls back to English for a missing message', () => {
		const broken = { ...sample, de: { ...sample.de, group: {} } } as unknown as typeof sample;
		expect(translator(broken, 'de').t('group.deep')).toBe('Deep');
		expect(translator(broken, 'de').tree.group.deep).toBe('Deep');
	});

	it('formats numbers, dates and lists for the locale', () => {
		const { format } = translator(sample, 'de');
		expect(format.number(0.75)).toBe('0,75');
		expect(format.list(['A', 'B', 'C'])).toBe('A, B und C');
		expect(translator(sample, 'es').format.date(Date.UTC(2018, 0, 15), { dateStyle: 'long', timeZone: 'UTC' })).toBe('15 de enero de 2018');
	});
});

describe('catalog checks', () => {
	it('reports empty, untranslated and mismatched messages', () => {
		const bad = {
			en,
			es: { ...sample.es, hello: 'Hello, {name}!', group: { deep: ' ' } },
			de: { ...sample.de, hello: 'Hallo!', note: 'Lies den Text von {who}.' },
		} as unknown as Catalog;
		expect(catalogProblems(bad)).toEqual([
			'es.hello: same as English ("Hello, {name}!")',
			'es.group.deep: empty',
			'de.hello: placeholders differ from English',
			'de.note: tags differ from English',
		]);
		expect(catalogProblems({ ...bad, same: ['hello'] } as Catalog)).not.toContain('es.hello: same as English ("Hello, {name}!")');
	});
});

describe('page heads for search engines', () => {
	it('localizes the title and lists every language', () => {
		const head = pageHead('drum-machine', 'es', '/coding-campfire/', 'https://example.test');
		expect(head.lang).toBe('es');
		expect(head.title).toBe('08 Caja de ritmos · Coding Campfire');
		expect(head.canonical).toBe('https://example.test/coding-campfire/es/drum-machine');
		expect(head.alternates).toEqual([
			{ hreflang: 'en', href: 'https://example.test/coding-campfire/drum-machine' },
			{ hreflang: 'es', href: 'https://example.test/coding-campfire/es/drum-machine' },
			{ hreflang: 'de', href: 'https://example.test/coding-campfire/de/drum-machine' },
			{ hreflang: 'x-default', href: 'https://example.test/coding-campfire/drum-machine' },
		]);
		expect(pageHead(null, 'de', '/').canonical).toBe('/de/');
	});

	it('rewrites the built HTML', () => {
		const html = '<html lang="en">\n  <head>\n    <title>Coding Campfire</title>\n  </head>\n</html>';
		const out = localizeHtml(html, pageHead(null, 'de', '/'));
		expect(out).toContain('<html lang="de"');
		expect(out).toContain('<title>Coding Campfire · freeCodeCamp-Projekte von Adrian Wix</title>');
		expect(out).toContain('<link rel="alternate" hreflang="es" href="/es/" />');
		expect(out).toContain('<meta name="description" content="Die 26');
	});
});
