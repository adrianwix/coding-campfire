import type { PixelArt } from '../art/palette';
import { palette } from '../art/palette';
import { browserArt, dnsArt, expressArt, fileArt, handlerArt, proxyArt, storeArt, workerArt } from './art';
import type { FlowRequest } from './types';

/**
 * What each in-browser backend does with a request, stage by stage. The stages follow the code that
 * actually runs (src/backend/sw.ts and router.ts, then each project's src/core.ts with the dependencies
 * its src/browser.ts plugs in), so the diagram explains the real route rather than a made-up one.
 */

export type NodeId = 'browser' | 'worker' | 'express' | 'handler' | 'dns' | 'store' | 'proxy' | 'file';
export type DepId = Extract<NodeId, 'dns' | 'store' | 'proxy' | 'file'>;

export interface FlowNode {
	id: NodeId;
	name: string;
	/** Second line on the card. */
	sub: string;
	art: PixelArt;
	/** Band colour behind the sprite (a palette value). */
	band: string;
}

export const nodes: Record<NodeId, FlowNode> = {
	browser: { id: 'browser', name: 'Browser', sub: 'this page', art: browserArt, band: palette.y },
	worker: { id: 'worker', name: 'Service worker', sub: 'sw.js, here', art: workerArt, band: palette.P },
	express: { id: 'express', name: 'Express', sub: 'route table', art: expressArt, band: palette.m },
	handler: { id: 'handler', name: 'Handler', sub: 'core.ts', art: handlerArt, band: palette.e },
	dns: { id: 'dns', name: 'DNS', sub: 'Cloudflare DoH', art: dnsArt, band: palette.b },
	store: { id: 'store', name: 'MongoDB', sub: 'IndexedDB here', art: storeArt, band: palette.G },
	proxy: { id: 'proxy', name: 'Proxy', sub: 'freeCodeCamp', art: proxyArt, band: palette.v },
	file: { id: 'file', name: 'File reader', sub: 'File API', art: fileArt, band: palette.w },
};

/** Outbound stages are drawn orange, returning ones mint. */
export type Phase = 'request' | 'lookup' | 'result' | 'response';

export interface Stop {
	node: NodeId;
	phase: Phase;
	/** Short stage label, e.g. "Handler asks the proxy". */
	title: string;
	/** One or two plain sentences. */
	desc: string;
}

interface DepStep {
	dep: DepId;
	out: string;
	outDesc: string;
	back: string;
	backDesc: string;
}

interface RouteDef {
	method: FlowRequest['method'];
	/** Express-style pattern, shown in the Express stage. */
	pattern: string;
	handler: string;
	deps: DepStep[];
	/** What the response is, when it isn't plain JSON. */
	answer?: string;
}

export interface ServiceDef {
	slug: string;
	name: string;
	example: FlowRequest;
	routes: RouteDef[];
}

const store = (out: string, back: string, outDesc: string, backDesc = 'The handler gets the documents back.'): DepStep => ({
	dep: 'store',
	out,
	back,
	outDesc: `${outDesc} The Mongoose-style model writes to IndexedDB in this browser instead of a MongoDB server.`,
	backDesc,
});

