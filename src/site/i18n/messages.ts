import { Fragment, createElement, type ReactNode } from 'react';
import type { Locale } from './locales';

/**
 * Typed message catalogs: English is the source of truth, Spanish and German are typed against it.
 *
 * A catalog is a tree of messages. A leaf is either
 * - a string, with `{name}` placeholders (`'Showing {count} projects'`) and, for `rich()`, `<tag>…</tag>`
 *   spans (`'<link>freeCodeCamp</link> was free'`), or
 * - a plural: an object with an `other` form and any other CLDR forms the language needs
 *   (`{ one: '{count} project', other: '{count} projects' }`), chosen with `Intl.PluralRules` from the
 *   `count` param.
 * Keys are joined with dots (`'verdict.yes'`). A nested object with an `other` string is a plural, so don't
 * name a group's key `other`.
 */

export type PluralCategory = Intl.LDMLPluralRule;
export type PluralForms = { readonly [C in PluralCategory]?: string } & { readonly other: string };
export type Leaf = string | PluralForms;
export interface MessageTree {
	readonly [key: string]: Leaf | MessageTree;
}

/** Every dotted key of a tree's leaves, e.g. `'board.verdict' | 'board.why'`. */
export type MessageKey<T> = {
	[K in keyof T & string]: T[K] extends string ? K : T[K] extends { readonly other: string } ? K : `${K}.${MessageKey<T[K]>}`;
}[keyof T & string];

/** The leaf at a dotted key. */
export type MessageAt<T, K extends string> = K extends `${infer H}.${infer R}`
	? H extends keyof T
		? MessageAt<T[H], R>
		: never
	: K extends keyof T
		? T[K]
		: never;

/** `{name}` placeholders of a string literal (identifiers only, so JSON such as `{"a":1}` is text). */
type NamesIn<S> = S extends `${string}{${infer P}}${infer Rest}`
	? (P extends '' | `${string}${' ' | '"' | ':' | ',' | '{' | "'"}${string}` ? never : P) | NamesIn<Rest>
	: never;
/** `<tag>` names of a string literal. */
type TagsIn<S> = S extends `${string}<${infer T}>${infer Rest}` ? (T extends `/${string}` | '' | `${string}${' ' | '='}${string}` ? never : T) | TagsIn<Rest> : never;

type LeafNames<L> = L extends string ? NamesIn<L> : L extends PluralForms ? 'count' | NamesIn<L[keyof L]> : never;
type LeafTags<L> = L extends string ? TagsIn<L> : L extends PluralForms ? TagsIn<L[keyof L]> : never;

/** Interpolated values: numbers are formatted for the locale (`1,234` / `1.234`). */
export type Value = string | number;

export type ParamsFor<L, V = Value> = [LeafNames<L>] extends [never]
	? [params?: Record<string, never>]
	: [params: { readonly [P in LeafNames<L>]: P extends 'count' ? number : V }];

export type RichParamsFor<L> = [LeafNames<L> | LeafTags<L>] extends [never]
	? [params?: Record<string, never>]
	: [
			params: { readonly [P in LeafNames<L>]: P extends 'count' ? number : Value | ReactNode } & {
				readonly [T in LeafTags<L>]: (chunks: ReactNode) => ReactNode;
			},
		];

type UnionToIntersection<U> = (U extends unknown ? (x: U) => void : never) extends (x: infer I) => void ? I : never;
/** A translated string must keep every `{placeholder}` of the English one. */
type WithPlaceholders<S> = [NamesIn<S>] extends [never]
	? string
	: UnionToIntersection<NamesIn<S> extends infer P ? (P extends string ? `${string}{${P}}${string}` : never) : never>;

/**
 * The shape a translation of English messages `E` must have: every key, no extra keys, the same
 * placeholders in each string, and plurals as plurals.
 */
export type Translation<E> = {
	readonly [K in keyof E]: E[K] extends string ? WithPlaceholders<E[K]> : E[K] extends PluralForms ? PluralForms : Translation<E[K]>;
};

/**
 * A component's or project's messages in every locale. Declare it with `satisfies`:
 *
 *   export const messages = { en, es, de } satisfies Catalog<typeof en>;
 *
 * `same` lists keys whose Spanish or German text may equal the English one (proper names, code); the
 * completeness test flags any other untranslated value.
 */
export interface Catalog<E extends MessageTree = MessageTree> {
	readonly en: E;
	readonly es: Translation<E>;
	readonly de: Translation<E>;
	readonly same?: readonly (MessageTree extends E ? string : MessageKey<E>)[];
}

/** Placeholders as the runtime sees them (the same rule as `NamesIn`). */
export const PLACEHOLDER = /\{([A-Za-z_][A-Za-z0-9_]*)\}/g;
const TAG = /<([A-Za-z][A-Za-z0-9-]*)>([\s\S]*?)<\/\1>/g;

export function isPlural(value: unknown): value is PluralForms {
	return typeof value === 'object' && value !== null && typeof (value as PluralForms).other === 'string';
}

function lookup(tree: MessageTree | undefined, key: string): Leaf | undefined {
	let node: Leaf | MessageTree | undefined = tree;
	for (const part of key.split('.')) {
		if (typeof node !== 'object' || node === null || isPlural(node)) return undefined;
		node = (node as MessageTree)[part];
	}
	return typeof node === 'string' || isPlural(node) ? node : undefined;
}

const cache = new Map<string, unknown>();
function cached<T>(key: string, make: () => T): T {
	let value = cache.get(key) as T | undefined;
	if (value === undefined) {
		value = make();
		cache.set(key, value);
	}
	return value;
}

const pluralRules = (locale: Locale) => cached(`plural|${locale}`, () => new Intl.PluralRules(locale));

