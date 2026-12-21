import type { Catalog } from '../i18n/messages';

/** Default labels of the kit components (src/site/kit). */
const en = {
	board: {
		title: 'Result',
		empty: 'Waiting for input',
	},
	examples: 'Examples',
	ticket: {
		label: 'Request and response',
		copy: 'Copy path',
		copied: 'Copied',
		sending: 'Sending…',
		failed: 'Failed',
		notSent: 'Not sent yet',
		body: 'Response body',
	},
	source: {
		live: 'Runs in your browser',
		recorded: 'Recorded example',
		'own-key': 'Your own key',
		example: 'Example',
	},
} as const;

const es = {
	board: {
		title: 'Resultado',
		empty: 'Esperando datos',
	},
	examples: 'Ejemplos',
	ticket: {
		label: 'Petición y respuesta',
		copy: 'Copiar ruta',
		copied: 'Copiado',
		sending: 'Enviando…',
		failed: 'Falló',
		notSent: 'Aún no enviada',
		body: 'Cuerpo de la respuesta',
	},
	source: {
		live: 'Corre en tu navegador',
		recorded: 'Ejemplo grabado',
		'own-key': 'Tu propia clave',
		example: 'Ejemplo',
	},
} as const;

const de = {
	board: {
		title: 'Ergebnis',
		empty: 'Wartet auf Eingabe',
	},
	examples: 'Beispiele',
	ticket: {
		label: 'Anfrage und Antwort',
		copy: 'Pfad kopieren',
		copied: 'Kopiert',
		sending: 'Wird gesendet …',
		failed: 'Fehlgeschlagen',
		notSent: 'Noch nicht gesendet',
		body: 'Antworttext',
	},
	source: {
		live: 'Läuft in deinem Browser',
		recorded: 'Aufgezeichnetes Beispiel',
		'own-key': 'Dein eigener Schlüssel',
		example: 'Beispiel',
	},
} as const;

export const kitMessages = { en, es, de } satisfies Catalog<typeof en>;
