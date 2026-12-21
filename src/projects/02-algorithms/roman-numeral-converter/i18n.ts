import type { Catalog } from '../../../site/i18n';

/** 02 Roman Numeral Converter in English, Spanish and German. The numerals and the table stay as they are. */
const en = {
	object: 'The milestone',
	about: {
		what: 'Roman numerals write a number as a sum of letters, largest first.',
		how: 'The function walks a table from M (1000) down to I (1), taking each value as often as it still fits; the pairs CM, CD, XC, XL, IX and IV are in the table so 4 becomes IV, not IIII.',
		tiles: 'The tiles under the numeral are those steps, in order.',
	},
	field: {
		label: 'Number',
		hint: 'Whole numbers from 1 to 3999. Arrow keys step by one.',
	},
	error: {
		base: 'Enter a whole number from 1 to 3999',
		nan: 'Enter a whole number from 1 to 3999: “{text}” isn’t a number.',
		fraction: 'Enter a whole number from 1 to 3999: {text} isn’t a whole number.',
		small: 'Enter a whole number from 1 to 3999: {num} is too small.',
		large: 'Enter a whole number from 1 to 3999: {num} is too large.',
	},
	less: 'One less',
	more: 'One more',
	convert: 'Convert',
	stone: {
		none: 'Nothing carved yet',
		label: '{num} in Roman numerals',
		noNumeral: 'No numeral: {reason}',
	},
	parts: 'How it adds up',
} as const;

const es = {
	object: 'El mojón',
	about: {
		what: 'Los números romanos escriben un número como una suma de letras, de mayor a menor.',
		how: 'La función recorre una tabla desde M (1000) hasta I (1), tomando cada valor tantas veces como todavía quepa; los pares CM, CD, XC, XL, IX e IV están en la tabla para que 4 sea IV y no IIII.',
		tiles: 'Las fichas bajo el número son esos pasos, en orden.',
	},
	field: {
		label: 'Número',
		hint: 'Números enteros del 1 al 3999. Las flechas avanzan de uno en uno.',
	},
	error: {
		base: 'Escribe un número entero del 1 al 3999',
		nan: 'Escribe un número entero del 1 al 3999: “{text}” no es un número.',
		fraction: 'Escribe un número entero del 1 al 3999: {text} no es un número entero.',
		small: 'Escribe un número entero del 1 al 3999: {num} es demasiado pequeño.',
		large: 'Escribe un número entero del 1 al 3999: {num} es demasiado grande.',
	},
	less: 'Uno menos',
	more: 'Uno más',
	convert: 'Convertir',
	stone: {
		none: 'Todavía no hay nada grabado',
		label: '{num} en números romanos',
		noNumeral: 'Sin número romano: {reason}',
	},
	parts: 'Cómo se suma',
} as const;

const de = {
	object: 'Der Meilenstein',
	about: {
		what: 'Römische Zahlen schreiben eine Zahl als Summe von Buchstaben, der größte zuerst.',
		how: 'Die Funktion geht eine Tabelle von M (1000) bis I (1) durch und nimmt jeden Wert so oft, wie er noch hineinpasst; die Paare CM, CD, XC, XL, IX und IV stehen in der Tabelle, damit aus 4 IV wird und nicht IIII.',
		tiles: 'Die Kacheln unter der Zahl sind diese Schritte, der Reihe nach.',
	},
	field: {
		label: 'Zahl',
		hint: 'Ganze Zahlen von 1 bis 3999. Mit den Pfeiltasten geht es in Einerschritten.',
	},
	error: {
		base: 'Gib eine ganze Zahl von 1 bis 3999 ein',
		nan: 'Gib eine ganze Zahl von 1 bis 3999 ein: „{text}“ ist keine Zahl.',
		fraction: 'Gib eine ganze Zahl von 1 bis 3999 ein: {text} ist keine ganze Zahl.',
		small: 'Gib eine ganze Zahl von 1 bis 3999 ein: {num} ist zu klein.',
		large: 'Gib eine ganze Zahl von 1 bis 3999 ein: {num} ist zu groß.',
	},
	less: 'Eins weniger',
	more: 'Eins mehr',
	convert: 'Umwandeln',
	stone: {
		none: 'Noch nichts eingemeißelt',
		label: '{num} in römischen Zahlen',
		noNumeral: 'Keine römische Zahl: {reason}',
	},
	parts: 'So setzt es sich zusammen',
} as const;

export const messages = { en, es, de } satisfies Catalog<typeof en>;