/** Number, date and list formatting for a locale, with the `Intl` objects reused. */
export function formatters(locale: Locale) {
	return {
		number: (value: number, options?: Intl.NumberFormatOptions) =>
			cached(`n|${locale}|${JSON.stringify(options ?? {})}`, () => new Intl.NumberFormat(locale, options)).format(value),
		date: (value: Date | number, options?: Intl.DateTimeFormatOptions) =>
			cached(`d|${locale}|${JSON.stringify(options ?? {})}`, () => new Intl.DateTimeFormat(locale, options)).format(value),
		list: (items: Iterable<string>, options?: Intl.ListFormatOptions) =>
			cached(`l|${locale}|${JSON.stringify(options ?? {})}`, () => new Intl.ListFormat(locale, options)).format(items),
		/** The CLDR plural category of a count, e.g. `one` or `other`. */
		plural: (count: number, options?: Intl.PluralRulesOptions) =>
			(options ? new Intl.PluralRules(locale, options) : pluralRules(locale)).select(count),
	};
}
export type Formatters = ReturnType<typeof formatters>;

/** The string of a leaf: a plural form chosen by `count`, falling back to `other`. */
function pick(leaf: Leaf, locale: Locale, count: unknown): string {
	if (typeof leaf === 'string') return leaf;
	const category = typeof count === 'number' ? pluralRules(locale).select(count) : 'other';
	return leaf[category] ?? leaf.other;
}

export interface Translator<E extends MessageTree> {
	locale: Locale;
	/** A message as a string, with `{params}` filled in. */
	t: <K extends MessageKey<E>>(key: K, ...params: ParamsFor<MessageAt<E, K>>) => string;
	/** A message as React nodes: `{params}` may be nodes, and each `<tag>…</tag>` is rendered by `params.tag(chunks)`. */
	rich: <K extends MessageKey<E>>(key: K, ...params: RichParamsFor<MessageAt<E, K>>) => ReactNode;
	/** The raw message tree for the locale (English where a translation is missing), for lists and lookups. */
	tree: E;
	format: Formatters;
}

/** Fills `{name}` placeholders; numbers go through the locale's number format. */
export function interpolate(text: string, params: Readonly<Record<string, unknown>> | undefined, format: Formatters): string {
	if (!params) return text;
	return text.replace(PLACEHOLDER, (whole, name: string) => {
		const value = params[name];
		if (value === undefined || value === null) return whole;
		return typeof value === 'number' ? format.number(value) : String(value);
	});
}

function interpolateNodes(text: string, params: Readonly<Record<string, unknown>>, format: Formatters, keyBase: string): ReactNode[] {
	const out: ReactNode[] = [];
	let last = 0;
	for (const match of text.matchAll(PLACEHOLDER)) {
		const value = params[match[1]];
		if (value === undefined) continue;
		if (match.index > last) out.push(text.slice(last, match.index));
		out.push(typeof value === 'number' ? format.number(value) : createElement(Fragment, { key: `${keyBase}${match.index}` }, value as ReactNode));
		last = match.index + match[0].length;
	}
	if (last < text.length) out.push(text.slice(last));
	return out;
}

function deepMerge(base: MessageTree, over: MessageTree | undefined): MessageTree {
	if (!over) return base;
	const out: Record<string, Leaf | MessageTree> = {};
	for (const [key, value] of Object.entries(base)) {
		const own = over[key];
		if (typeof value === 'string' || isPlural(value)) out[key] = own !== undefined && (typeof own === 'string' || isPlural(own)) ? own : value;
		else out[key] = deepMerge(value, typeof own === 'object' && !isPlural(own) ? (own as MessageTree) : undefined);
	}
	return out;
}

const translators = new WeakMap<object, Partial<Record<Locale, Translator<MessageTree>>>>();

/** A translator for a catalog in one locale. Cached, so calling it on every render is cheap. Works outside React. */
export function translator<E extends MessageTree>(catalog: Catalog<E>, locale: Locale): Translator<E> {
	let byLocale = translators.get(catalog);
	if (!byLocale) translators.set(catalog, (byLocale = {}));
	const existing = byLocale[locale];
	if (existing) return existing as unknown as Translator<E>;

	const table = catalog[locale] as unknown as MessageTree;
	const english = catalog.en as MessageTree;
	const format = formatters(locale);
	const leaf = (key: string): Leaf => lookup(table, key) ?? lookup(english, key) ?? key;

	const t = (key: string, params?: Record<string, unknown>) => interpolate(pick(leaf(key), locale, params?.count), params, format);
	const rich = (key: string, params: Record<string, unknown> = {}): ReactNode => {
		const text = pick(leaf(key), locale, params.count);
		const out: ReactNode[] = [];
		let last = 0;
		for (const match of text.matchAll(TAG)) {
			if (match.index > last) out.push(...interpolateNodes(text.slice(last, match.index), params, format, `t${match.index}-`));
			const render = params[match[1]];
			const inner = interpolateNodes(match[2], params, format, `i${match.index}-`);
			out.push(
				createElement(Fragment, { key: `tag${match.index}` }, typeof render === 'function' ? (render as (c: ReactNode) => ReactNode)(inner) : inner),
			);
			last = match.index + match[0].length;
		}
		if (last < text.length) out.push(...interpolateNodes(text.slice(last), params, format, `e${last}-`));
		return createElement(Fragment, null, ...out);
	};

	const made = {
		locale,
		t,
		rich,
		tree: (locale === 'en' ? english : deepMerge(english, table)) as E,
		format,
	} as unknown as Translator<E>;
	byLocale[locale] = made as unknown as Translator<MessageTree>;
	return made;
}
