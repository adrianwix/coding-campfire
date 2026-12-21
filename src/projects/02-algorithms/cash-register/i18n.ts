import type { Catalog } from '../../../site/i18n';

/**
 * 05 Cash Register in English, Spanish and German. The status strings (OPEN, CLOSED,
 * INSUFFICIENT_FUNDS), the drawer keys (PENNY…) and the returned object are freeCodeCamp's contract and
 * stay in English; the unit names shown to people are translated.
 */
const en = {
	object: 'The ticket-office till',
	about: {
		what: 'The till works out the change for a sale from what is in its drawer.',
		how: 'It returns <code>INSUFFICIENT_FUNDS</code> when the drawer can’t make the exact change, <code>CLOSED</code> when the change empties the drawer, and otherwise <code>OPEN</code> with the coins and notes, largest first.',
		try: 'Change the drawer’s amounts to try the edge cases; the object it returns is shown in full under the tray.',
	},
	presets: {
		label: 'Presets',
		paid: '{price} paid with {cash}',
		notEnough: 'Not enough change',
		exact: 'Exactly the drawer',
	},
	units: {
		penny: 'Penny',
		nickel: 'Nickel',
		dime: 'Dime',
		quarter: 'Quarter',
		one: 'One dollar',
		five: 'Five dollars',
		ten: 'Ten dollars',
		twenty: 'Twenty dollars',
		hundred: 'One hundred dollars',
	},
	field: {
		price: 'Price',
		cash: 'Cash given',
		dollars: 'Dollars',
	},
	ringUp: 'Ring up',
	errors: {
		price: 'Enter the price in dollars, e.g. 19.50',
		cash: 'Enter the cash in dollars, e.g. 20',
		drawer: 'Dollars, e.g. 1.25',
		cover: 'Cash must cover the price',
	},
	drawer: {
		legend: 'Cash in drawer',
		note: 'The value of each compartment in dollars.',
		coins: { one: '{count} coin', other: '{count} coins' },
		notes: { one: '{count} note', other: '{count} notes' },
		wholeCoins: 'Not a whole number of coins',
		wholeNotes: 'Not a whole number of notes',
	},
	readout: {
		idle: 'Ring up a sale to see the change',
		exact: 'No change due: the customer paid the exact price',
		noStatus: '(empty status)',
	},
	tray: {
		title: 'Change',
		total: 'Total',
		insufficient: 'The drawer can’t make this change exactly.',
		nothing: 'Nothing to hand back.',
		empty: 'Empty',
	},
	json: {
		summary: 'The object checkCashRegister returned',
		label: 'Returned object',
	},
} as const;

const es = {
	object: 'La caja de la taquilla',
	about: {
		what: 'La caja calcula el cambio de una venta a partir de lo que hay en su cajón.',
		how: 'Devuelve <code>INSUFFICIENT_FUNDS</code> cuando el cajón no puede dar el cambio exacto, <code>CLOSED</code> cuando el cambio vacía el cajón y, en cualquier otro caso, <code>OPEN</code> con las monedas y los billetes, de mayor a menor.',
		try: 'Cambia los importes del cajón para probar los casos límite; el objeto que devuelve se muestra completo debajo de la bandeja.',
	},
	presets: {
		label: 'Ejemplos',
		paid: '{price} pagado con {cash}',
		notEnough: 'Cambio insuficiente',
		exact: 'Justo lo que hay en el cajón',
	},
	units: {
		penny: 'Centavo',
		nickel: '5 centavos',
		dime: '10 centavos',
		quarter: '25 centavos',
		one: 'Un dólar',
		five: 'Cinco dólares',
		ten: 'Diez dólares',
		twenty: 'Veinte dólares',
		hundred: 'Cien dólares',
	},
	field: {
		price: 'Precio',
		cash: 'Efectivo entregado',
		dollars: 'Dólares',
	},
	ringUp: 'Cobrar',
	errors: {
		price: 'Escribe el precio en dólares, p. ej. 19.50',
		cash: 'Escribe el efectivo en dólares, p. ej. 20',
		drawer: 'Dólares, p. ej. 1.25',
		cover: 'El efectivo debe cubrir el precio',
	},
	drawer: {
		legend: 'Efectivo en el cajón',
		note: 'El valor de cada compartimento en dólares.',
		coins: { one: '{count} moneda', other: '{count} monedas' },
		notes: { one: '{count} billete', other: '{count} billetes' },
		wholeCoins: 'No es un número entero de monedas',
		wholeNotes: 'No es un número entero de billetes',
	},
	readout: {
		idle: 'Cobra una venta para ver el cambio',
		exact: 'Sin cambio: el cliente pagó el precio exacto',
		noStatus: '(estado vacío)',
	},
	tray: {
		title: 'Cambio',
		total: 'Total',
		insufficient: 'El cajón no puede dar este cambio exacto.',
		nothing: 'No hay nada que devolver.',
		empty: 'Vacío',
	},
	json: {
		summary: 'El objeto que devolvió checkCashRegister',
		label: 'Objeto devuelto',
	},
} as const;

