import type { PixelArt } from '../art/palette';
import { palette } from '../art/palette';
import { browserArt, dnsArt, expressArt, fileArt, handlerArt, proxyArt, storeArt, workerArt } from './art';
import type { FlowRequest } from './types';
import { translator, type Translator } from '../i18n';
import { flowMessages, type FlowMessages } from './i18n';

/**
 * What each in-browser backend does with a request, stage by stage. The stages follow the code that
 * actually runs (src/backend/sw.ts and router.ts, then each project's src/core.ts with the dependencies
 * its src/browser.ts plugs in), so the diagram explains the real route rather than a made-up one.
 */

export type NodeId = 'browser' | 'worker' | 'express' | 'handler' | 'dns' | 'store' | 'proxy' | 'file';
export type DepId = Extract<NodeId, 'dns' | 'store' | 'proxy' | 'file'>;

export interface FlowNode {
	id: NodeId;
	/** Name and second line come from flow/i18n.ts (`nodeText`). */
	name: string;
	/** Second line on the card. */
	sub: string;
	art: PixelArt;
	/** Band colour behind the sprite (a palette value). */
	band: string;
}

export const nodes: Record<NodeId, Omit<FlowNode, 'name' | 'sub'>> = {
	browser: { id: 'browser', art: browserArt, band: palette.y },
	worker: { id: 'worker', art: workerArt, band: palette.P },
	express: { id: 'express', art: expressArt, band: palette.m },
	handler: { id: 'handler', art: handlerArt, band: palette.e },
	dns: { id: 'dns', art: dnsArt, band: palette.b },
	store: { id: 'store', art: storeArt, band: palette.G },
	proxy: { id: 'proxy', art: proxyArt, band: palette.v },
	file: { id: 'file', art: fileArt, band: palette.w },
};

/** A station card in a language. */
export function nodeText(id: NodeId, text: FlowText = english): FlowNode {
	return { ...nodes[id], ...text.tree.nodes[id] };
}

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

interface RouteDef {
	/** Its text in flow/i18n.ts: `services.<slug>.routes.<key>` (handler, one entry per dependency, answer). */
	key: string;
	method: FlowRequest['method'];
	/** Express-style pattern, shown in the Express stage. */
	pattern: string;
	/** The services the handler calls, in the order core.ts calls them. */
	deps: DepId[];
}

export interface ServiceDef {
	slug: string;
	example: FlowRequest;
	routes: RouteDef[];
}

/** One dependency's two stages, as written in flow/i18n.ts. */
interface DepText {
	out: string;
	outDesc: string;
	back: string;
	backDesc?: string;
}
interface RouteText {
	handler: string;
	answer?: string;
	dns?: DepText;
	store?: DepText;
	proxy?: DepText;
	file?: DepText;
}

export type FlowText = Translator<FlowMessages>;
const english: FlowText = translator(flowMessages, 'en');

/** A service's name in a language. */
export function serviceName(service: ServiceDef, text: FlowText = english): string {
	return (text.tree.services as Record<string, { name: string }>)[service.slug].name;
}

function routeText(service: ServiceDef, route: RouteDef, text: FlowText): RouteText {
	return (text.tree.services as unknown as Record<string, { routes: Record<string, RouteText> }>)[service.slug].routes[route.key];
}

const route = (key: string, method: FlowRequest['method'], pattern: string, deps: DepId[] = []): RouteDef => ({ key, method, pattern, deps });

