import type { Catalog } from '../../../site/i18n';

const en = {
	object: 'The cipher wheel',
	about: {
		one: 'ROT13 is a Caesar cipher: every capital letter moves 13 places along the alphabet, wrapping from Z back to A.',
		two: 'Spaces, digits and punctuation pass through unchanged.',
		three: 'Because the alphabet has 26 letters, shifting twice brings you back where you started.',
	},
	field: {
		label: 'Message',
		hint: 'Capital letters are shifted; spaces and punctuation pass through.',
	},
	board: { title: 'Decoded', row: 'Reads', empty: 'Type a message to decode' },
	copy: 'Copy',
	swap: 'Swap',
	copied: 'Decoded text copied.',
	blocked: 'Copying was blocked; select the text to copy it.',
	note: 'ROT13 is its own inverse: Swap moves the result into the message, so running it again gives your text back.',
	wheel: {
		last: 'Last letter: <outer>{from}</outer> on the outer ring becomes <inner>{to}</inner> on the inner ring.',
		idle: 'Outer ring: your letter. Inner ring: the letter 13 places on.',
	},
} as const;

const es = {
	object: 'La rueda de cifrado',
	about: {
		one: 'ROT13 es un cifrado César: cada letra mayúscula avanza 13 posiciones en el alfabeto y, al pasar de la Z, vuelve a la A.',
		two: 'Los espacios, los dígitos y la puntuación pasan sin cambios.',
		three: 'Como el alfabeto tiene 26 letras, aplicarlo dos veces te devuelve al punto de partida.',
	},
	field: {
		label: 'Mensaje',
		hint: 'Las mayúsculas se desplazan; los espacios y la puntuación pasan sin cambios.',
	},
	board: {
		title: 'Descifrado',
		row: 'Dice',
		empty: 'Escribe un mensaje para descifrarlo',
	},
	copy: 'Copiar',
	swap: 'Intercambiar',
	copied: 'Texto descifrado copiado.',
	blocked: 'No se pudo copiar; selecciona el texto para copiarlo.',
	note: 'ROT13 es su propia inversa: Intercambiar pasa el resultado al mensaje, así que al repetirlo recuperas tu texto.',
	wheel: {
		last: 'Última letra: <outer>{from}</outer> en el anillo exterior se convierte en <inner>{to}</inner> en el anillo interior.',
		idle: 'Anillo exterior: tu letra. Anillo interior: la letra 13 posiciones más adelante.',
	},
} as const;

const de = {
	object: 'Das Chiffrierrad',
	about: {
		one: 'ROT13 ist eine Caesar-Chiffre: Jeder Großbuchstabe rückt 13 Stellen im Alphabet vor und springt hinter dem Z zurück zum A.',
		two: 'Leerzeichen, Ziffern und Satzzeichen bleiben unverändert.',
		three: 'Da das Alphabet 26 Buchstaben hat, bringt dich zweimaliges Verschieben wieder zum Ausgangspunkt.',
	},
	field: {
		label: 'Nachricht',
		hint: 'Großbuchstaben werden verschoben; Leerzeichen und Satzzeichen bleiben unverändert.',
	},
	board: {
		title: 'Entschlüsselt',
		row: 'Lautet',
		empty: 'Gib eine Nachricht zum Entschlüsseln ein',
	},
	copy: 'Kopieren',
	swap: 'Tauschen',
	copied: 'Entschlüsselter Text kopiert.',
	blocked: 'Kopieren wurde blockiert; markiere den Text, um ihn zu kopieren.',
	note: 'ROT13 ist seine eigene Umkehrung: Tauschen setzt das Ergebnis in die Nachricht ein, ein erneutes Anwenden bringt also deinen Text zurück.',
	wheel: {
		last: 'Letzter Buchstabe: <outer>{from}</outer> auf dem äußeren Ring wird zu <inner>{to}</inner> auf dem inneren Ring.',
		idle: 'Äußerer Ring: dein Buchstabe. Innerer Ring: der Buchstabe 13 Stellen weiter.',
	},
} as const;

export const messages = { en, es, de } satisfies Catalog<typeof en>;
