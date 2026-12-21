import { expect } from 'vitest';
import { isPlural, PLACEHOLDER, type Catalog, type Leaf, type MessageTree } from './messages';

/**
 * Test helpers (import only from tests): runtime checks for a message catalog, beyond what the types catch. Every `i18n.ts` and `*.i18n.ts`
 * under src/ is checked by src/site/i18n/catalogs.test.ts automatically; a project can also call
 * `expectCompleteCatalog(messages)` in its own tests.
 */

/** Words that stay the same in every language; a translation may equal the English text if it is one of these. */
export const PROPER_NAMES = new Set([
	'API',
	'APIs',
	'Coding Campfire',
	'DNS',
	'Express',
	'freeCodeCamp',
	'GitHub',
	'Handler',
	'JSON',
	'Markdown',
	'MongoDB',
	'Node',
	'Pomodoro',
	'Proxy',
	'Hackathon',
	'Heatmap',
]);

const TAGS = /<([A-Za-z][A-Za-z0-9-]*)>/g;
const names = (text: string, re: RegExp) => [...text.matchAll(re)].map(m => m[1]).sort();
/** True when a string has no words of its own: only placeholders, tags, digits and punctuation. */
const wordless = (text: string) => !/\p{L}/u.test(text.replace(PLACEHOLDER, '').replace(/<\/?[A-Za-z][A-Za-z0-9-]*>/g, ''));

function leaves(tree: MessageTree, prefix = ''): [string, Leaf][] {
	return Object.entries(tree).flatMap(([key, value]) => {
		const path = prefix ? `${prefix}.${key}` : key;
		return typeof value === 'string' || isPlural(value) ? [[path, value] as [string, Leaf]] : leaves(value, path);
	});
}

function at(tree: unknown, path: string): unknown {
	return path.split('.').reduce<unknown>((node, key) => (node && typeof node === 'object' ? (node as Record<string, unknown>)[key] : undefined), tree);
}

/** Every problem in a catalog, as readable lines; empty when the catalog is complete. */
export function catalogProblems(catalog: Catalog): string[] {
	const problems: string[] = [];
	const same = new Set<string>(catalog.same ?? []);
	const english = leaves(catalog.en);
	const englishKeys = new Set(english.map(([key]) => key));
	for (const locale of ['es', 'de'] as const) {
		const table = catalog[locale] as unknown as MessageTree;
		for (const [key] of leaves(table)) if (!englishKeys.has(key)) problems.push(`${locale}.${key}: not in English`);
		for (const [key, en] of english) {
			const value = at(table, key);
			const where = `${locale}.${key}`;
			if (typeof en === 'string') {
				if (typeof value !== 'string') {
					problems.push(`${where}: missing`);
					continue;
				}
				if (!value.trim()) problems.push(`${where}: empty`);
				else if (value === en && !same.has(key) && !PROPER_NAMES.has(en) && !wordless(en)) problems.push(`${where}: same as English ("${en}")`);
				if (names(value, PLACEHOLDER).join() !== names(en, PLACEHOLDER).join()) problems.push(`${where}: placeholders differ from English`);
				if (names(value, TAGS).join() !== names(en, TAGS).join()) problems.push(`${where}: tags differ from English`);
			} else {
				if (!isPlural(value)) {
					problems.push(`${where}: missing plural`);
					continue;
				}
				if (!value.one) problems.push(`${where}: plural needs a "one" form`);
				const allowed = new Set(Object.values(en).flatMap(form => names(form ?? '', PLACEHOLDER)));
				for (const [form, text] of Object.entries(value)) {
					if (!text?.trim()) problems.push(`${where}.${form}: empty`);
					for (const name of names(text ?? '', PLACEHOLDER)) if (!allowed.has(name)) problems.push(`${where}.${form}: unknown placeholder {${name}}`);
				}
			}
		}
	}
	return problems;
}

/** Vitest: fails with the list of problems unless the catalog is complete. Only import this from tests. */
export function expectCompleteCatalog(catalog: Catalog): void {
	expect(catalogProblems(catalog)).toEqual([]);
}