const de = {
	object: 'Die Kasse am Fahrkartenschalter',
	about: {
		what: 'Die Kasse berechnet das Wechselgeld für einen Verkauf aus dem, was in der Schublade liegt.',
		how: 'Sie gibt <code>INSUFFICIENT_FUNDS</code> zurück, wenn die Schublade das Wechselgeld nicht genau herausgeben kann, <code>CLOSED</code>, wenn das Wechselgeld die Schublade leert, und sonst <code>OPEN</code> mit den Münzen und Scheinen, die größten zuerst.',
		try: 'Ändere die Beträge in der Schublade, um die Grenzfälle auszuprobieren; das zurückgegebene Objekt siehst du vollständig unter der Ablage.',
	},
	presets: {
		label: 'Beispiele',
		paid: '{price} mit {cash} bezahlt',
		notEnough: 'Zu wenig Wechselgeld',
		exact: 'Genau der Inhalt der Schublade',
	},
	units: {
		penny: '1 Cent',
		nickel: '5 Cent',
		dime: '10 Cent',
		quarter: '25 Cent',
		one: 'Ein Dollar',
		five: 'Fünf Dollar',
		ten: 'Zehn Dollar',
		twenty: 'Zwanzig Dollar',
		hundred: 'Hundert Dollar',
	},
	field: {
		price: 'Preis',
		cash: 'Gegebenes Bargeld',
		dollars: 'Dollar',
	},
	ringUp: 'Kassieren',
	errors: {
		price: 'Gib den Preis in Dollar ein, z. B. 19.50',
		cash: 'Gib das Bargeld in Dollar ein, z. B. 20',
		drawer: 'Dollar, z. B. 1.25',
		cover: 'Das Bargeld muss den Preis decken',
	},
	drawer: {
		legend: 'Bargeld in der Schublade',
		note: 'Der Wert jedes Fachs in Dollar.',
		coins: { one: '{count} Münze', other: '{count} Münzen' },
		notes: { one: '{count} Schein', other: '{count} Scheine' },
		wholeCoins: 'Keine ganze Anzahl Münzen',
		wholeNotes: 'Keine ganze Anzahl Scheine',
	},
	readout: {
		idle: 'Kassiere einen Verkauf, um das Wechselgeld zu sehen',
		exact: 'Kein Wechselgeld: Der Kunde hat den genauen Preis bezahlt',
		noStatus: '(leerer Status)',
	},
	tray: {
		title: 'Wechselgeld',
		total: 'Summe',
		insufficient: 'Die Schublade kann dieses Wechselgeld nicht genau herausgeben.',
		nothing: 'Es gibt nichts zurückzugeben.',
		empty: 'Leer',
	},
	json: {
		summary: 'Das Objekt, das checkCashRegister zurückgegeben hat',
		label: 'Zurückgegebenes Objekt',
	},
} as const;

export const messages = { en, es, de, same: ['tray.total'] } satisfies Catalog<typeof en>;
