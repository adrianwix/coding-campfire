import type { Catalog } from '../../../site/i18n';

const en = {
	title: 'Video Game Sales',
	description: 'The 100 best-selling video games, grouped by platform. Each tile’s area is the game’s sales; its color is the platform.',
	legend: {
		toggle: 'Platforms and colors',
		summary: 'Showing {platforms}',
		allSummary: 'all platforms',
		group: 'Show platforms',
		all: 'All platforms',
		games: { one: '{count} game', other: '{count} games' },
		makers: { Nintendo: 'Nintendo', Sony: 'Sony', Microsoft: 'Microsoft', Other: 'Other' },
	},
	detail: {
		empty: 'Pick a tile, or a game in the ranked list, to pin its details here.',
		unit: 'million copies',
		rank: 'Overall rank',
		ofHundred: 'of 100',
		onPlatform: 'On {platform}',
		place: 'No. {rank}',
		share: 'Share of {platform} sales in the top 100',
		unpin: 'Unpin',
	},
	ranked: {
		title: 'Ranked list',
		caption: 'Best-selling games, highest first, with platform and sales in millions',
		game: 'Game',
		sales: 'Sales (M)',
	},
	tooltip: '{platform} · {sales} million',
	loading: 'Loading the sales data…',
	error: 'The sales data didn’t load. Check your connection, then try again.',
	retry: 'Try again',
	source: {
		note: 'Sales are in millions of copies, as given in the source. Labels appear on tiles large enough to read them. Source: <link>freeCodeCamp’s video game sales dataset</link>.',
	},
	side: 'Pinned game and ranked list',
} as const;

const es = {
	title: 'Ventas de videojuegos',
	description: 'Los 100 videojuegos más vendidos, agrupados por plataforma. El área de cada recuadro es la cantidad de ventas del juego; su color es la plataforma.',
	legend: {
		toggle: 'Plataformas y colores',
		summary: 'Mostrando {platforms}',
		allSummary: 'todas las plataformas',
		group: 'Mostrar plataformas',
		all: 'Todas las plataformas',
		games: { one: '{count} juego', other: '{count} juegos' },
		makers: { Nintendo: 'Nintendo', Sony: 'Sony', Microsoft: 'Microsoft', Other: 'Otras' },
	},
	detail: {
		empty: 'Elige un recuadro, o un juego de la lista, para fijar aquí sus detalles.',
		unit: 'millones de copias',
		rank: 'Puesto general',
		ofHundred: 'de 100',
		onPlatform: 'En {platform}',
		place: 'N.º {rank}',
		share: 'Parte de las ventas de {platform} en el top 100',
		unpin: 'Soltar',
	},
	ranked: {
		title: 'Lista ordenada',
		caption: 'Juegos más vendidos, de mayor a menor, con su plataforma y las ventas en millones',
		game: 'Juego',
		sales: 'Ventas (M)',
	},
	tooltip: '{platform} · {sales} millones',
	loading: 'Cargando los datos de ventas…',
	error: 'No se cargaron los datos de ventas. Revisa tu conexión e inténtalo de nuevo.',
	retry: 'Intentar de nuevo',
	source: {
		note: 'Las ventas están en millones de copias, tal como aparecen en la fuente. Las etiquetas aparecen en los recuadros lo bastante grandes para leerlas. Fuente: <link>el conjunto de datos de ventas de videojuegos de freeCodeCamp</link>.',
	},
	side: 'Juego fijado y lista ordenada',
} as const;

const de = {
	title: 'Videospiel-Verkäufe',
	description: 'Die 100 meistverkauften Videospiele, nach Plattform gruppiert. Die Fläche jeder Kachel zeigt die Verkäufe des Spiels, ihre Farbe die Plattform.',
	legend: {
		toggle: 'Plattformen und Farben',
		summary: 'Angezeigt: {platforms}',
		allSummary: 'alle Plattformen',
		group: 'Plattformen anzeigen',
		all: 'Alle Plattformen',
		games: { one: '{count} Spiel', other: '{count} Spiele' },
		makers: { Nintendo: 'Nintendo', Sony: 'Sony', Microsoft: 'Microsoft', Other: 'Weitere' },
	},
	detail: {
		empty: 'Wähle eine Kachel oder ein Spiel aus der Rangliste, um die Details hier anzuheften.',
		unit: 'Millionen Exemplare',
		rank: 'Gesamtrang',
		ofHundred: 'von 100',
		onPlatform: 'Auf {platform}',
		place: 'Platz {rank}',
		share: 'Anteil an den {platform}-Verkäufen in den Top 100',
		unpin: 'Lösen',
	},
	ranked: {
		title: 'Rangliste',
		caption: 'Meistverkaufte Spiele, das erfolgreichste zuerst, mit Plattform und Verkäufen in Millionen',
		game: 'Spiel',
		sales: 'Verkäufe (Mio.)',
	},
	tooltip: '{platform} · {sales} Millionen',
	loading: 'Verkaufsdaten werden geladen…',
	error: 'Die Verkaufsdaten wurden nicht geladen. Prüfe deine Verbindung und versuche es noch einmal.',
	retry: 'Noch einmal versuchen',
	source: {
		note: 'Die Verkäufe sind in Millionen Exemplaren angegeben, wie in der Quelle. Beschriftungen erscheinen auf Kacheln, die groß genug zum Lesen sind. Quelle: <link>der Videospiel-Verkaufsdatensatz von freeCodeCamp</link>.',
	},
	side: 'Angeheftetes Spiel und Rangliste',
} as const;

export const messages = {
	en,
	es,
	de,
	same: ['legend.makers.Nintendo', 'legend.makers.Sony', 'legend.makers.Microsoft'],
} satisfies Catalog<typeof en>;
