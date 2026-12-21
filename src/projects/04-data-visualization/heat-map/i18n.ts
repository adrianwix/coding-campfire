import type { Catalog } from '../../../site/i18n';

const en = {
	title: 'Monthly Global Land-Surface Temperature',
	description: '1753–2015: every month on record, coloured by its difference from the {base} °C base temperature.',
	source: 'freeCodeCamp dataset',
	plot: 'Temperature by year and month. Left and right arrows change the year, up and down the month.',
	legend: {
		label: 'Colour key: blue is colder and red warmer than the {base} °C base, in steps from below −3 °C to above +3 °C.',
		caption: 'Difference from the {base} °C base, °C',
		second: '(second row: the temperature itself, °C)',
	},
	window: { earlier: 'Earlier', later: 'Later', first: 'First year shown' },
	tip: { value: '{temp} °C', diff: '{diff} °C from base' },
	strip: { from: 'from the {base} °C base' },
	table: {
		summary: 'Show the data as a table ({years} years × 12 months)',
		caption: 'Monthly land-surface temperature, °C (base {base} °C), {first}–{last}',
		year: 'Year',
	},
} as const;

const es = {
	title: 'Temperatura mensual de la superficie terrestre global',
	description: '1753–2015: cada mes registrado, coloreado según su diferencia con la temperatura base de {base} °C.',
	source: 'Conjunto de datos de freeCodeCamp',
	plot: 'Temperatura por año y mes. Las flechas izquierda y derecha cambian el año; arriba y abajo, el mes.',
	legend: {
		label: 'Clave de color: el azul es más frío y el rojo más cálido que la base de {base} °C, en pasos desde menos de −3 °C hasta más de +3 °C.',
		caption: 'Diferencia con la base de {base} °C, en °C',
		second: '(segunda fila: la temperatura en sí, °C)',
	},
	window: { earlier: 'Antes', later: 'Después', first: 'Primer año mostrado' },
	tip: { value: '{temp} °C', diff: '{diff} °C respecto a la base' },
	strip: { from: 'respecto a la base de {base} °C' },
	table: {
		summary: 'Mostrar los datos como tabla ({years} años × 12 meses)',
		caption: 'Temperatura mensual de la superficie terrestre, °C (base {base} °C), {first}–{last}',
		year: 'Año',
	},
} as const;

const de = {
	title: 'Monatliche globale Landober­flächen­temperatur',
	description: '1753–2015: jeder erfasste Monat, eingefärbt nach seiner Abweichung von der Basistemperatur von {base} °C.',
	source: 'Datensatz von freeCodeCamp',
	plot: 'Temperatur nach Jahr und Monat. Pfeil links und rechts ändern das Jahr, Pfeil hoch und runter den Monat.',
	legend: {
		label: 'Farbschlüssel: Blau ist kälter und Rot wärmer als die Basis von {base} °C, in Schritten von unter −3 °C bis über +3 °C.',
		caption: 'Abweichung von der Basis von {base} °C, in °C',
		second: '(zweite Zeile: die Temperatur selbst, °C)',
	},
	window: { earlier: 'Früher', later: 'Später', first: 'Erstes angezeigtes Jahr' },
	tip: { value: '{temp} °C', diff: '{diff} °C zur Basis' },
	strip: { from: 'von der Basis von {base} °C' },
	table: {
		summary: 'Daten als Tabelle anzeigen ({years} Jahre × 12 Monate)',
		caption: 'Monatliche Landoberflächentemperatur, °C (Basis {base} °C), {first}–{last}',
		year: 'Jahr',
	},
} as const;

export const messages = { en, es, de, same: ['tip.value'] } satisfies Catalog<typeof en>;
