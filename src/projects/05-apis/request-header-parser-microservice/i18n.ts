import type { Catalog } from '../../../site/i18n';

const en = {
	consoleTitle: 'Luggage tag',
	does: 'Answers with the IP address, preferred languages (Accept-Language) and software (User-Agent) of whoever asks.',
	intro:
		'Every request carries a label: who sent it, in which languages they read, and with what software. Ask the service to read yours.',
	ask: 'Who am I?',
	simulated:
		'<strong>Simulated.</strong> A browser can’t see its own public IP address, so this backend, running in your browser, makes one up. The country is a guess from your browser’s language and time zone; nothing is looked up or sent anywhere.',
	real: 'This is the real address the Node server sees for your request.',
	tag: {
		label: 'Luggage tag',
		ip: 'IP address',
		language: 'Language',
		software: 'Software',
		guessed: '(guessed)',
		unknown: 'unknown',
	},
} as const;

const es = {
	consoleTitle: 'Etiqueta de equipaje',
	does: 'Responde con la dirección IP, los idiomas preferidos (Accept-Language) y el software (User-Agent) de quien pregunta.',
	intro:
		'Cada petición lleva una etiqueta: quién la envió, en qué idiomas lee y con qué software. Pídele al servicio que lea la tuya.',
	ask: '¿Quién soy?',
	simulated:
		'<strong>Simulado.</strong> Un navegador no puede ver su propia dirección IP pública, así que este backend, que se ejecuta en tu navegador, se inventa una. El país es una suposición a partir del idioma y la zona horaria de tu navegador; no se consulta ni se envía nada a ningún sitio.',
	real: 'Esta es la dirección real que el servidor Node ve en tu petición.',
	tag: {
		label: 'Etiqueta de equipaje',
		ip: 'Dirección IP',
		language: 'Idioma',
		software: 'Software',
		guessed: '(supuesto)',
		unknown: 'desconocido',
	},
} as const;

const de = {
	consoleTitle: 'Kofferanhänger',
	does: 'Antwortet mit der IP-Adresse, den bevorzugten Sprachen (Accept-Language) und der Software (User-Agent) des Anfragenden.',
	intro:
		'Jede Anfrage trägt ein Etikett: wer sie geschickt hat, in welchen Sprachen er liest und mit welcher Software. Lass den Dienst deins lesen.',
	ask: 'Wer bin ich?',
	simulated:
		'<strong>Simuliert.</strong> Ein Browser kann seine eigene öffentliche IP-Adresse nicht sehen, deshalb denkt sich dieses Backend, das in deinem Browser läuft, eine aus. Das Land ist eine Vermutung anhand von Sprache und Zeitzone deines Browsers; nichts wird nachgeschlagen oder irgendwohin gesendet.',
	real: 'Das ist die echte Adresse, die der Node-Server bei deiner Anfrage sieht.',
	tag: {
		label: 'Kofferanhänger',
		ip: 'IP-Adresse',
		language: 'Sprache',
		software: 'Software',
		guessed: '(vermutet)',
		unknown: 'unbekannt',
	},
} as const;

export const messages = { en, es, de, same: ['tag.software'] } satisfies Catalog<typeof en>;
