import type { Catalog } from '../i18n/messages';

/** The chart card's own labels (DataViewFrame.tsx and the plain-DOM helpers in frame.ts). */
const en = {
	source: 'Source:',
	loading: 'Loading the dataset…',
	failed: 'The dataset didn’t load. Check your connection, then <retry>try again</retry>.',
} as const;

const es = {
	source: 'Fuente:',
	loading: 'Cargando los datos…',
	failed: 'Los datos no se cargaron. Revisa tu conexión y <retry>vuelve a intentarlo</retry>.',
} as const;

const de = {
	source: 'Quelle:',
	loading: 'Datensatz wird geladen …',
	failed: 'Der Datensatz wurde nicht geladen. Prüfe deine Verbindung und <retry>versuch es noch einmal</retry>.',
} as const;

export const dataViewMessages = { en, es, de } satisfies Catalog<typeof en>;
