import type { Catalog } from '../i18n/messages';

/**
 * The Request Flow's text: the station cards, every stage of every route of the ten backends, and the
 * diagram's controls. The stages follow the code that runs (see services.ts). Route keys match `key` in
 * services.ts; a store step's `backDesc` is optional (the default is `stage.storeBack`).
 */

const en = {
	nodes: {
		browser: { name: 'Browser', sub: 'this page' },
		worker: { name: 'Service worker', sub: 'sw.js, here' },
		express: { name: 'Express', sub: 'route table' },
		handler: { name: 'Handler', sub: 'core.ts' },
		dns: { name: 'DNS', sub: 'Cloudflare DoH' },
		store: { name: 'MongoDB', sub: 'IndexedDB here' },
		proxy: { name: 'Proxy', sub: 'freeCodeCamp' },
		file: { name: 'File reader', sub: 'File API' },
	},
	stage: {
		browserSends: 'Browser sends {line}',
		browserSendsDesc: 'This page calls fetch() on the project’s API address.',
		workerCatches: 'Service worker catches it',
		workerCatchesDesc:
			'The site’s service worker answers API requests inside this browser, so nothing goes to a server. (Before it takes control of a fresh page, the page answers the same way itself.)',
		noRoute: 'Express finds no route: 404',
		noRouteDesc: 'No route of this project matches {line}, so the router answers 404 without calling a handler.',
		routes: 'Express routes {method} {pattern}',
		routesDesc: 'The project’s route table, the same one Express mounts in Node, picks the handler for this method and path.',
		handlerRuns: 'Handler runs',
		storeNote: 'The Mongoose-style model writes to IndexedDB in this browser instead of a MongoDB server.',
		storeBack: 'The handler gets the documents back.',
		sends: 'Express sends the response',
		sendsDesc: 'The handler’s result becomes {answer}.',
		answerJson: 'the JSON (or plain text) answer',
		workerReturns: 'Service worker returns it',
		workerReturnsDesc: 'The worker hands the response to the page as if it came over the network.',
		receives: 'Browser receives the response',
		receivesStatus: 'Browser receives {status}',
		exampleDesc: 'This is the example request. Send your own with the form above and it shows here.',
		ownDesc: 'The page shows the response in the ticket above.',
	},
	services: {
		'timestamp-microservice': {
			name: 'Timestamp',
			routes: {
				get: {
					handler: 'Parses the date (a number counts as Unix seconds; nothing means now) and builds unix and utc. No other service is needed.',
				},
			},
		},
		'request-header-parser-microservice': {
			name: 'Request Header Parser',
			routes: {
				whoami: {
					handler:
						'Reads Accept-Language and User-Agent from the request headers. A browser cannot see its own public IP address, so ipaddress says so.',
				},
			},
		},
		'url-shortener-microservice': {
			name: 'URL Shortener',
			routes: {
				new: {
					handler: 'Takes the host name out of the submitted URL.',
					dns: {
						out: 'Handler asks DNS about the host',
						outDesc: 'A browser cannot call node:dns, so the lookup is a DNS-over-HTTPS query to cloudflare-dns.com.',
						back: 'DNS answers: found or not',
						backDesc: 'If the host does not resolve, the handler answers {"error":"invalid URL"} and stops here.',
					},
					store: {
						out: 'MongoDB saves the new link',
						back: 'MongoDB returns the saved link',
						outDesc: 'The handler counts the saved links and stores this one with the next number.',
					},
				},
				visit: {
					handler: 'Reads the short number from the path.',
					store: {
						out: 'MongoDB looks up the short URL',
						back: 'MongoDB returns the original URL',
						outDesc: 'The handler finds the link with this number.',
					},
					answer: 'a 302 redirect to the original URL',
				},
			},
		},
		'exercise-tracker': {
			name: 'Exercise Tracker',
			routes: {
				newUser: {
					handler: 'Reads the username from the form.',
					store: { out: 'MongoDB creates the user', back: 'MongoDB returns the new _id', outDesc: 'The handler creates a user document.' },
				},
				add: {
					handler: 'Checks that userId, description and duration are filled and the date is valid.',
					store: {
						out: 'MongoDB adds the exercise',
						back: 'MongoDB returns the user',
						outDesc: 'The handler finds the user and puts the exercise first in the log.',
					},
				},
				users: {
					handler: 'Asks for every user, without their logs.',
					store: { out: 'MongoDB lists the users', back: 'MongoDB returns the users', outDesc: 'The handler reads all user documents.' },
				},
				log: {
					handler: 'Reads userId, from, to and limit from the query.',
					store: {
						out: 'MongoDB finds the log',
						back: 'MongoDB returns the log',
						outDesc: 'The handler finds the user; from and to filter the log, limit cuts it.',
					},
				},
			},
		},
		'file-metadata-microservice': {
			name: 'File Metadata',
			routes: {
				analyse: {
					handler: 'Takes the upfile field from the multipart form.',
					file: {
						out: 'Handler reads the file',
						outDesc: 'Instead of multer, the browser’s own File object gives the name, type and size. The file never leaves this browser.',
						back: 'File reader returns name, type, size',
						backDesc: 'The handler puts the three values into the JSON answer.',
					},
				},
			},
		},
		'metric-imperial-converter': {
			name: 'Metric-Imperial Converter',
			routes: {
				convert: {
					handler:
						'Splits the input into number and unit, converts it and rounds to 5 decimals. An invalid number or unit is answered as plain text.',
				},
			},
		},
		'issue-tracker': {
			name: 'Issue Tracker',
			routes: {
				list: {
					handler: 'Reads the project from the path and the filters from the query.',
					store: {
						out: 'MongoDB finds the project',
						back: 'MongoDB returns its issues',
						outDesc: 'The handler finds the project; every query field must match.',
					},
				},
				create: {
					handler: 'Reads issue_title, issue_text, created_by and the optional fields.',
					store: {
						out: 'MongoDB saves the issue',
						back: 'MongoDB returns the new issue',
						outDesc: 'The handler adds the issue to the project, creating the project if it is new.',
					},
				},
				update: {
					handler: 'Keeps the fields that were filled in; with none it answers “no updated field sent”.',
					store: {
						out: 'MongoDB updates the issue',
						back: 'MongoDB confirms the update',
						outDesc: 'The handler sets the fields and updated_on on the issue with this _id.',
					},
				},
				remove: {
					handler: 'Reads the _id; without one it answers “_id error”.',
					store: { out: 'MongoDB deletes the issue', back: 'MongoDB confirms the delete', outDesc: 'The handler removes the issue from its project.' },
				},
			},
		},
		'personal-library': {
			name: 'Personal Library',
			routes: {
				list: {
					handler: 'Asks for every book.',
					store: { out: 'MongoDB lists the books', back: 'MongoDB returns the books', outDesc: 'The handler reads all books with their comment counts.' },
				},
				create: {
					handler: 'Reads the title; without one it answers “No title send”.',
					store: { out: 'MongoDB saves the book', back: 'MongoDB returns the book', outDesc: 'The handler stores a new book.' },
				},
				clear: {
					handler: 'Clears the shelf.',
					store: { out: 'MongoDB deletes every book', back: 'MongoDB confirms', outDesc: 'The handler deletes all books.' },
				},
				get: {
					handler: 'Reads the book id from the path.',
					store: { out: 'MongoDB finds the book', back: 'MongoDB returns the book', outDesc: 'The handler finds one book with its comments.' },
				},
				comment: {
					handler: 'Reads the comment.',
					store: { out: 'MongoDB adds the comment', back: 'MongoDB returns the book', outDesc: 'The handler puts the comment first and counts it.' },
				},
				remove: {
					handler: 'Reads the book id from the path.',
					store: { out: 'MongoDB deletes the book', back: 'MongoDB confirms', outDesc: 'The handler deletes this one book.' },
				},
			},
		},
		'stock-price-checker': {
			name: 'Stock Price Checker',
			routes: {
				prices: {
					handler: 'Reads one or two stock symbols and the like flag. Likes count once per browser, because the browser cannot see an IP address.',
					store: {
						out: 'MongoDB finds the stock and stores the like',
						back: 'MongoDB returns the like count',
						outDesc: 'The handler finds the stock (or creates it) and adds this browser’s like when asked.',
					},
					proxy: {
						out: 'Handler asks the proxy for the price',
						outDesc: 'The browser calls freeCodeCamp’s quote proxy (stock-price-checker-proxy.freecodecamp.rocks) directly.',
						back: 'The proxy answers',
						backDesc:
							'With a price, the handler answers the stock, price and likes. When the proxy has no quote (it answers “Unknown symbol”), the handler answers an error instead.',
					},
				},
			},
		},
		'anonymous-message-board': {
			name: 'Anonymous Message Board',
			routes: {
				threads: {
					handler: 'Asks for the board’s 10 newest threads.',
					store: {
						out: 'MongoDB finds the threads',
						back: 'MongoDB returns the threads',
						outDesc: 'The handler hides passwords and report flags and keeps 3 replies per thread.',
					},
				},
				newThread: {
					handler: 'Reads the text and delete password.',
					store: { out: 'MongoDB saves the thread', back: 'MongoDB returns the thread', outDesc: 'The handler stores the thread on this board.' },
				},
				reportThread: {
					handler: 'Reads the thread to report.',
					store: { out: 'MongoDB marks it reported', back: 'MongoDB confirms', outDesc: 'The handler sets reported on the thread.' },
				},
				deleteThread: {
					handler: 'Reads the thread id and password.',
					store: { out: 'MongoDB checks the password', back: 'MongoDB confirms', outDesc: 'With the right password, the thread’s text becomes [deleted].' },
				},
				replies: {
					handler: 'Reads thread_id from the query.',
					store: { out: 'MongoDB finds the thread', back: 'MongoDB returns the thread', outDesc: 'The handler returns the whole thread with all its replies.' },
				},
				newReply: {
					handler: 'Reads the reply text, password and thread_id.',
					store: { out: 'MongoDB saves the reply', back: 'MongoDB returns the thread', outDesc: 'The handler puts the reply first and bumps the thread.' },
				},
				reportReply: {
					handler: 'Reads the thread and reply to report.',
					store: { out: 'MongoDB marks it reported', back: 'MongoDB returns the thread', outDesc: 'The handler sets reported on the reply.' },
				},
				deleteReply: {
					handler: 'Reads the thread, reply and password.',
					store: { out: 'MongoDB checks the password', back: 'MongoDB returns the thread', outDesc: 'With the right password, the reply’s text becomes [deleted].' },
				},
			},
		},
	},
	ui: {
		label: 'Request flow',
		yourLast: 'Your last request',
		service: 'Service',
		diagram: 'Request diagram',
		zoomOut: 'Zoom out',
		zoomIn: 'Zoom in',
		fit: 'Fit',
		arrange: 'Arrange',
		node: '{name}, {sub}. Jump to its next stage.',
		nodeCurrent: '{name}, {sub}, current stage. Jump to its next stage.',
		hintStacked: 'Select a station to jump to its stage.',
		hint: 'Drag a station to move it and the board to pan. On a focused station, arrow keys move it and Enter jumps to its stage; + and − zoom, 0 fits.',
		play: 'Play',
		pause: 'Pause',
		replay: 'Replay',
		back: 'Back',
		step: 'Step',
		reset: 'Reset',
		speed: 'Speed',
		speedValue: '{speed}×',
		speedText: { one: '{speed} time', other: '{speed} times' },
		now: 'Stage {n} of {total}: {title}. {desc}',
		stages: 'Stages',
	},
} as const;