export const services: ServiceDef[] = [
	{
		slug: 'timestamp-microservice',
		name: 'Timestamp',
		example: { method: 'GET', path: '/api/timestamp/2015-12-25', status: 200, example: true },
		routes: [
			{
				method: 'GET',
				pattern: '/api/timestamp/:timestamp?',
				handler: 'Parses the date (a number counts as Unix seconds; nothing means now) and builds unix and utc. No other service is needed.',
				deps: [],
			},
		],
	},
	{
		slug: 'request-header-parser-microservice',
		name: 'Request Header Parser',
		example: { method: 'GET', path: '/api/whoami', status: 200, example: true },
		routes: [
			{
				method: 'GET',
				pattern: '/api/whoami',
				handler:
					'Reads Accept-Language and User-Agent from the request headers. A browser cannot see its own public IP address, so ipaddress says so.',
				deps: [],
			},
		],
	},
	{
		slug: 'url-shortener-microservice',
		name: 'URL Shortener',
		example: { method: 'POST', path: '/api/shorturl/new', body: { url: 'https://www.freecodecamp.org' }, status: 200, example: true },
		routes: [
			{
				method: 'POST',
				pattern: '/api/shorturl/new',
				handler: 'Takes the host name out of the submitted URL.',
				deps: [
					{
						dep: 'dns',
						out: 'Handler asks DNS about the host',
						outDesc: 'A browser cannot call node:dns, so the lookup is a DNS-over-HTTPS query to cloudflare-dns.com.',
						back: 'DNS answers: found or not',
						backDesc: 'If the host does not resolve, the handler answers {"error":"invalid URL"} and stops here.',
					},
					store('MongoDB saves the new link', 'MongoDB returns the saved link', 'The handler counts the saved links and stores this one with the next number.'),
				],
			},
			{
				method: 'GET',
				pattern: '/api/shorturl/:shorturl',
				handler: 'Reads the short number from the path.',
				deps: [store('MongoDB looks up the short URL', 'MongoDB returns the original URL', 'The handler finds the link with this number.')],
				answer: 'a 302 redirect to the original URL',
			},
		],
	},
	{
		slug: 'exercise-tracker',
		name: 'Exercise Tracker',
		example: { method: 'POST', path: '/api/exercise/new-user', body: { username: 'alice' }, status: 200, example: true },
		routes: [
			{
				method: 'POST',
				pattern: '/api/exercise/new-user',
				handler: 'Reads the username from the form.',
				deps: [store('MongoDB creates the user', 'MongoDB returns the new _id', 'The handler creates a user document.')],
			},
			{
				method: 'POST',
				pattern: '/api/exercise/add',
				handler: 'Checks that userId, description and duration are filled and the date is valid.',
				deps: [store('MongoDB adds the exercise', 'MongoDB returns the user', 'The handler finds the user and puts the exercise first in the log.')],
			},
			{
				method: 'GET',
				pattern: '/api/exercise/users',
				handler: 'Asks for every user, without their logs.',
				deps: [store('MongoDB lists the users', 'MongoDB returns the users', 'The handler reads all user documents.')],
			},
			{
				method: 'GET',
				pattern: '/api/exercise/log',
				handler: 'Reads userId, from, to and limit from the query.',
				deps: [store('MongoDB finds the log', 'MongoDB returns the log', 'The handler finds the user; from and to filter the log, limit cuts it.')],
			},
		],
	},
	{
		slug: 'file-metadata-microservice',
		name: 'File Metadata',
		example: { method: 'POST', path: '/api/fileanalyse', body: { upfile: 'hello.txt' }, status: 200, example: true },
		routes: [
			{
				method: 'POST',
				pattern: '/api/fileanalyse',
				handler: 'Takes the upfile field from the multipart form.',
				deps: [
					{
						dep: 'file',
						out: 'Handler reads the file',
						outDesc: 'Instead of multer, the browser’s own File object gives the name, type and size. The file never leaves this browser.',
						back: 'File reader returns name, type, size',
						backDesc: 'The handler puts the three values into the JSON answer.',
					},
				],
			},
		],
	},
	{
		slug: 'metric-imperial-converter',
		name: 'Metric-Imperial Converter',
		example: { method: 'GET', path: '/api/convert?input=4gal', status: 200, example: true },
		routes: [
			{
				method: 'GET',
				pattern: '/api/convert',
				handler: 'Splits the input into number and unit, converts it and rounds to 5 decimals. An invalid number or unit is answered as plain text.',
				deps: [],
			},
		],
	},
	{
		slug: 'issue-tracker',
		name: 'Issue Tracker',
		example: { method: 'GET', path: '/api/issues/apitest?open=true', status: 200, example: true },
		routes: [
			{
				method: 'GET',
				pattern: '/api/issues/:project',
				handler: 'Reads the project from the path and the filters from the query.',
				deps: [store('MongoDB finds the project', 'MongoDB returns its issues', 'The handler finds the project; every query field must match.')],
			},
			{
				method: 'POST',
				pattern: '/api/issues/:project',
				handler: 'Reads issue_title, issue_text, created_by and the optional fields.',
				deps: [store('MongoDB saves the issue', 'MongoDB returns the new issue', 'The handler adds the issue to the project, creating the project if it is new.')],
			},
			{
				method: 'PUT',
				pattern: '/api/issues/:project',
				handler: 'Keeps the fields that were filled in; with none it answers “no updated field sent”.',
				deps: [store('MongoDB updates the issue', 'MongoDB confirms the update', 'The handler sets the fields and updated_on on the issue with this _id.')],
			},
			{
				method: 'DELETE',
				pattern: '/api/issues/:project',
				handler: 'Reads the _id; without one it answers “_id error”.',
				deps: [store('MongoDB deletes the issue', 'MongoDB confirms the delete', 'The handler removes the issue from its project.')],
			},
		],
	},
	{
		slug: 'personal-library',
		name: 'Personal Library',
		example: { method: 'GET', path: '/api/books', status: 200, example: true },
		routes: [
			{ method: 'GET', pattern: '/api/books', handler: 'Asks for every book.', deps: [store('MongoDB lists the books', 'MongoDB returns the books', 'The handler reads all books with their comment counts.')] },
			{ method: 'POST', pattern: '/api/books', handler: 'Reads the title; without one it answers “No title send”.', deps: [store('MongoDB saves the book', 'MongoDB returns the book', 'The handler stores a new book.')] },
			{ method: 'DELETE', pattern: '/api/books', handler: 'Clears the shelf.', deps: [store('MongoDB deletes every book', 'MongoDB confirms', 'The handler deletes all books.')] },
			{ method: 'GET', pattern: '/api/books/:id', handler: 'Reads the book id from the path.', deps: [store('MongoDB finds the book', 'MongoDB returns the book', 'The handler finds one book with its comments.')] },
			{ method: 'POST', pattern: '/api/books/:id', handler: 'Reads the comment.', deps: [store('MongoDB adds the comment', 'MongoDB returns the book', 'The handler puts the comment first and counts it.')] },
			{ method: 'DELETE', pattern: '/api/books/:id', handler: 'Reads the book id from the path.', deps: [store('MongoDB deletes the book', 'MongoDB confirms', 'The handler deletes this one book.')] },
		],
	},
	{
		slug: 'stock-price-checker',
		name: 'Stock Price Checker',
		example: { method: 'GET', path: '/api/stock-prices?stock=GOOG', example: true },
		routes: [
			{
				method: 'GET',
				pattern: '/api/stock-prices',
				handler: 'Reads one or two stock symbols and the like flag. Likes count once per browser, because the browser cannot see an IP address.',
				deps: [
					store('MongoDB finds the stock and stores the like', 'MongoDB returns the like count', 'The handler finds the stock (or creates it) and adds this browser’s like when asked.'),
					{
						dep: 'proxy',
						out: 'Handler asks the proxy for the price',
						outDesc: 'The browser calls freeCodeCamp’s quote proxy (stock-price-checker-proxy.freecodecamp.rocks) directly.',
						back: 'The proxy answers',
						backDesc: 'With a price, the handler answers the stock, price and likes. When the proxy has no quote (it answers “Unknown symbol”), the handler answers an error instead.',
					},
				],
			},
		],
	},
	{
		slug: 'anonymous-message-board',
		name: 'Anonymous Message Board',
		example: { method: 'GET', path: '/api/threads/general', status: 200, example: true },
		routes: [
			{ method: 'GET', pattern: '/api/threads/:board', handler: 'Asks for the board’s 10 newest threads.', deps: [store('MongoDB finds the threads', 'MongoDB returns the threads', 'The handler hides passwords and report flags and keeps 3 replies per thread.')] },
			{ method: 'POST', pattern: '/api/threads/:board', handler: 'Reads the text and delete password.', deps: [store('MongoDB saves the thread', 'MongoDB returns the thread', 'The handler stores the thread on this board.')] },
			{ method: 'PUT', pattern: '/api/threads/:board', handler: 'Reads the thread to report.', deps: [store('MongoDB marks it reported', 'MongoDB confirms', 'The handler sets reported on the thread.')] },
			{ method: 'DELETE', pattern: '/api/threads/:board', handler: 'Reads the thread id and password.', deps: [store('MongoDB checks the password', 'MongoDB confirms', 'With the right password, the thread’s text becomes [deleted].')] },
			{ method: 'GET', pattern: '/api/replies/:board', handler: 'Reads thread_id from the query.', deps: [store('MongoDB finds the thread', 'MongoDB returns the thread', 'The handler returns the whole thread with all its replies.')] },
			{ method: 'POST', pattern: '/api/replies/:board', handler: 'Reads the reply text, password and thread_id.', deps: [store('MongoDB saves the reply', 'MongoDB returns the thread', 'The handler puts the reply first and bumps the thread.')] },
			{ method: 'PUT', pattern: '/api/replies/:board', handler: 'Reads the thread and reply to report.', deps: [store('MongoDB marks it reported', 'MongoDB returns the thread', 'The handler sets reported on the reply.')] },
			{ method: 'DELETE', pattern: '/api/replies/:board', handler: 'Reads the thread, reply and password.', deps: [store('MongoDB checks the password', 'MongoDB returns the thread', 'With the right password, the reply’s text becomes [deleted].')] },
		],
	},
];

