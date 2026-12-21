import type { Catalog } from '../../../site/i18n';

const en = {
	title: 'United States GDP',
	description: 'Gross domestic product by quarter, 1947–2015, in billions of US dollars at a seasonally adjusted annual rate.',
	sources: { fred: 'Federal Reserve Economic Data (FRED), series GDP', fcc: 'freeCodeCamp dataset' },
	quarter: 'Q{quarter} {year}',
	hint: 'Point at a bar, tap or drag across the chart, or focus it and use the arrow keys.',
	earlier: 'Earlier',
	later: 'Later',
	quartersShown: 'Quarters shown',
	windowNote: 'Showing a few years at a time; the scale fits the years shown.',
	plotLabel: 'GDP by quarter. Use the left and right arrow keys to move between quarters, Page Up and Page Down to move by a year.',
	billion: '${amount} billion',
	rate: 'seasonally adjusted annual rate',
	axisTitle: 'Billions of US dollars',
	axisValue: '${amount}',
	table: {
		summary: 'Show the data as a table ({count} quarters)',
		caption: 'United States GDP by quarter, billions of US dollars (seasonally adjusted annual rate)',
		quarter: 'Quarter',
		gdp: 'GDP ($ billion)',
	},
} as const;

const es = {
	title: 'PIB de Estados Unidos',
	description: 'Producto interno bruto por trimestre, 1947–2015, en miles de millones de dólares estadounidenses a una tasa anual ajustada estacionalmente.',
	sources: { fred: 'Federal Reserve Economic Data (FRED), serie GDP', fcc: 'Conjunto de datos de freeCodeCamp' },
	quarter: 'T{quarter} {year}',
	hint: 'Apunta a una barra, toca o arrastra sobre el gráfico, o enfócalo y usa las flechas del teclado.',
	earlier: 'Antes',
	later: 'Después',
	quartersShown: 'Trimestres mostrados',
	windowNote: 'Se muestran unos pocos años a la vez; la escala se ajusta a los años mostrados.',
	plotLabel: 'PIB por trimestre. Usa las flechas izquierda y derecha para moverte entre trimestres, y Re Pág y Av Pág para moverte de año en año.',
	billion: '${amount} mil millones',
	rate: 'tasa anual ajustada estacionalmente',
	axisTitle: 'Miles de millones de dólares estadounidenses',
	axisValue: '${amount}',
	table: {
		summary: 'Mostrar los datos como tabla ({count} trimestres)',
		caption: 'PIB de Estados Unidos por trimestre, miles de millones de dólares estadounidenses (tasa anual ajustada estacionalmente)',
		quarter: 'Trimestre',
		gdp: 'PIB (miles de millones de $)',
	},
} as const;

const de = {
	title: 'BIP der Vereinigten Staaten',
	description: 'Bruttoinlandsprodukt pro Quartal, 1947–2015, in Milliarden US-Dollar als saisonbereinigte Jahresrate.',
	sources: { fred: 'Federal Reserve Economic Data (FRED), Reihe GDP', fcc: 'Datensatz von freeCodeCamp' },
	quarter: 'Q{quarter} {year}',
	hint: 'Zeige auf einen Balken, tippe oder ziehe über das Diagramm, oder fokussiere es und nutze die Pfeiltasten.',
	earlier: 'Früher',
	later: 'Später',
	quartersShown: 'Angezeigte Quartale',
	windowNote: 'Es werden nur einige Jahre auf einmal gezeigt; die Skala passt sich den gezeigten Jahren an.',
	plotLabel: 'BIP pro Quartal. Mit den Pfeiltasten links und rechts wechselst du zwischen Quartalen, mit Bild auf und Bild ab springst du um ein Jahr.',
	billion: '{amount} Mrd. $',
	rate: 'saisonbereinigte Jahresrate',
	axisTitle: 'Milliarden US-Dollar',
	axisValue: '{amount} $',
	table: {
		summary: 'Daten als Tabelle anzeigen ({count} Quartale)',
		caption: 'BIP der Vereinigten Staaten pro Quartal, Milliarden US-Dollar (saisonbereinigte Jahresrate)',
		quarter: 'Quartal',
		gdp: 'BIP (Mrd. $)',
	},
} as const;

export const messages = { en, es, de, same: ['quarter'] } satisfies Catalog<typeof en>;
