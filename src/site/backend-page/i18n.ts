import type { Catalog } from '../i18n/messages';

/** The backend template's own text (BackendPage.tsx, FlowSection.tsx). */
const en = {
	tryIt: 'Try it',
	noAnswer: 'The in-browser backend didn’t answer: {message}',
	api: {
		title: 'API',
		example: 'Example',
		copy: 'Copy',
		copied: 'Copied',
		selectToCopy: 'Select to copy',
		copyExample: 'example {text}',
	},
	reset: {
		button: 'Reset this project’s data',
		confirm: 'Confirm reset',
		askNode: 'Delete everything in the local Node server’s database for this project? This can’t be undone.',
		askBrowser: 'Delete everything this project stored in this browser? This can’t be undone.',
		delete: 'Delete the data',
		keep: 'Keep it',
		done: 'Data deleted. This project starts empty again.',
	},
	where: {
		node: 'This page is talking to the real Node server (VITE_BACKEND=node); data lives in that server’s database.',
		data: 'This backend runs in your browser, in a service worker; data lives in this browser only.',
		stateless: 'This backend runs in your browser, in a service worker; nothing is stored.',
	},
	flow: {
		title: 'How this request travels',
		loading: 'Laying the tracks…',
		failed:
			'The diagram couldn’t load. This request goes {request} from the page to the service worker, which runs the route’s handler and sends the response back.',
	},
} as const;

const es = {
	tryIt: 'Pruébalo',
	noAnswer: 'El backend del navegador no respondió: {message}',
	api: {
		title: 'API',
		example: 'Ejemplo',
		copy: 'Copiar',
		copied: 'Copiado',
		selectToCopy: 'Selecciona para copiar',
		copyExample: 'el ejemplo {text}',
	},
	reset: {
		button: 'Borrar los datos de este proyecto',
		confirm: 'Confirmar el borrado',
		askNode: '¿Borrar todo lo que este proyecto tiene en la base de datos del servidor Node local? No se puede deshacer.',
		askBrowser: '¿Borrar todo lo que este proyecto guardó en este navegador? No se puede deshacer.',
		delete: 'Borrar los datos',
		keep: 'Conservarlos',
		done: 'Datos borrados. Este proyecto vuelve a empezar vacío.',
	},
	where: {
		node: 'Esta página habla con el servidor Node real (VITE_BACKEND=node); los datos viven en la base de datos de ese servidor.',
		data: 'Este backend corre en tu navegador, en un service worker; los datos viven solo en este navegador.',
		stateless: 'Este backend corre en tu navegador, en un service worker; no se guarda nada.',
	},
	flow: {
		title: 'Cómo viaja esta petición',
		loading: 'Tendiendo las vías…',
		failed:
			'El diagrama no se pudo cargar. Esta petición va {request} desde la página hasta el service worker, que ejecuta el handler de la ruta y devuelve la respuesta.',
	},
} as const;

const de = {
	tryIt: 'Ausprobieren',
	noAnswer: 'Das Backend im Browser hat nicht geantwortet: {message}',
	api: {
		title: 'API',
		example: 'Beispiel',
		copy: 'Kopieren',
		copied: 'Kopiert',
		selectToCopy: 'Zum Kopieren markieren',
		copyExample: 'Beispiel {text}',
	},
	reset: {
		button: 'Daten dieses Projekts zurücksetzen',
		confirm: 'Zurücksetzen bestätigen',
		askNode: 'Alles in der Datenbank des lokalen Node-Servers für dieses Projekt löschen? Das lässt sich nicht rückgängig machen.',
		askBrowser: 'Alles löschen, was dieses Projekt in diesem Browser gespeichert hat? Das lässt sich nicht rückgängig machen.',
		delete: 'Daten löschen',
		keep: 'Behalten',
		done: 'Daten gelöscht. Dieses Projekt fängt wieder leer an.',
	},
	where: {
		node: 'Diese Seite spricht mit dem echten Node-Server (VITE_BACKEND=node); die Daten liegen in dessen Datenbank.',
		data: 'Dieses Backend läuft in deinem Browser, in einem Service Worker; die Daten bleiben nur in diesem Browser.',
		stateless: 'Dieses Backend läuft in deinem Browser, in einem Service Worker; es wird nichts gespeichert.',
	},
	flow: {
		title: 'So reist diese Anfrage',
		loading: 'Die Gleise werden verlegt …',
		failed:
			'Das Diagramm konnte nicht geladen werden. Diese Anfrage geht als {request} von der Seite zum Service Worker, der den Handler der Route ausführt und die Antwort zurückschickt.',
	},
} as const;

export const backendMessages = { en, es, de, same: ['api.title'] } satisfies Catalog<typeof en>;