const es = {
	nodes: {
		browser: { name: 'Navegador', sub: 'esta página' },
		worker: { name: 'Service worker', sub: 'sw.js, aquí' },
		express: { name: 'Express', sub: 'tabla de rutas' },
		handler: { name: 'Handler', sub: 'core.ts' },
		dns: { name: 'DNS', sub: 'Cloudflare DoH' },
		store: { name: 'MongoDB', sub: 'aquí, IndexedDB' },
		proxy: { name: 'Proxy', sub: 'freeCodeCamp' },
		file: { name: 'Lector de archivos', sub: 'File API' },
	},
	stage: {
		browserSends: 'El navegador envía {line}',
		browserSendsDesc: 'Esta página llama a fetch() con la dirección de la API del proyecto.',
		workerCatches: 'El service worker la atrapa',
		workerCatchesDesc:
			'El service worker del sitio responde las peticiones a la API dentro de este navegador, así que nada va a un servidor. (Antes de que tome el control de una página recién cargada, la propia página responde de la misma forma.)',
		noRoute: 'Express no encuentra ninguna ruta: 404',
		noRouteDesc: 'Ninguna ruta de este proyecto coincide con {line}, así que el router responde 404 sin llamar a ningún handler.',
		routes: 'Express enruta {method} {pattern}',
		routesDesc: 'La tabla de rutas del proyecto, la misma que Express monta en Node, elige el handler para este método y esta ruta.',
		handlerRuns: 'El handler se ejecuta',
		storeNote: 'El modelo al estilo de Mongoose escribe en IndexedDB, en este navegador, en lugar de en un servidor de MongoDB.',
		storeBack: 'El handler recibe los documentos.',
		sends: 'Express envía la respuesta',
		sendsDesc: 'El resultado del handler se convierte en {answer}.',
		answerJson: 'la respuesta en JSON (o en texto plano)',
		workerReturns: 'El service worker la devuelve',
		workerReturnsDesc: 'El worker le entrega la respuesta a la página como si hubiera llegado por la red.',
		receives: 'El navegador recibe la respuesta',
		receivesStatus: 'El navegador recibe un {status}',
		exampleDesc: 'Esta es la petición de ejemplo. Envía la tuya con el formulario de arriba y aparecerá aquí.',
		ownDesc: 'La página muestra la respuesta en el boleto de arriba.',
	},
	services: {
		'timestamp-microservice': {
			name: 'Marca de tiempo',
			routes: {
				get: {
					handler:
						'Interpreta la fecha (un número cuenta como segundos Unix; nada significa ahora) y arma unix y utc. No hace falta ningún otro servicio.',
				},
			},
		},
		'request-header-parser-microservice': {
			name: 'Analizador de cabeceras',
			routes: {
				whoami: {
					handler:
						'Lee Accept-Language y User-Agent de las cabeceras de la petición. Un navegador no puede ver su propia IP pública, así que ipaddress lo dice.',
				},
			},
		},
		'url-shortener-microservice': {
			name: 'Acortador de URL',
			routes: {
				new: {
					handler: 'Saca el nombre del host de la URL enviada.',
					dns: {
						out: 'El handler le pregunta al DNS por el host',
						outDesc: 'Un navegador no puede llamar a node:dns, así que la búsqueda es una consulta DNS sobre HTTPS a cloudflare-dns.com.',
						back: 'El DNS responde: existe o no',
						backDesc: 'Si el host no resuelve, el handler responde {"error":"invalid URL"} y se detiene aquí.',
					},
					store: {
						out: 'MongoDB guarda el nuevo enlace',
						back: 'MongoDB devuelve el enlace guardado',
						outDesc: 'El handler cuenta los enlaces guardados y guarda este con el número siguiente.',
					},
				},
				visit: {
					handler: 'Lee el número corto de la ruta.',
					store: {
						out: 'MongoDB busca la URL corta',
						back: 'MongoDB devuelve la URL original',
						outDesc: 'El handler busca el enlace con este número.',
					},
					answer: 'una redirección 302 a la URL original',
				},
			},
		},
		'exercise-tracker': {
			name: 'Registro de ejercicios',
			routes: {
				newUser: {
					handler: 'Lee el nombre de usuario del formulario.',
					store: { out: 'MongoDB crea el usuario', back: 'MongoDB devuelve el nuevo _id', outDesc: 'El handler crea un documento de usuario.' },
				},
				add: {
					handler: 'Comprueba que userId, description y duration estén llenos y que la fecha sea válida.',
					store: {
						out: 'MongoDB agrega el ejercicio',
						back: 'MongoDB devuelve el usuario',
						outDesc: 'El handler busca al usuario y pone el ejercicio de primero en el registro.',
					},
				},
				users: {
					handler: 'Pide todos los usuarios, sin sus registros.',
					store: { out: 'MongoDB lista los usuarios', back: 'MongoDB devuelve los usuarios', outDesc: 'El handler lee todos los documentos de usuario.' },
				},
				log: {
					handler: 'Lee userId, from, to y limit de la consulta.',
					store: {
						out: 'MongoDB busca el registro',
						back: 'MongoDB devuelve el registro',
						outDesc: 'El handler busca al usuario; from y to filtran el registro, limit lo recorta.',
					},
				},
			},
		},
		'file-metadata-microservice': {
			name: 'Metadatos de archivos',
			routes: {
				analyse: {
					handler: 'Toma el campo upfile del formulario multipart.',
					file: {
						out: 'El handler lee el archivo',
						outDesc: 'En lugar de multer, el propio objeto File del navegador da el nombre, el tipo y el tamaño. El archivo nunca sale de este navegador.',
						back: 'El lector devuelve nombre, tipo y tamaño',
						backDesc: 'El handler pone los tres valores en la respuesta JSON.',
					},
				},
			},
		},
		'metric-imperial-converter': {
			name: 'Conversor métrico-imperial',
			routes: {
				convert: {
					handler:
						'Separa la entrada en número y unidad, la convierte y redondea a 5 decimales. Un número o una unidad no válidos se responden en texto plano.',
				},
			},
		},
		'issue-tracker': {
			name: 'Gestor de incidencias',
			routes: {
				list: {
					handler: 'Lee el proyecto de la ruta y los filtros de la consulta.',
					store: {
						out: 'MongoDB busca el proyecto',
						back: 'MongoDB devuelve sus incidencias',
						outDesc: 'El handler busca el proyecto; cada campo de la consulta tiene que coincidir.',
					},
				},
				create: {
					handler: 'Lee issue_title, issue_text, created_by y los campos opcionales.',
					store: {
						out: 'MongoDB guarda la incidencia',
						back: 'MongoDB devuelve la nueva incidencia',
						outDesc: 'El handler agrega la incidencia al proyecto y crea el proyecto si es nuevo.',
					},
				},
				update: {
					handler: 'Se queda con los campos que se llenaron; si no hay ninguno responde “no updated field sent”.',
					store: {
						out: 'MongoDB actualiza la incidencia',
						back: 'MongoDB confirma la actualización',
						outDesc: 'El handler pone los campos y updated_on en la incidencia con este _id.',
					},
				},
				remove: {
					handler: 'Lee el _id; sin él responde “_id error”.',
					store: { out: 'MongoDB borra la incidencia', back: 'MongoDB confirma el borrado', outDesc: 'El handler quita la incidencia de su proyecto.' },
				},
			},
		},
		'personal-library': {
			name: 'Biblioteca personal',
			routes: {
				list: {
					handler: 'Pide todos los libros.',
					store: { out: 'MongoDB lista los libros', back: 'MongoDB devuelve los libros', outDesc: 'El handler lee todos los libros con su número de comentarios.' },
				},
				create: {
					handler: 'Lee el título; sin él responde “No title send”.',
					store: { out: 'MongoDB guarda el libro', back: 'MongoDB devuelve el libro', outDesc: 'El handler guarda un libro nuevo.' },
				},
				clear: {
					handler: 'Vacía el estante.',
					store: { out: 'MongoDB borra todos los libros', back: 'MongoDB confirma', outDesc: 'El handler borra todos los libros.' },
				},
				get: {
					handler: 'Lee el id del libro de la ruta.',
					store: { out: 'MongoDB busca el libro', back: 'MongoDB devuelve el libro', outDesc: 'El handler busca un libro con sus comentarios.' },
				},
				comment: {
					handler: 'Lee el comentario.',
					store: { out: 'MongoDB agrega el comentario', back: 'MongoDB devuelve el libro', outDesc: 'El handler pone el comentario de primero y lo cuenta.' },
				},
				remove: {
					handler: 'Lee el id del libro de la ruta.',
					store: { out: 'MongoDB borra el libro', back: 'MongoDB confirma', outDesc: 'El handler borra solo este libro.' },
				},
			},
		},
		'stock-price-checker': {
			name: 'Consulta de acciones',
			routes: {
				prices: {
					handler:
						'Lee uno o dos símbolos de acciones y la marca de like. Los likes cuentan una vez por navegador, porque el navegador no puede ver una dirección IP.',
					store: {
						out: 'MongoDB busca la acción y guarda el like',
						back: 'MongoDB devuelve el número de likes',
						outDesc: 'El handler busca la acción (o la crea) y suma el like de este navegador cuando se pide.',
					},
					proxy: {
						out: 'El handler le pide el precio al proxy',
						outDesc: 'El navegador llama directamente al proxy de cotizaciones de freeCodeCamp (stock-price-checker-proxy.freecodecamp.rocks).',
						back: 'El proxy responde',
						backDesc:
							'Con un precio, el handler responde la acción, el precio y los likes. Cuando el proxy no tiene cotización (responde “Unknown symbol”), el handler responde un error.',
					},
				},
			},
		},
		'anonymous-message-board': {
			name: 'Tablón de mensajes anónimo',
			routes: {
				threads: {
					handler: 'Pide los 10 hilos más recientes del tablón.',
					store: {
						out: 'MongoDB busca los hilos',
						back: 'MongoDB devuelve los hilos',
						outDesc: 'El handler oculta las contraseñas y las marcas de reporte y deja 3 respuestas por hilo.',
					},
				},
				newThread: {
					handler: 'Lee el texto y la contraseña para borrar.',
					store: { out: 'MongoDB guarda el hilo', back: 'MongoDB devuelve el hilo', outDesc: 'El handler guarda el hilo en este tablón.' },
				},
				reportThread: {
					handler: 'Lee el hilo que se va a reportar.',
					store: { out: 'MongoDB lo marca como reportado', back: 'MongoDB confirma', outDesc: 'El handler pone reported en el hilo.' },
				},
				deleteThread: {
					handler: 'Lee el id del hilo y la contraseña.',
					store: { out: 'MongoDB revisa la contraseña', back: 'MongoDB confirma', outDesc: 'Con la contraseña correcta, el texto del hilo pasa a ser [deleted].' },
				},
				replies: {
					handler: 'Lee thread_id de la consulta.',
					store: { out: 'MongoDB busca el hilo', back: 'MongoDB devuelve el hilo', outDesc: 'El handler devuelve el hilo completo con todas sus respuestas.' },
				},
				newReply: {
					handler: 'Lee el texto de la respuesta, la contraseña y thread_id.',
					store: { out: 'MongoDB guarda la respuesta', back: 'MongoDB devuelve el hilo', outDesc: 'El handler pone la respuesta de primera y sube el hilo.' },
				},
				reportReply: {
					handler: 'Lee el hilo y la respuesta que se van a reportar.',
					store: { out: 'MongoDB la marca como reportada', back: 'MongoDB devuelve el hilo', outDesc: 'El handler pone reported en la respuesta.' },
				},
				deleteReply: {
					handler: 'Lee el hilo, la respuesta y la contraseña.',
					store: {
						out: 'MongoDB revisa la contraseña',
						back: 'MongoDB devuelve el hilo',
						outDesc: 'Con la contraseña correcta, el texto de la respuesta pasa a ser [deleted].',
					},
				},
			},
		},
	},
	ui: {
		label: 'Flujo de la petición',
		yourLast: 'Tu última petición',
		service: 'Servicio',
		diagram: 'Diagrama de la petición',
		zoomOut: 'Alejar',
		zoomIn: 'Acercar',
		fit: 'Ajustar',
		arrange: 'Ordenar',
		node: '{name}, {sub}. Salta a su siguiente etapa.',
		nodeCurrent: '{name}, {sub}, etapa actual. Salta a su siguiente etapa.',
		hintStacked: 'Elige una estación para saltar a su etapa.',
		hint: 'Arrastra una estación para moverla y el tablero para desplazarlo. Con una estación enfocada, las flechas la mueven y Enter salta a su etapa; + y − hacen zoom, 0 lo ajusta.',
		play: 'Reproducir',
		pause: 'Pausa',
		replay: 'Repetir',
		back: 'Atrás',
		step: 'Paso',
		reset: 'Reiniciar',
		speed: 'Velocidad',
		speedValue: '{speed}×',
		speedText: { one: '{speed} vez', other: '{speed} veces' },
		now: 'Etapa {n} de {total}: {title}. {desc}',
		stages: 'Etapas',
	},
} as const;

