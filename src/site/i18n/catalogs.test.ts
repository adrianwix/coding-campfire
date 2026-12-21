import { describe, expect, it } from 'vitest';
import type { Catalog } from './messages';
import { catalogProblems } from './testing';

/**
 * Every catalog in the repo, found by file name: `i18n.ts` (a project or a site folder) and `*.i18n.ts`.
 * A new project's `i18n.ts` is picked up without touching this file.
 */
const modules = import.meta.glob<Record<string, unknown>>(['/src/**/i18n.ts', '/src/**/*.i18n.ts'], { eager: true });

const isCatalog = (value: unknown): value is Catalog =>
	typeof value === 'object' && value !== null && 'en' in value && 'es' in value && 'de' in value;

const catalogs = Object.entries(modules).flatMap(([file, mod]) =>
	Object.entries(mod)
		.filter(([, value]) => isCatalog(value))
		.map(([name, value]) => [`${file} ${name}`, value as Catalog] as const),
);

describe('message catalogs', () => {
	it('finds the catalogs', () => {
		expect(catalogs.length).toBeGreaterThanOrEqual(7);
	});
	it.each(catalogs)('%s is complete in es and de', (_name, catalog) => {
		expect(catalogProblems(catalog)).toEqual([]);
	});
});
