import type { Catalog } from '../../../site/i18n';

const en = {
	title: 'United States Educational Attainment',
	description: 'Share of adults aged 25 and over with a bachelor’s degree or higher, by county, 2010–2014.',
	unit: 'Percent of adults 25+',
	step: { under: 'under {max}', over: '{min} or more' },
	legend: { aria: 'Color key, {steps}' },
	map: {
		roledescription: 'county map',
		aria: 'Map of US counties. {selection} Arrow keys move between counties, Escape clears.',
		selected: 'Selected: {name}, {state}, {value}.',
		none: 'No county selected.',
		loading: 'Unfolding the county map…',
		error: 'The county data didn’t load. Check your connection, then try again.',
		retry: 'Try again',
	},
	tooltip: '{value} with a bachelor’s or higher',
	source:
		'Source: <link>USDA Economic Research Service, county-level data sets</link>. County shapes from the US Census Bureau, as packaged by freeCodeCamp; Alaska and Hawaii are shown as insets.',
	search: {
		label: 'Find a county',
		placeholder: 'e.g. Franklin, WA',
		list: 'Matching counties',
		none: 'No county matches “{query}”.',
	},
	detail: {
		aria: 'Selected county',
		empty:
			'Pick a county on the map, or find one by name. With a keyboard, focus the map and travel with the arrow keys.',
		what: 'of adults aged 25 and over hold a bachelor’s degree or higher (2010–2014).',
		rank: 'Rank',
		rankOf: 'of {total}',
		median: 'Median county',
		stateMedian: '{state} median',
		step: 'Color step',
		clear: 'Clear selection',
	},
	table: {
		title: 'Counties as a table',
		show: 'Show',
		top: 'The 25 highest counties',
		captionTop: 'Adults 25+ with a bachelor’s degree or higher, 2010–2014: the 25 highest counties, highest first',
		captionState: 'Adults 25+ with a bachelor’s degree or higher, 2010–2014: counties in {state}, highest first',
		county: 'County',
		state: 'State',
		share: 'Share',
		rank: 'National rank',
	},
} as const;

const es = {
	title: 'Nivel educativo en Estados Unidos',
	description: 'Porcentaje de adultos de 25 años o más con un título universitario o superior, por condado, 2010–2014.',
	unit: 'Porcentaje de adultos de 25 años o más',
	step: { under: 'menos de {max}', over: '{min} o más' },
	legend: { aria: 'Leyenda de colores, {steps}' },
	map: {
		roledescription: 'mapa de condados',
		aria: 'Mapa de los condados de EE. UU. {selection} Las flechas te mueven entre condados; Escape borra la selección.',
		selected: 'Seleccionado: {name}, {state}, {value}.',
		none: 'Ningún condado seleccionado.',
		loading: 'Desplegando el mapa de condados…',
		error: 'No se cargaron los datos de los condados. Revisa tu conexión e inténtalo de nuevo.',
		retry: 'Reintentar',
	},
	tooltip: '{value} con título universitario o superior',
	source:
		'Fuente: <link>USDA Economic Research Service, conjuntos de datos por condado</link>. Formas de los condados de la Oficina del Censo de EE. UU., empaquetadas por freeCodeCamp; Alaska y Hawái se muestran como recuadros.',
	search: {
		label: 'Busca un condado',
		placeholder: 'p. ej. Franklin, WA',
		list: 'Condados que coinciden',
		none: 'Ningún condado coincide con “{query}”.',
	},
	detail: {
		aria: 'Condado seleccionado',
		empty:
			'Elige un condado en el mapa o búscalo por nombre. Con el teclado, enfoca el mapa y recórrelo con las flechas.',
		what: 'de los adultos de 25 años o más tienen un título universitario o superior (2010–2014).',
		rank: 'Posición',
		rankOf: 'de {total}',
		median: 'Condado mediano',
		stateMedian: 'Mediana de {state}',
		step: 'Tramo de color',
		clear: 'Borrar selección',
	},
	table: {
		title: 'Los condados en una tabla',
		show: 'Mostrar',
		top: 'Los 25 condados más altos',
		captionTop:
			'Adultos de 25 años o más con título universitario o superior, 2010–2014: los 25 condados más altos, de mayor a menor',
		captionState:
			'Adultos de 25 años o más con título universitario o superior, 2010–2014: condados de {state}, de mayor a menor',
		county: 'Condado',
		state: 'Estado',
		share: 'Porcentaje',
		rank: 'Posición nacional',
	},
} as const;

const de = {
	title: 'Bildungsabschlüsse in den Vereinigten Staaten',
	description: 'Anteil der Erwachsenen ab 25 Jahren mit Bachelor-Abschluss oder höher, nach County, 2010–2014.',
	unit: 'Prozent der Erwachsenen ab 25',
	step: { under: 'unter {max}', over: '{min} oder mehr' },
	legend: { aria: 'Farbskala, {steps}' },
	map: {
		roledescription: 'Countykarte',
		aria: 'Karte der US-Counties. {selection} Mit den Pfeiltasten wechselst du zwischen Counties, Escape hebt die Auswahl auf.',
		selected: 'Ausgewählt: {name}, {state}, {value}.',
		none: 'Kein County ausgewählt.',
		loading: 'Die Countykarte wird aufgefaltet…',
		error: 'Die County-Daten konnten nicht geladen werden. Prüfe deine Verbindung und versuche es noch einmal.',
		retry: 'Erneut versuchen',
	},
	tooltip: '{value} mit Bachelor-Abschluss oder höher',
	source:
		'Quelle: <link>USDA Economic Research Service, Datensätze auf County-Ebene</link>. County-Umrisse vom US Census Bureau, aufbereitet von freeCodeCamp; Alaska und Hawaii sind als Einschübe dargestellt.',
	search: {
		label: 'County suchen',
		placeholder: 'z. B. Franklin, WA',
		list: 'Passende Counties',
		none: 'Kein County passt zu „{query}“.',
	},
	detail: {
		aria: 'Ausgewähltes County',
		empty:
			'Wähle ein County auf der Karte oder suche es nach Namen. Mit der Tastatur fokussierst du die Karte und bewegst dich mit den Pfeiltasten.',
		what: 'der Erwachsenen ab 25 Jahren haben einen Bachelor-Abschluss oder höher (2010–2014).',
		rank: 'Rang',
		rankOf: 'von {total}',
		median: 'Mittleres County',
		stateMedian: 'Median {state}',
		step: 'Farbstufe',
		clear: 'Auswahl aufheben',
	},
	table: {
		title: 'Counties als Tabelle',
		show: 'Anzeigen',
		top: 'Die 25 Counties mit dem höchsten Anteil',
		captionTop:
			'Erwachsene ab 25 mit Bachelor-Abschluss oder höher, 2010–2014: die 25 Counties mit dem höchsten Anteil, absteigend',
		captionState: 'Erwachsene ab 25 mit Bachelor-Abschluss oder höher, 2010–2014: Counties in {state}, absteigend',
		county: 'County',
		state: 'Staat',
		share: 'Anteil',
		rank: 'Landesweiter Rang',
	},
} as const;

export const messages = {
	en,
	es,
	de,
	same: ['table.county'],
} satisfies Catalog<typeof en>;
