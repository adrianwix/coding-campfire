import type { Catalog } from '../../../site/i18n';

/** 18 URL Shortener in English, Spanish and German. API responses and example inputs stay in English. */
const en = {
	consoleTitle: 'Platform numbers',
	note: 'Each host name is checked with DNS-over-HTTPS, so the name you enter is sent to cloudflare-dns.com.',
	routes: {
		create: 'Checks that the host name resolves, stores the URL and answers with its short number. Form field: url.',
		visit: 'Redirects to the stored URL, or answers 404 with {"url":"Url not found"}.',
	},
	field: {
		label: 'Address to shorten',
		hint: 'A full address starting with http:// or https://',
		error: 'That address can’t be shortened: use a full address starting with http:// or https:// whose host exists.',
	},
	shorten: 'Shorten',
	plate: {
		word: 'Platform',
		goesTo: 'Goes to',
		open: 'Open',
		copy: 'Copy',
		copied: 'Short link copied.',
		blocked: 'Copying was blocked; select the link to copy it.',
		blank: 'Shorten an address and it gets the next platform number.',
	},
	links: {
		title: 'Your short links',
		note: 'Made in this visit, newest first. The links themselves stay in this browser’s database.',
		empty: 'No short links yet.',
		redirectsTo: 'redirects to ',
	},
} as const;

const es = {
	consoleTitle: 'Números de andén',
	note: 'Cada nombre de host se comprueba con DNS sobre HTTPS, así que el nombre que escribas se envía a cloudflare-dns.com.',
	routes: {
		create: 'Comprueba que el nombre de host se resuelva, guarda la URL y responde con su número corto. Campo del formulario: url.',
		visit: 'Redirige a la URL guardada, o responde 404 con {"url":"Url not found"}.',
	},
	field: {
		label: 'Dirección que acortar',
		hint: 'Una dirección completa que empiece por http:// o https://',
		error: 'Esa dirección no se puede acortar: usa una dirección completa que empiece por http:// o https:// y cuyo host exista.',
	},
	shorten: 'Acortar',
	plate: {
		word: 'Andén',
		goesTo: 'Va a',
		open: 'Abrir',
		copy: 'Copiar',
		copied: 'Enlace corto copiado.',
		blocked: 'Se bloqueó la copia; selecciona el enlace para copiarlo.',
		blank: 'Acorta una dirección y recibirá el siguiente número de andén.',
	},
	links: {
		title: 'Tus enlaces cortos',
		note: 'Creados en esta visita, los más recientes primero. Los enlaces en sí se quedan en la base de datos de este navegador.',
		empty: 'Aún no hay enlaces cortos.',
		redirectsTo: 'redirige a ',
	},
} as const;

const de = {
	consoleTitle: 'Gleisnummern',
	note: 'Jeder Hostname wird per DNS-over-HTTPS geprüft, deshalb wird der eingegebene Name an cloudflare-dns.com gesendet.',
	routes: {
		create: 'Prüft, ob sich der Hostname auflösen lässt, speichert die URL und antwortet mit ihrer Kurznummer. Formularfeld: url.',
		visit: 'Leitet zur gespeicherten URL weiter oder antwortet mit 404 und {"url":"Url not found"}.',
	},
	field: {
		label: 'Adresse zum Kürzen',
		hint: 'Eine vollständige Adresse, die mit http:// oder https:// beginnt',
		error: 'Diese Adresse lässt sich nicht kürzen: Verwende eine vollständige Adresse, die mit http:// oder https:// beginnt und deren Host existiert.',
	},
	shorten: 'Kürzen',
	plate: {
		word: 'Gleis',
		goesTo: 'Führt zu',
		open: 'Öffnen',
		copy: 'Kopieren',
		copied: 'Kurzlink kopiert.',
		blocked: 'Kopieren wurde blockiert; markiere den Link, um ihn zu kopieren.',
		blank: 'Kürze eine Adresse, und sie bekommt die nächste Gleisnummer.',
	},
	links: {
		title: 'Deine Kurzlinks',
		note: 'In diesem Besuch erstellt, die neuesten zuerst. Die Links selbst bleiben in der Datenbank dieses Browsers.',
		empty: 'Noch keine Kurzlinks.',
		redirectsTo: 'leitet weiter zu ',
	},
} as const;

export const messages = { en, es, de } satisfies Catalog<typeof en>;
