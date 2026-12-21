import type { Catalog } from '../../../site/i18n';

/** 20 File Metadata Microservice in English, Spanish and German. The API request and response stay in English. */
const en = {
	counter: 'Left luggage',
	drop: { strong: 'Drop a file here', rest: ' or choose one' },
	chosen: 'Chosen: {name}',
	none: 'No file chosen',
	submit: 'Check in file',
	first: 'Choose a file first',
	note: 'The file stays in this browser; the in-browser backend reads only its name, type and size.',
	does: 'Takes a multipart form with the file in the field upfile and answers with its name, type and size in bytes.',
	tag: {
		label: 'Luggage tag',
		name: 'Name',
		type: 'Type',
		size: 'Size',
		unknown: 'unknown (the browser gave no type)',
		empty: 'The tag for your file drops here.',
	},
	bytes: { one: '{count} byte', other: '{count} bytes' },
} as const;

const es = {
	counter: 'Consigna de equipaje',
	drop: { strong: 'Suelta un archivo aquí', rest: ' o elige uno' },
	chosen: 'Elegido: {name}',
	none: 'Ningún archivo elegido',
	submit: 'Registrar archivo',
	first: 'Elige un archivo primero',
	note: 'El archivo se queda en este navegador; el backend del navegador solo lee su nombre, tipo y tamaño.',
	does: 'Recibe un formulario multipart con el archivo en el campo upfile y responde con su nombre, tipo y tamaño en bytes.',
	tag: {
		label: 'Etiqueta de equipaje',
		name: 'Nombre',
		type: 'Tipo',
		size: 'Tamaño',
		unknown: 'desconocido (el navegador no indicó el tipo)',
		empty: 'La etiqueta de tu archivo caerá aquí.',
	},
	bytes: { one: '{count} byte', other: '{count} bytes' },
} as const;

const de = {
	counter: 'Gepäckaufbewahrung',
	drop: { strong: 'Lege eine Datei hier ab', rest: ' oder wähle eine aus' },
	chosen: 'Ausgewählt: {name}',
	none: 'Keine Datei ausgewählt',
	submit: 'Datei einchecken',
	first: 'Wähle zuerst eine Datei',
	note: 'Die Datei bleibt in diesem Browser; das Backend im Browser liest nur Name, Typ und Größe.',
	does: 'Nimmt ein Multipart-Formular mit der Datei im Feld upfile entgegen und antwortet mit Name, Typ und Größe in Bytes.',
	tag: {
		label: 'Gepäckanhänger',
		name: 'Name',
		type: 'Typ',
		size: 'Größe',
		unknown: 'unbekannt (der Browser hat keinen Typ angegeben)',
		empty: 'Der Anhänger für deine Datei erscheint hier.',
	},
	bytes: { one: '{count} Byte', other: '{count} Bytes' },
} as const;

export const messages = { en, es, de, same: ['tag.name'] } satisfies Catalog<typeof en>;
