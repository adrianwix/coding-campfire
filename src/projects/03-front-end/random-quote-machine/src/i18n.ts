import type { Catalog } from '../../../../site/i18n';

/** Random Quote Machine in English, Spanish and German. The quotes and their authors stay in English. */
const en = {
	postcard: 'Postcard',
	loading: 'Sorting the post…',
	error: {
		message: "The quotes didn't arrive: the list couldn't be loaded. Check your connection and try again.",
		retry: 'Try again',
	},
	newQuote: 'New quote',
	copy: 'Copy',
	copied: 'Copied',
	share: 'Share on X',
	newTab: ' (opens in a new tab)',
	copiedNote: 'Quote copied to the clipboard.',
	copyFailed: 'Copying was blocked; select the quote to copy it.',
	note: "Quotes come from freeCodeCamp's quote list, loaded live. A new quote never repeats the one before it.",
} as const;

const es = {
	postcard: 'Postal',
	loading: 'Clasificando el correo…',
	error: {
		message: 'Las frases no llegaron: no se pudo cargar la lista. Revisa tu conexión e inténtalo de nuevo.',
		retry: 'Reintentar',
	},
	newQuote: 'Nueva frase',
	copy: 'Copiar',
	copied: 'Copiada',
	share: 'Compartir en X',
	newTab: ' (se abre en una pestaña nueva)',
	copiedNote: 'Frase copiada al portapapeles.',
	copyFailed: 'No se pudo copiar; selecciona la frase para copiarla.',
	note: 'Las frases vienen de la lista de freeCodeCamp y se cargan en directo. Una frase nueva nunca repite la anterior.',
} as const;

const de = {
	postcard: 'Postkarte',
	loading: 'Die Post wird sortiert…',
	error: {
		message: 'Die Zitate sind nicht angekommen: Die Liste konnte nicht geladen werden. Prüf deine Verbindung und versuch es noch einmal.',
		retry: 'Erneut versuchen',
	},
	newQuote: 'Neues Zitat',
	copy: 'Kopieren',
	copied: 'Kopiert',
	share: 'Auf X teilen',
	newTab: ' (öffnet in einem neuen Tab)',
	copiedNote: 'Zitat in die Zwischenablage kopiert.',
	copyFailed: 'Kopieren wurde blockiert; markiere das Zitat, um es zu kopieren.',
	note: 'Die Zitate stammen aus der Zitatliste von freeCodeCamp und werden live geladen. Ein neues Zitat wiederholt nie das vorherige.',
} as const;

export const messages = { en, es, de } satisfies Catalog<typeof en>;
