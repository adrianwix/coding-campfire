import type { Catalog } from '../../../../site/i18n';

/** JavaScript Calculator in English, Spanish and German. Keys and keyboard shortcuts stay as they are. */
const en = {
	keys: {
		clear: 'All clear',
		clearEntry: 'Clear entry',
		divide: 'Divide',
		multiply: 'Multiply',
		subtract: 'Subtract',
		add: 'Add',
		equals: 'Equals',
		decimal: 'Decimal point',
	},
	error: {
		divideByZero: 'Can’t divide by zero',
		restart: 'Press any key to start again.',
	},
	receipt: {
		title: 'Receipt',
		empty: 'Calculations print here when you press =.',
		tear: 'Tear off receipt',
	},
	help: 'Keyboard works too: digits, <kbd>+</kbd> <kbd>-</kbd> <kbd>*</kbd> <kbd>/</kbd>, <kbd>Enter</kbd> for equals, <kbd>Backspace</kbd> clears the entry and <kbd>Esc</kbd> clears everything.',
} as const;

const es = {
	keys: {
		clear: 'Borrar todo',
		clearEntry: 'Borrar entrada',
		divide: 'Dividir',
		multiply: 'Multiplicar',
		subtract: 'Restar',
		add: 'Sumar',
		equals: 'Igual',
		decimal: 'Punto decimal',
	},
	error: {
		divideByZero: 'No se puede dividir entre cero',
		restart: 'Pulsa cualquier tecla para empezar de nuevo.',
	},
	receipt: {
		title: 'Recibo',
		empty: 'Los cálculos se imprimen aquí cuando pulsas =.',
		tear: 'Arrancar el recibo',
	},
	help: 'También funciona con el teclado: dígitos, <kbd>+</kbd> <kbd>-</kbd> <kbd>*</kbd> <kbd>/</kbd>, <kbd>Intro</kbd> para el igual, <kbd>Retroceso</kbd> borra la entrada y <kbd>Esc</kbd> lo borra todo.',
} as const;

const de = {
	keys: {
		clear: 'Alles löschen',
		clearEntry: 'Eingabe löschen',
		divide: 'Teilen',
		multiply: 'Malnehmen',
		subtract: 'Subtrahieren',
		add: 'Addieren',
		equals: 'Gleich',
		decimal: 'Dezimalpunkt',
	},
	error: {
		divideByZero: 'Division durch null ist nicht möglich',
		restart: 'Drück eine beliebige Taste, um neu zu beginnen.',
	},
	receipt: {
		title: 'Kassenbon',
		empty: 'Rechnungen werden hier gedruckt, wenn du = drückst.',
		tear: 'Bon abreißen',
	},
	help: 'Die Tastatur funktioniert auch: Ziffern, <kbd>+</kbd> <kbd>-</kbd> <kbd>*</kbd> <kbd>/</kbd>, <kbd>Enter</kbd> für Gleich, <kbd>Rücktaste</kbd> löscht die Eingabe und <kbd>Esc</kbd> löscht alles.',
} as const;

export const messages = { en, es, de } satisfies Catalog<typeof en>;