export const serviceBySlug = new Map(services.map(s => [s.slug, s]));

/** `/api/issues/:project` -> a regex that matches it like Express (an optional `?` param included). */
export function patternRegex(pattern: string): RegExp {
	const source = pattern
		.split('/')
		.map(seg => {
			if (seg.startsWith(':')) return seg.endsWith('?') ? '(?:/[^/]+)?' : '/[^/]+';
			return seg ? `/${seg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}` : '';
		})
		.join('');
	return new RegExp(`^${source}/?$`, 'i');
}

export function matchServiceRoute(service: ServiceDef, request: FlowRequest): RouteDef | undefined {
	const path = request.path.split(/[?#]/)[0];
	return service.routes.find(r => r.method === request.method && patternRegex(r.pattern).test(path));
}

/** The nodes a service's diagram shows: the chain plus every dependency any of its routes uses. */
export function serviceNodes(service: ServiceDef): NodeId[] {
	const deps: DepId[] = [];
	for (const route of service.routes) for (const step of route.deps) if (!deps.includes(step.dep)) deps.push(step.dep);
	return ['browser', 'worker', 'express', 'handler', ...deps];
}

/** The stops a request makes, out through the handler and its dependencies and back to the browser. */
export function buildStops(service: ServiceDef, request: FlowRequest): Stop[] {
	const route = matchServiceRoute(service, request);
	const line = `${request.method} ${request.path.split('#')[0]}`;
	const stops: Stop[] = [
		{ node: 'browser', phase: 'request', title: `Browser sends ${line}`, desc: 'This page calls fetch() on the project’s API address.' },
		{
			node: 'worker',
			phase: 'request',
			title: 'Service worker catches it',
			desc: 'The site’s service worker answers API requests inside this browser, so nothing goes to a server. (Before it takes control of a fresh page, the page answers the same way itself.)',
		},
	];
	if (!route) {
		stops.push({
			node: 'express',
			phase: 'response',
			title: 'Express finds no route: 404',
			desc: `No route of this project matches ${line}, so the router answers 404 without calling a handler.`,
		});
	} else {
		stops.push(
			{ node: 'express', phase: 'request', title: `Express routes ${request.method} ${route.pattern}`, desc: 'The project’s route table, the same one Express mounts in Node, picks the handler for this method and path.' },
			{ node: 'handler', phase: 'request', title: 'Handler runs', desc: route.handler },
		);
		for (const step of route.deps) {
			stops.push(
				{ node: step.dep, phase: 'lookup', title: step.out, desc: step.outDesc },
				{ node: 'handler', phase: 'result', title: step.back, desc: step.backDesc },
			);
		}
		const answer = route.answer ?? 'the JSON (or plain text) answer';
		stops.push({ node: 'express', phase: 'response', title: 'Express sends the response', desc: `The handler’s result becomes ${answer}.` });
	}
	stops.push({ node: 'worker', phase: 'response', title: 'Service worker returns it', desc: 'The worker hands the response to the page as if it came over the network.' });
	const status = request.status ?? (route ? undefined : 404);
	stops.push({
		node: 'browser',
		phase: 'response',
		title: status === undefined ? 'Browser receives the response' : `Browser receives ${status}`,
		desc: request.example
			? 'This is the example request. Send your own with the form above and it shows here.'
			: 'The page shows the response in the ticket above.',
	});
	return stops;
}

/** Outbound hops are orange, returning hops mint. */
export const isReturn = (phase: Phase) => phase === 'result' || phase === 'response';