const de = {
	nodes: {
		browser: { name: 'Browser', sub: 'diese Seite' },
		worker: { name: 'Service Worker', sub: 'sw.js, hier' },
		express: { name: 'Express', sub: 'Routentabelle' },
		handler: { name: 'Handler', sub: 'core.ts' },
		dns: { name: 'DNS', sub: 'Cloudflare DoH' },
		store: { name: 'MongoDB', sub: 'hier IndexedDB' },
		proxy: { name: 'Proxy', sub: 'freeCodeCamp' },
		file: { name: 'Dateileser', sub: 'File API' },
	},
	stage: {
		browserSends: 'Browser sendet {line}',
		browserSendsDesc: 'Diese Seite ruft fetch() mit der API-Adresse des Projekts auf.',
		workerCatches: 'Service Worker fängt sie ab',
		workerCatchesDesc:
			'Der Service Worker der Website beantwortet API-Anfragen in diesem Browser, nichts geht an einen Server. (Bevor er eine frisch geladene Seite übernimmt, antwortet die Seite selbst auf dieselbe Weise.)',
		noRoute: 'Express findet keine Route: 404',
		noRouteDesc: 'Keine Route dieses Projekts passt zu {line}, also antwortet der Router mit 404, ohne einen Handler aufzurufen.',
		routes: 'Express leitet {method} {pattern} weiter',
		routesDesc: 'Die Routentabelle des Projekts, dieselbe, die Express in Node einbindet, wählt den Handler für diese Methode und diesen Pfad.',
		handlerRuns: 'Handler läuft',
		storeNote: 'Das Mongoose-artige Modell schreibt in diesem Browser in IndexedDB statt auf einen MongoDB-Server.',
		storeBack: 'Der Handler bekommt die Dokumente zurück.',
		sends: 'Express sendet die Antwort',
		sendsDesc: 'Aus dem Ergebnis des Handlers wird {answer}.',
		answerJson: 'die Antwort als JSON (oder als reiner Text)',
		workerReturns: 'Service Worker gibt sie zurück',
		workerReturnsDesc: 'Der Worker übergibt die Antwort der Seite, als käme sie über das Netz.',
		receives: 'Browser erhält die Antwort',
		receivesStatus: 'Browser erhält {status}',
		exampleDesc: 'Das ist die Beispielanfrage. Schick oben mit dem Formular deine eigene, dann erscheint sie hier.',
		ownDesc: 'Die Seite zeigt die Antwort oben im Ticket.',
	},
	services: {
		'timestamp-microservice': {
			name: 'Zeitstempel',
			routes: {
				get: {
					handler:
						'Liest das Datum (eine Zahl gilt als Unix-Sekunden, nichts bedeutet jetzt) und bildet unix und utc. Kein anderer Dienst wird gebraucht.',
				},
			},
		},
		'request-header-parser-microservice': {
			name: 'Request-Header-Parser',
			routes: {
				whoami: {
					handler:
						'Liest Accept-Language und User-Agent aus den Headern der Anfrage. Ein Browser kann seine eigene öffentliche IP-Adresse nicht sehen, und ipaddress sagt das auch.',
				},
			},
		},
		'url-shortener-microservice': {
			name: 'URL-Kürzer',
			routes: {
				new: {
					handler: 'Nimmt den Hostnamen aus der übermittelten URL.',
					dns: {
						out: 'Handler fragt DNS nach dem Host',
						outDesc: 'Ein Browser kann node:dns nicht aufrufen, also ist die Abfrage eine DNS-over-HTTPS-Anfrage an cloudflare-dns.com.',
						back: 'DNS antwortet: gefunden oder nicht',
						backDesc: 'Wenn sich der Host nicht auflösen lässt, antwortet der Handler {"error":"invalid URL"} und hört hier auf.',
					},
					store: {
						out: 'MongoDB speichert den neuen Link',
						back: 'MongoDB gibt den gespeicherten Link zurück',
						outDesc: 'Der Handler zählt die gespeicherten Links und speichert diesen mit der nächsten Nummer.',
					},
				},
				visit: {
					handler: 'Liest die Kurznummer aus dem Pfad.',
					store: {
						out: 'MongoDB sucht die Kurz-URL',
						back: 'MongoDB gibt die ursprüngliche URL zurück',
						outDesc: 'Der Handler sucht den Link mit dieser Nummer.',
					},
					answer: 'eine 302-Weiterleitung zur ursprünglichen URL',
				},
			},
		},
		'exercise-tracker': {
			name: 'Trainingstagebuch',
			routes: {
				newUser: {
					handler: 'Liest den Benutzernamen aus dem Formular.',
					store: { out: 'MongoDB legt den Benutzer an', back: 'MongoDB gibt die neue _id zurück', outDesc: 'Der Handler legt ein Benutzerdokument an.' },
				},
				add: {
					handler: 'Prüft, ob userId, description und duration ausgefüllt sind und das Datum gültig ist.',
					store: {
						out: 'MongoDB fügt die Übung hinzu',
						back: 'MongoDB gibt den Benutzer zurück',
						outDesc: 'Der Handler sucht den Benutzer und setzt die Übung an den Anfang des Protokolls.',
					},
				},
				users: {
					handler: 'Fragt nach allen Benutzern, ohne ihre Protokolle.',
					store: { out: 'MongoDB listet die Benutzer', back: 'MongoDB gibt die Benutzer zurück', outDesc: 'Der Handler liest alle Benutzerdokumente.' },
				},
				log: {
					handler: 'Liest userId, from, to und limit aus der Query.',
					store: {
						out: 'MongoDB sucht das Protokoll',
						back: 'MongoDB gibt das Protokoll zurück',
						outDesc: 'Der Handler sucht den Benutzer; from und to filtern das Protokoll, limit kürzt es.',
					},
				},
			},
		},
		'file-metadata-microservice': {
			name: 'Dateimetadaten',
			routes: {
				analyse: {
					handler: 'Nimmt das Feld upfile aus dem Multipart-Formular.',
					file: {
						out: 'Handler liest die Datei',
						outDesc: 'Statt multer liefert das File-Objekt des Browsers Name, Typ und Größe. Die Datei verlässt diesen Browser nie.',
						back: 'Dateileser gibt Name, Typ, Größe zurück',
						backDesc: 'Der Handler schreibt die drei Werte in die JSON-Antwort.',
					},
				},
			},
		},
		'metric-imperial-converter': {
			name: 'Metrisch-imperialer Umrechner',
			routes: {
				convert: {
					handler:
						'Teilt die Eingabe in Zahl und Einheit, rechnet um und rundet auf 5 Nachkommastellen. Eine ungültige Zahl oder Einheit wird als reiner Text beantwortet.',
				},
			},
		},
		'issue-tracker': {
			name: 'Issue-Tracker',
			routes: {
				list: {
					handler: 'Liest das Projekt aus dem Pfad und die Filter aus der Query.',
					store: {
						out: 'MongoDB sucht das Projekt',
						back: 'MongoDB gibt seine Issues zurück',
						outDesc: 'Der Handler sucht das Projekt; jedes Feld der Query muss passen.',
					},
				},
				create: {
					handler: 'Liest issue_title, issue_text, created_by und die optionalen Felder.',
					store: {
						out: 'MongoDB speichert das Issue',
						back: 'MongoDB gibt das neue Issue zurück',
						outDesc: 'Der Handler fügt das Issue dem Projekt hinzu und legt das Projekt an, wenn es neu ist.',
					},
				},
				update: {
					handler: 'Behält die ausgefüllten Felder; ohne eines antwortet er „no updated field sent“.',
					store: {
						out: 'MongoDB aktualisiert das Issue',
						back: 'MongoDB bestätigt die Änderung',
						outDesc: 'Der Handler setzt die Felder und updated_on beim Issue mit dieser _id.',
					},
				},
				remove: {
					handler: 'Liest die _id; ohne sie antwortet er „_id error“.',
					store: { out: 'MongoDB löscht das Issue', back: 'MongoDB bestätigt das Löschen', outDesc: 'Der Handler entfernt das Issue aus seinem Projekt.' },
				},
			},
		},
		'personal-library': {
			name: 'Persönliche Bibliothek',
			routes: {
				list: {
					handler: 'Fragt nach allen Büchern.',
					store: { out: 'MongoDB listet die Bücher', back: 'MongoDB gibt die Bücher zurück', outDesc: 'Der Handler liest alle Bücher mit der Zahl ihrer Kommentare.' },
				},
				create: {
					handler: 'Liest den Titel; ohne ihn antwortet er „No title send“.',
					store: { out: 'MongoDB speichert das Buch', back: 'MongoDB gibt das Buch zurück', outDesc: 'Der Handler speichert ein neues Buch.' },
				},
				clear: {
					handler: 'Räumt das Regal leer.',
					store: { out: 'MongoDB löscht alle Bücher', back: 'MongoDB bestätigt', outDesc: 'Der Handler löscht alle Bücher.' },
				},
				get: {
					handler: 'Liest die Buch-ID aus dem Pfad.',
					store: { out: 'MongoDB sucht das Buch', back: 'MongoDB gibt das Buch zurück', outDesc: 'Der Handler sucht ein Buch mit seinen Kommentaren.' },
				},
				comment: {
					handler: 'Liest den Kommentar.',
					store: { out: 'MongoDB fügt den Kommentar hinzu', back: 'MongoDB gibt das Buch zurück', outDesc: 'Der Handler setzt den Kommentar an den Anfang und zählt ihn mit.' },
				},
				remove: {
					handler: 'Liest die Buch-ID aus dem Pfad.',
					store: { out: 'MongoDB löscht das Buch', back: 'MongoDB bestätigt', outDesc: 'Der Handler löscht nur dieses eine Buch.' },
				},
			},
		},
		'stock-price-checker': {
			name: 'Aktienkurs-Abfrage',
			routes: {
				prices: {
					handler:
						'Liest ein oder zwei Aktiensymbole und das Like-Flag. Likes zählen einmal pro Browser, weil der Browser keine IP-Adresse sehen kann.',
					store: {
						out: 'MongoDB sucht die Aktie und speichert das Like',
						back: 'MongoDB gibt die Zahl der Likes zurück',
						outDesc: 'Der Handler sucht die Aktie (oder legt sie an) und zählt auf Wunsch das Like dieses Browsers dazu.',
					},
					proxy: {
						out: 'Handler fragt den Proxy nach dem Kurs',
						outDesc: 'Der Browser ruft den Kurs-Proxy von freeCodeCamp (stock-price-checker-proxy.freecodecamp.rocks) direkt auf.',
						back: 'Der Proxy antwortet',
						backDesc:
							'Mit einem Kurs antwortet der Handler mit Aktie, Kurs und Likes. Hat der Proxy keinen Kurs (er antwortet „Unknown symbol“), antwortet der Handler stattdessen mit einem Fehler.',
					},
				},
			},
		},
		'anonymous-message-board': {
			name: 'Anonyme Pinnwand',
			routes: {
				threads: {
					handler: 'Fragt nach den 10 neuesten Threads der Pinnwand.',
					store: {
						out: 'MongoDB sucht die Threads',
						back: 'MongoDB gibt die Threads zurück',
						outDesc: 'Der Handler versteckt Passwörter und Meldungen und behält 3 Antworten pro Thread.',
					},
				},
				newThread: {
					handler: 'Liest den Text und das Löschpasswort.',
					store: { out: 'MongoDB speichert den Thread', back: 'MongoDB gibt den Thread zurück', outDesc: 'Der Handler speichert den Thread auf dieser Pinnwand.' },
				},
				reportThread: {
					handler: 'Liest den Thread, der gemeldet werden soll.',
					store: { out: 'MongoDB markiert ihn als gemeldet', back: 'MongoDB bestätigt', outDesc: 'Der Handler setzt reported beim Thread.' },
				},
				deleteThread: {
					handler: 'Liest die Thread-ID und das Passwort.',
					store: { out: 'MongoDB prüft das Passwort', back: 'MongoDB bestätigt', outDesc: 'Mit dem richtigen Passwort wird der Text des Threads zu [deleted].' },
				},
				replies: {
					handler: 'Liest thread_id aus der Query.',
					store: { out: 'MongoDB sucht den Thread', back: 'MongoDB gibt den Thread zurück', outDesc: 'Der Handler gibt den ganzen Thread mit allen Antworten zurück.' },
				},
				newReply: {
					handler: 'Liest Antworttext, Passwort und thread_id.',
					store: {
						out: 'MongoDB speichert die Antwort',
						back: 'MongoDB gibt den Thread zurück',
						outDesc: 'Der Handler setzt die Antwort an den Anfang und schiebt den Thread nach oben.',
					},
				},
				reportReply: {
					handler: 'Liest Thread und Antwort, die gemeldet werden sollen.',
					store: { out: 'MongoDB markiert sie als gemeldet', back: 'MongoDB gibt den Thread zurück', outDesc: 'Der Handler setzt reported bei der Antwort.' },
				},
				deleteReply: {
					handler: 'Liest Thread, Antwort und Passwort.',
					store: {
						out: 'MongoDB prüft das Passwort',
						back: 'MongoDB gibt den Thread zurück',
						outDesc: 'Mit dem richtigen Passwort wird der Text der Antwort zu [deleted].',
					},
				},
			},
		},
	},
	ui: {
		label: 'Weg der Anfrage',
		yourLast: 'Deine letzte Anfrage',
		service: 'Dienst',
		diagram: 'Diagramm der Anfrage',
		zoomOut: 'Verkleinern',
		zoomIn: 'Vergrößern',
		fit: 'Einpassen',
		arrange: 'Anordnen',
		node: '{name}, {sub}. Springt zu ihrer nächsten Etappe.',
		nodeCurrent: '{name}, {sub}, aktuelle Etappe. Springt zu ihrer nächsten Etappe.',
		hintStacked: 'Wähle eine Station, um zu ihrer Etappe zu springen.',
		hint: 'Zieh eine Station, um sie zu verschieben, und die Fläche, um sie zu bewegen. Auf einer fokussierten Station verschieben die Pfeiltasten sie, Enter springt zu ihrer Etappe; + und − zoomen, 0 passt ein.',
		play: 'Abspielen',
		pause: 'Pause',
		replay: 'Nochmal',
		back: 'Zurück',
		step: 'Weiter',
		reset: 'Neustart',
		speed: 'Tempo',
		speedValue: '{speed}×',
		speedText: { one: '{speed}-fach', other: '{speed}-fach' },
		now: 'Etappe {n} von {total}: {title}. {desc}',
		stages: 'Etappen',
	},
} as const;

export const flowMessages = {
	en,
	es,
	de,
	same: [
		'nodes.express.name',
		'nodes.express.sub',
		'nodes.handler.name',
		'nodes.handler.sub',
		'nodes.dns.name',
		'nodes.dns.sub',
		'nodes.store.name',
		'nodes.proxy.name',
		'nodes.proxy.sub',
		'nodes.file.sub',
		'nodes.browser.name',
		'nodes.worker.name',
		'ui.speedValue',
		'ui.pause',
	],
} satisfies Catalog<typeof en>;

export type FlowMessages = typeof en;
