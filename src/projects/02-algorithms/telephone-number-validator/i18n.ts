import type { Catalog } from '../../../site/i18n';

/**
 * 04 Telephone Number Validator in English, Spanish and German. The example numbers are freeCodeCamp's
 * test inputs and stay as they are (Route.tsx).
 */
const en = {
	object: 'The station payphone',
	about: {
		digits: 'A US number has 10 digits, optionally after the country code 1.',
		allowed:
			'Spaces, dashes and a pair of parentheses around the 3-digit area code are allowed; letters, odd brackets and other country codes are not.',
		board: 'The board names the rule that decided the answer, checked in the same order the function checks them.',
	},
	field: { label: 'Phone number', hint: 'Any US format, e.g. 1 (555) 555-5555.' },
	check: 'Check',
	clear: 'Clear',
	board: {
		title: 'Result',
		empty: 'Type a number to check',
		verdict: 'Verdict',
		valid: 'Valid US number',
		invalid: 'Not a valid US number',
		rule: 'Rule',
	},
	rule: {
		withCode: 'Country code 1, then 10 digits',
		noCode: '10 digits, no country code',
		question: 'Question marks aren’t allowed',
		length: 'A US number has 10 digits after the country code',
		code: 'The country code must be 1',
		balanced: 'Parentheses must be balanced',
		areaDigits: 'Parentheses must hold exactly the 3-digit area code',
		areaAfterCode: 'The area code in parentheses must come right after the country code',
		areaFirst: 'The area code in parentheses must come first',
		format: 'It doesn’t match a US number format',
	},
	phone: 'Telephone',
	history: {
		title: 'Last checks',
		empty: 'Press Check or Enter, or pick an example, and the number is torn off here.',
		valid: 'Valid',
		invalid: 'Not valid',
		again: ': check again',
	},
} as const;

const es = {
	object: 'El teléfono público de la estación',
	about: {
		digits: 'Un número de EE. UU. tiene 10 dígitos, opcionalmente después del código de país 1.',
		allowed:
			'Se permiten espacios, guiones y un par de paréntesis alrededor del prefijo de 3 dígitos; no se permiten letras, paréntesis raros ni otros códigos de país.',
		board: 'El tablero nombra la regla que decidió la respuesta, comprobada en el mismo orden en que lo hace la función.',
	},
	field: { label: 'Número de teléfono', hint: 'Cualquier formato de EE. UU., por ejemplo 1 (555) 555-5555.' },
	check: 'Comprobar',
	clear: 'Borrar',
	board: {
		title: 'Resultado',
		empty: 'Escribe un número para comprobar',
		verdict: 'Veredicto',
		valid: 'Número de EE. UU. válido',
		invalid: 'No es un número de EE. UU. válido',
		rule: 'Regla',
	},
	rule: {
		withCode: 'Código de país 1 y luego 10 dígitos',
		noCode: '10 dígitos, sin código de país',
		question: 'No se permiten signos de interrogación',
		length: 'Un número de EE. UU. tiene 10 dígitos después del código de país',
		code: 'El código de país debe ser 1',
		balanced: 'Los paréntesis deben estar equilibrados',
		areaDigits: 'Los paréntesis deben contener exactamente el prefijo de 3 dígitos',
		areaAfterCode: 'El prefijo entre paréntesis debe ir justo después del código de país',
		areaFirst: 'El prefijo entre paréntesis debe ir primero',
		format: 'No coincide con ningún formato de número de EE. UU.',
	},
	phone: 'Teléfono',
	history: {
		title: 'Últimas comprobaciones',
		empty: 'Pulsa Comprobar o Intro, o elige un ejemplo, y el número se arranca aquí.',
		valid: 'Válido',
		invalid: 'No válido',
		again: ': comprobar de nuevo',
	},
} as const;

const de = {
	object: 'Das Münztelefon am Bahnhof',
	about: {
		digits: 'Eine US-Nummer hat 10 Ziffern, optional nach der Landesvorwahl 1.',
		allowed:
			'Leerzeichen, Bindestriche und ein Klammerpaar um die 3-stellige Ortsvorwahl sind erlaubt; Buchstaben, seltsame Klammern und andere Landesvorwahlen nicht.',
		board: 'Die Tafel nennt die Regel, die die Antwort bestimmt hat, geprüft in derselben Reihenfolge wie in der Funktion.',
	},
	field: { label: 'Telefonnummer', hint: 'Jedes US-Format, z. B. 1 (555) 555-5555.' },
	check: 'Prüfen',
	clear: 'Leeren',
	board: {
		title: 'Ergebnis',
		empty: 'Gib eine Nummer zum Prüfen ein',
		verdict: 'Urteil',
		valid: 'Gültige US-Nummer',
		invalid: 'Keine gültige US-Nummer',
		rule: 'Regel',
	},
	rule: {
		withCode: 'Landesvorwahl 1, dann 10 Ziffern',
		noCode: '10 Ziffern, keine Landesvorwahl',
		question: 'Fragezeichen sind nicht erlaubt',
		length: 'Eine US-Nummer hat 10 Ziffern nach der Landesvorwahl',
		code: 'Die Landesvorwahl muss 1 sein',
		balanced: 'Die Klammern müssen ausgeglichen sein',
		areaDigits: 'Die Klammern müssen genau die 3-stellige Ortsvorwahl enthalten',
		areaAfterCode: 'Die Ortsvorwahl in Klammern muss direkt nach der Landesvorwahl stehen',
		areaFirst: 'Die Ortsvorwahl in Klammern muss zuerst stehen',
		format: 'Sie passt zu keinem US-Nummernformat',
	},
	phone: 'Telefon',
	history: {
		title: 'Letzte Prüfungen',
		empty: 'Drücke Prüfen oder die Eingabetaste oder wähle ein Beispiel, und die Nummer wird hier abgerissen.',
		valid: 'Gültig',
		invalid: 'Ungültig',
		again: ': erneut prüfen',
	},
} as const;

export const messages = { en, es, de } satisfies Catalog<typeof en>;
