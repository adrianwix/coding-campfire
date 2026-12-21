import type { Catalog } from '../../../site/i18n';

/**
 * 21 Metric-Imperial Converter in English, Spanish and German. The API's own sentences ("10 litros
 * converts to …", "invalid unit"), the unit symbols and the example inputs stay as they are.
 */
const en = {
	console: 'Platform scale',
	does: 'Converts gal↔L, lbs↔kg and mi↔km. The number may be a decimal or a fraction; none means 1. Errors: invalid number, invalid unit, invalid number and unit.',
	field: {
		label: 'Amount and unit',
		hint: 'A number then gal, L, lbs, kg, mi or km, e.g. 3.1mi or 1/2km',
	},
	units: { group: 'Insert a unit', label: 'Units' },
	convert: 'Convert',
	dial: {
		rest: 'Scale at rest',
		reads: 'Scale reads {value} {unit}',
	},
	idle: 'Put something on the scale.',
	convertsTo: 'converts to',
} as const;

const es = {
	console: 'Báscula de la plataforma',
	does: 'Convierte gal↔L, lbs↔kg y mi↔km. El número puede ser decimal o fracción; si falta, vale 1. Errores: invalid number, invalid unit, invalid number and unit.',
	field: {
		label: 'Cantidad y unidad',
		hint: 'Un número y luego gal, L, lbs, kg, mi o km, p. ej. 3.1mi o 1/2km',
	},
	units: { group: 'Insertar una unidad', label: 'Unidades' },
	convert: 'Convertir',
	dial: {
		rest: 'Báscula en reposo',
		reads: 'La báscula marca {value} {unit}',
	},
	idle: 'Pon algo en la báscula.',
	convertsTo: 'se convierte en',
} as const;

const de = {
	console: 'Plattformwaage',
	does: 'Rechnet gal↔L, lbs↔kg und mi↔km um. Die Zahl darf eine Dezimalzahl oder ein Bruch sein; fehlt sie, gilt 1. Fehler: invalid number, invalid unit, invalid number and unit.',
	field: {
		label: 'Menge und Einheit',
		hint: 'Eine Zahl, dann gal, L, lbs, kg, mi oder km, z. B. 3.1mi oder 1/2km',
	},
	units: { group: 'Einheit einfügen', label: 'Einheiten' },
	convert: 'Umrechnen',
	dial: {
		rest: 'Waage in Ruhe',
		reads: 'Die Waage zeigt {value} {unit}',
	},
	idle: 'Leg etwas auf die Waage.',
	convertsTo: 'wird umgerechnet in',
} as const;

export const messages = { en, es, de } satisfies Catalog<typeof en>;
