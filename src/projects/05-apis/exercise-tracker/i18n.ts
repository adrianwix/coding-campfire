import type { Catalog } from '../../../site/i18n';

/**
 * 19 Exercise Tracker in English, Spanish and German. API paths, form field names, example requests and
 * the API's own error messages stay in English (freeCodeCamp's contract).
 */
const en = {
	console: 'Training timetable',
	steps: {
		label: 'Steps',
		user: 'New passenger',
		add: 'Log a trip',
		log: 'Timetable',
	},
	routes: {
		newUser: 'Creates a passenger. Form field: username. Answers with username and _id.',
		users: 'Lists every passenger with username and _id.',
		add: 'Logs a trip. Form fields: userId, description, duration (minutes) and an optional date (yyyy-mm-dd).',
		log: 'A passenger’s trips with their count; from, to (yyyy-mm-dd) and limit narrow it down.',
	},
	rejected: 'The service didn’t accept that.',
	user: { username: 'Username', submit: 'Add passenger' },
	add: {
		id: 'Passenger id',
		idHint: 'Filled in when you add or pick a passenger',
		description: 'Description',
		descriptionPlaceholder: 'Morning run',
		minutes: 'Minutes',
		date: 'Date (optional)',
		dateHint: 'yyyy-mm-dd; empty is today',
		submit: 'Log trip',
	},
	log: {
		id: 'Passenger id',
		from: 'From (optional)',
		to: 'To (optional)',
		limit: 'Limit (optional)',
		limitHint: 'How many of the newest trips',
		submit: 'Show timetable',
	},
	table: {
		title: 'Timetable',
		count: { one: '{name}: {count} trip', other: '{name}: {count} trips' },
		empty: 'Log a trip or show a passenger’s timetable to see it here.',
		none: 'No trips logged yet.',
		date: 'Date',
		description: 'Description',
		minutes: 'Minutes',
	},
	users: {
		title: 'Passengers',
		loading: 'Reading the passenger list…',
		empty: 'No passengers yet. Add one in step 1.',
		chosen: 'Chosen',
		use: 'Use this passenger',
	},
} as const;

const es = {
	console: 'Horario de entrenamiento',
	steps: {
		label: 'Pasos',
		user: 'Nuevo pasajero',
		add: 'Registrar un viaje',
		log: 'Horario',
	},
	routes: {
		newUser: 'Crea un pasajero. Campo del formulario: username. Responde con username y _id.',
		users: 'Lista a todos los pasajeros con username y _id.',
		add: 'Registra un viaje. Campos del formulario: userId, description, duration (minutos) y una date opcional (yyyy-mm-dd).',
		log: 'Los viajes de un pasajero con su total; from, to (yyyy-mm-dd) y limit lo acotan.',
	},
	rejected: 'El servicio no aceptó eso.',
	user: { username: 'Nombre de usuario', submit: 'Añadir pasajero' },
	add: {
		id: 'Id del pasajero',
		idHint: 'Se rellena al añadir o elegir un pasajero',
		description: 'Descripción',
		descriptionPlaceholder: 'Carrera matutina',
		minutes: 'Minutos',
		date: 'Fecha (opcional)',
		dateHint: 'yyyy-mm-dd; vacío es hoy',
		submit: 'Registrar viaje',
	},
	log: {
		id: 'Id del pasajero',
		from: 'Desde (opcional)',
		to: 'Hasta (opcional)',
		limit: 'Límite (opcional)',
		limitHint: 'Cuántos de los viajes más recientes',
		submit: 'Mostrar horario',
	},
	table: {
		title: 'Horario',
		count: { one: '{name}: {count} viaje', other: '{name}: {count} viajes' },
		empty: 'Registra un viaje o muestra el horario de un pasajero para verlo aquí.',
		none: 'Aún no hay viajes registrados.',
		date: 'Fecha',
		description: 'Descripción',
		minutes: 'Minutos',
	},
	users: {
		title: 'Pasajeros',
		loading: 'Leyendo la lista de pasajeros…',
		empty: 'Aún no hay pasajeros. Añade uno en el paso 1.',
		chosen: 'Elegido',
		use: 'Usar este pasajero',
	},
} as const;

const de = {
	console: 'Trainingsfahrplan',
	steps: {
		label: 'Schritte',
		user: 'Neuer Fahrgast',
		add: 'Fahrt eintragen',
		log: 'Fahrplan',
	},
	routes: {
		newUser: 'Legt einen Fahrgast an. Formularfeld: username. Antwortet mit username und _id.',
		users: 'Listet alle Fahrgäste mit username und _id auf.',
		add: 'Trägt eine Fahrt ein. Formularfelder: userId, description, duration (Minuten) und ein optionales date (yyyy-mm-dd).',
		log: 'Die Fahrten eines Fahrgasts mit ihrer Anzahl; from, to (yyyy-mm-dd) und limit grenzen sie ein.',
	},
	rejected: 'Der Dienst hat das nicht akzeptiert.',
	user: { username: 'Benutzername', submit: 'Fahrgast hinzufügen' },
	add: {
		id: 'Fahrgast-ID',
		idHint: 'Wird ausgefüllt, wenn du einen Fahrgast hinzufügst oder auswählst',
		description: 'Beschreibung',
		descriptionPlaceholder: 'Morgenlauf',
		minutes: 'Minuten',
		date: 'Datum (optional)',
		dateHint: 'yyyy-mm-dd; leer ist heute',
		submit: 'Fahrt eintragen',
	},
	log: {
		id: 'Fahrgast-ID',
		from: 'Von (optional)',
		to: 'Bis (optional)',
		limit: 'Höchstzahl (optional)',
		limitHint: 'Wie viele der neuesten Fahrten',
		submit: 'Fahrplan anzeigen',
	},
	table: {
		title: 'Fahrplan',
		count: { one: '{name}: {count} Fahrt', other: '{name}: {count} Fahrten' },
		empty: 'Trag eine Fahrt ein oder zeig den Fahrplan eines Fahrgasts an, um ihn hier zu sehen.',
		none: 'Noch keine Fahrten eingetragen.',
		date: 'Datum',
		description: 'Beschreibung',
		minutes: 'Minuten',
	},
	users: {
		title: 'Fahrgäste',
		loading: 'Fahrgastliste wird gelesen…',
		empty: 'Noch keine Fahrgäste. Füge im Schritt 1 einen hinzu.',
		chosen: 'Ausgewählt',
		use: 'Diesen Fahrgast verwenden',
	},
} as const;

export const messages = { en, es, de } satisfies Catalog<typeof en>;
