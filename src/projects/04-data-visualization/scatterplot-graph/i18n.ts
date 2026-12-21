import type { Catalog } from '../../../site/i18n';

const en = {
	title: 'Doping in Professional Bicycle Racing',
	description: "The 35 fastest climbs of Alpe d'Huez, by year and time, and which riders faced doping allegations.",
	source: 'freeCodeCamp dataset (allegations link to Wikipedia)',
	alleged: 'Doping allegations',
	clean: 'No doping allegations',
	legend: 'Legend',
	hint: 'Point at a rider, tap one, or focus the chart and use the arrow keys.',
	plotLabel: 'Riders by year and climb time. Left and right arrows move through riders by year; up and down move by rank.',
	xTitle: 'Year',
	yTitle: 'Climb time (min:sec), fastest at the top',
	sourceLink: 'Source',
	table: {
		summary: 'Show the data as a table ({count} climbs)',
		caption: "The 35 fastest times up Alpe d'Huez, with doping allegations",
		rank: 'Rank',
		rider: 'Rider',
		nationality: 'Nationality',
		year: 'Year',
		time: 'Time',
		doping: 'Doping allegation',
		none: 'None',
	},
} as const;

const es = {
	title: 'Dopaje en el ciclismo profesional',
	description: 'Las 35 subidas más rápidas al Alpe d\'Huez, por año y tiempo, y qué ciclistas enfrentaron acusaciones de dopaje.',
	source: 'Conjunto de datos de freeCodeCamp (las acusaciones enlazan a Wikipedia)',
	alleged: 'Con acusaciones de dopaje',
	clean: 'Sin acusaciones de dopaje',
	legend: 'Leyenda',
	hint: 'Apunta a un ciclista, toca uno, o enfoca el gráfico y usa las flechas del teclado.',
	plotLabel: 'Ciclistas por año y tiempo de subida. Las flechas izquierda y derecha recorren los ciclistas por año; arriba y abajo, por posición.',
	xTitle: 'Año',
	yTitle: 'Tiempo de subida (min:s), el más rápido arriba',
	sourceLink: 'Fuente',
	table: {
		summary: 'Mostrar los datos como tabla ({count} subidas)',
		caption: 'Los 35 mejores tiempos en el Alpe d\'Huez, con acusaciones de dopaje',
		rank: 'Posición',
		rider: 'Ciclista',
		nationality: 'Nacionalidad',
		year: 'Año',
		time: 'Tiempo',
		doping: 'Acusación de dopaje',
		none: 'Ninguna',
	},
} as const;

const de = {
	title: 'Doping im Profi-Radsport',
	description: 'Die 35 schnellsten Auffahrten nach Alpe d\'Huez, nach Jahr und Zeit, und welche Fahrer unter Dopingverdacht standen.',
	source: 'freeCodeCamp-Datensatz (Vorwürfe verlinken auf Wikipedia)',
	alleged: 'Mit Dopingvorwürfen',
	clean: 'Ohne Dopingvorwürfe',
	legend: 'Legende',
	hint: 'Zeige auf einen Fahrer, tippe einen an oder fokussiere das Diagramm und nutze die Pfeiltasten.',
	plotLabel: 'Fahrer nach Jahr und Auffahrtszeit. Mit Pfeil links und rechts wechselst du nach Jahr, mit Pfeil hoch und runter nach Platz.',
	xTitle: 'Jahr',
	yTitle: 'Auffahrtszeit (Min:Sek), schnellste oben',
	sourceLink: 'Quelle',
	table: {
		summary: 'Daten als Tabelle anzeigen ({count} Auffahrten)',
		caption: 'Die 35 schnellsten Zeiten auf Alpe d\'Huez, mit Dopingvorwürfen',
		rank: 'Platz',
		rider: 'Fahrer',
		nationality: 'Nationalität',
		year: 'Jahr',
		time: 'Zeit',
		doping: 'Dopingvorwurf',
		none: 'Keiner',
	},
} as const;

export const messages = { en, es, de } satisfies Catalog<typeof en>;