export const services: ServiceDef[] = [
	{
		slug: 'timestamp-microservice',
		example: { method: 'GET', path: '/api/timestamp/2015-12-25', status: 200, example: true },
		routes: [route('get', 'GET', '/api/timestamp/:timestamp?')],
	},
	{
		slug: 'request-header-parser-microservice',
		example: { method: 'GET', path: '/api/whoami', status: 200, example: true },
		routes: [route('whoami', 'GET', '/api/whoami')],
	},
	{
		slug: 'url-shortener-microservice',
		example: { method: 'POST', path: '/api/shorturl/new', body: { url: 'https://www.freecodecamp.org' }, status: 200, example: true },
		routes: [route('new', 'POST', '/api/shorturl/new', ['dns', 'store']), route('visit', 'GET', '/api/shorturl/:shorturl', ['store'])],
	},
	{
		slug: 'exercise-tracker',
		example: { method: 'POST', path: '/api/exercise/new-user', body: { username: 'alice' }, status: 200, example: true },
		routes: [
			route('newUser', 'POST', '/api/exercise/new-user', ['store']),
			route('add', 'POST', '/api/exercise/add', ['store']),
			route('users', 'GET', '/api/exercise/users', ['store']),
			route('log', 'GET', '/api/exercise/log', ['store']),
		],
	},
	{
		slug: 'file-metadata-microservice',
		example: { method: 'POST', path: '/api/fileanalyse', body: { upfile: 'hello.txt' }, status: 200, example: true },
		routes: [route('analyse', 'POST', '/api/fileanalyse', ['file'])],
	},
	{
		slug: 'metric-imperial-converter',
		example: { method: 'GET', path: '/api/convert?input=4gal', status: 200, example: true },
		routes: [route('convert', 'GET', '/api/convert')],
	},
	{
		slug: 'issue-tracker',
		example: { method: 'GET', path: '/api/issues/apitest?open=true', status: 200, example: true },
		routes: [
			route('list', 'GET', '/api/issues/:project', ['store']),
			route('create', 'POST', '/api/issues/:project', ['store']),
			route('update', 'PUT', '/api/issues/:project', ['store']),
			route('remove', 'DELETE', '/api/issues/:project', ['store']),
		],
	},
	{
		slug: 'personal-library',
		example: { method: 'GET', path: '/api/books', status: 200, example: true },
		routes: [
			route('list', 'GET', '/api/books', ['store']),
			route('create', 'POST', '/api/books', ['store']),
			route('clear', 'DELETE', '/api/books', ['store']),
			route('get', 'GET', '/api/books/:id', ['store']),
			route('comment', 'POST', '/api/books/:id', ['store']),
			route('remove', 'DELETE', '/api/books/:id', ['store']),
		],
	},
	{
		slug: 'stock-price-checker',
		example: { method: 'GET', path: '/api/stock-prices?stock=GOOG', example: true },
		routes: [route('prices', 'GET', '/api/stock-prices', ['store', 'proxy'])],
	},
	{
		slug: 'anonymous-message-board',
		example: { method: 'GET', path: '/api/threads/general', status: 200, example: true },
		routes: [
			route('threads', 'GET', '/api/threads/:board', ['store']),
			route('newThread', 'POST', '/api/threads/:board', ['store']),
			route('reportThread', 'PUT', '/api/threads/:board', ['store']),
			route('deleteThread', 'DELETE', '/api/threads/:board', ['store']),
			route('replies', 'GET', '/api/replies/:board', ['store']),
			route('newReply', 'POST', '/api/replies/:board', ['store']),
			route('reportReply', 'PUT', '/api/replies/:board', ['store']),
			route('deleteReply', 'DELETE', '/api/replies/:board', ['store']),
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
	for (const route of service.routes) for (const dep of route.deps) if (!deps.includes(dep)) deps.push(dep);
	return ['browser', 'worker', 'express', 'handler', ...deps];
}

/** The stops a request makes, out through the handler and its dependencies and back to the browser. */
export function buildStops(service: ServiceDef, request: FlowRequest, text: FlowText = english): Stop[] {
	const { t } = text;
	const route = matchServiceRoute(service, request);
	const line = `${request.method} ${request.path.split('#')[0]}`;
	const stops: Stop[] = [
		{ node: 'browser', phase: 'request', title: t('stage.browserSends', { line }), desc: t('stage.browserSendsDesc') },
		{ node: 'worker', phase: 'request', title: t('stage.workerCatches'), desc: t('stage.workerCatchesDesc') },
	];
	if (!route) {
		stops.push({ node: 'express', phase: 'response', title: t('stage.noRoute'), desc: t('stage.noRouteDesc', { line }) });
	} else {
		const words = routeText(service, route, text);
		stops.push(
			{ node: 'express', phase: 'request', title: t('stage.routes', { method: request.method, pattern: route.pattern }), desc: t('stage.routesDesc') },
			{ node: 'handler', phase: 'request', title: t('stage.handlerRuns'), desc: words.handler },
		);
		for (const dep of route.deps) {
			const step = words[dep]!;
			// Every store step also says where the data really goes in the browser.
			const outDesc = dep === 'store' ? `${step.outDesc} ${t('stage.storeNote')}` : step.outDesc;
			stops.push(
				{ node: dep, phase: 'lookup', title: step.out, desc: outDesc },
				{ node: 'handler', phase: 'result', title: step.back, desc: step.backDesc ?? t('stage.storeBack') },
			);
		}
		stops.push({ node: 'express', phase: 'response', title: t('stage.sends'), desc: t('stage.sendsDesc', { answer: words.answer ?? t('stage.answerJson') }) });
	}
	stops.push({ node: 'worker', phase: 'response', title: t('stage.workerReturns'), desc: t('stage.workerReturnsDesc') });
	const status = request.status ?? (route ? undefined : 404);
	stops.push({
		node: 'browser',
		phase: 'response',
		title: status === undefined ? t('stage.receives') : t('stage.receivesStatus', { status: String(status) }),
		desc: request.example ? t('stage.exampleDesc') : t('stage.ownDesc'),
	});
	return stops;
}

/** Outbound hops are orange, returning hops mint. */
export const isReturn = (phase: Phase) => phase === 'result' || phase === 'response';
