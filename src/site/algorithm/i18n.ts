import type { Catalog } from '../i18n/messages';

/** The algorithm template's own labels (AlgorithmPage.tsx). */
const en = {
	how: 'How it works',
	source: 'Read the code and the freeCodeCamp spec on GitHub',
} as const;

const es = {
	how: 'Cómo funciona',
	source: 'Lee el código y la especificación de freeCodeCamp en GitHub',
} as const;

const de = {
	how: 'So funktioniert’s',
	source: 'Code und freeCodeCamp-Aufgabe auf GitHub lesen',
} as const;

export const algorithmMessages = { en, es, de } satisfies Catalog<typeof en>;
