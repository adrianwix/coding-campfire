import type { Catalog } from '../../../site/i18n';

/**
 * 16 Timestamp Microservice in English, Spanish and German. The API response, the example inputs
 * (freeCodeCamp's test cases) and the "UTC" / "Unix ms" row labels stay as they are (Route.tsx).
 */
const en = {
	consoleTitle: 'Station clock',
	route: {
		does: 'Parses a date, or Unix time in seconds, and answers with Unix milliseconds and the UTC date. No date means now.',
	},
	field: {
		label: 'Date or Unix time',
		hint: 'A date such as 2015-12-25, or Unix time in seconds. Leave it empty for the time now.',
	},
	submit: 'Get timestamp',
	now: 'now',
	board: {
		title: 'Platform clock',
		empty: 'Pick a date or press Get timestamp',
		date: 'Date',
		invalid: 'Not a date this service can read',
	},
} as const;

const es = {
	consoleTitle: 'Reloj de la estación',
	route: {
		does: 'Interpreta una fecha, o la hora Unix en segundos, y responde con los milisegundos Unix y la fecha UTC. Sin fecha, devuelve el momento actual.',
	},
	field: {
		label: 'Fecha u hora Unix',
		hint: 'Una fecha como 2015-12-25, o la hora Unix en segundos. Déjalo vacío para ver la hora actual.',
	},
	submit: 'Obtener marca de tiempo',
	now: 'ahora',
	board: {
		title: 'Reloj del andén',
		empty: 'Elige una fecha o pulsa Obtener marca de tiempo',
		date: 'Fecha',
		invalid: 'Una fecha que este servicio no puede leer',
	},
} as const;

const de = {
	consoleTitle: 'Bahnhofsuhr',
	route: {
		does: 'Liest ein Datum oder die Unix-Zeit in Sekunden und antwortet mit Unix-Millisekunden und dem UTC-Datum. Ohne Datum gilt der aktuelle Zeitpunkt.',
	},
	field: {
		label: 'Datum oder Unix-Zeit',
		hint: 'Ein Datum wie 2015-12-25 oder die Unix-Zeit in Sekunden. Lass das Feld leer für die aktuelle Zeit.',
	},
	submit: 'Zeitstempel abrufen',
	now: 'jetzt',
	board: {
		title: 'Bahnsteiguhr',
		empty: 'Wähle ein Datum oder drücke Zeitstempel abrufen',
		date: 'Datum',
		invalid: 'Kein Datum, das dieser Dienst lesen kann',
	},
} as const;

export const messages = { en, es, de } satisfies Catalog<typeof en>;
