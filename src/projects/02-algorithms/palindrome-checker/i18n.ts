import type { Catalog } from '../../../site/i18n';

/**
 * 01 Palindrome Checker in English, Spanish and German. The example inputs are freeCodeCamp's test
 * cases and stay as they are (Route.tsx).
 */
const en = {
	object: 'The waiting-room mirror',
	about: {
		what: 'A palindrome reads the same forwards and backwards.',
		how: 'The function lower-cases your text, drops everything that isn’t a letter or a digit, and compares the result with its reverse.',
		mirror: 'The mirror shows both strings; the first pair that differs is the reason it isn’t one.',
	},
	field: {
		label: 'Type a word or sentence',
		hint: 'Punctuation, spaces and capitals are ignored.',
	},
	check: 'Check',
	board: {
		title: 'Result',
		empty: 'Type something to check',
		verdict: 'Verdict',
		yes: 'Palindrome',
		no: 'Not a palindrome',
		why: 'Why',
		nothing: 'No letters or digits to compare',
		same: { one: 'All {count} character reads the same both ways', other: 'All {count} characters read the same both ways' },
		differ: 'Position {position}: {forward} ≠ {reversed}',
	},
	mirror: {
		rows: 'Mirror rows',
		forward: 'Letters and digits',
		reversed: 'Reversed',
		nothingYet: 'nothing yet',
	},
} as const;

const es = {
	object: 'El espejo de la sala de espera',
	about: {
		what: 'Un palíndromo se lee igual de izquierda a derecha que de derecha a izquierda.',
		how: 'La función pasa tu texto a minúsculas, quita todo lo que no sea una letra o un dígito y compara el resultado con su reverso.',
		mirror: 'El espejo muestra las dos cadenas; el primer par que no coincide es la razón por la que no lo es.',
	},
	field: {
		label: 'Escribe una palabra o una frase',
		hint: 'Se ignoran la puntuación, los espacios y las mayúsculas.',
	},
	check: 'Comprobar',
	board: {
		title: 'Resultado',
		empty: 'Escribe algo para comprobar',
		verdict: 'Veredicto',
		yes: 'Palíndromo',
		no: 'No es un palíndromo',
		why: 'Por qué',
		nothing: 'No hay letras ni dígitos que comparar',
		same: { one: 'El único carácter se lee igual en ambos sentidos', other: 'Los {count} caracteres se leen igual en ambos sentidos' },
		differ: 'Posición {position}: {forward} ≠ {reversed}',
	},
	mirror: {
		rows: 'Filas del espejo',
		forward: 'Letras y dígitos',
		reversed: 'Al revés',
		nothingYet: 'nada todavía',
	},
} as const;

const de = {
	object: 'Der Spiegel im Wartesaal',
	about: {
		what: 'Ein Palindrom liest sich vorwärts und rückwärts gleich.',
		how: 'Die Funktion schreibt deinen Text klein, entfernt alles, was kein Buchstabe und keine Ziffer ist, und vergleicht das Ergebnis mit seiner Umkehrung.',
		mirror: 'Der Spiegel zeigt beide Zeichenketten; das erste Paar, das sich unterscheidet, ist der Grund, warum es keins ist.',
	},
	field: {
		label: 'Gib ein Wort oder einen Satz ein',
		hint: 'Satzzeichen, Leerzeichen und Großbuchstaben werden ignoriert.',
	},
	check: 'Prüfen',
	board: {
		title: 'Ergebnis',
		empty: 'Gib etwas zum Prüfen ein',
		verdict: 'Urteil',
		yes: 'Palindrom',
		no: 'Kein Palindrom',
		why: 'Warum',
		nothing: 'Keine Buchstaben oder Ziffern zum Vergleichen',
		same: { one: 'Das eine Zeichen liest sich in beide Richtungen gleich', other: 'Alle {count} Zeichen lesen sich in beide Richtungen gleich' },
		differ: 'Stelle {position}: {forward} ≠ {reversed}',
	},
	mirror: {
		rows: 'Zeilen im Spiegel',
		forward: 'Buchstaben und Ziffern',
		reversed: 'Umgekehrt',
		nothingYet: 'noch nichts',
	},
} as const;

export const messages = { en, es, de } satisfies Catalog<typeof en>;
