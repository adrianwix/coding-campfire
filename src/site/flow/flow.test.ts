import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { along, arrange, track } from './layout';
import { buildStops, matchServiceRoute, patternRegex, serviceBySlug, serviceNodes, services } from './services';
import { RequestFlow } from './RequestFlow';

const svc = (slug: string) => serviceBySlug.get(slug)!;

describe('request flow services', () => {
	it('covers the ten backends', () => {
		expect(services.map(s => s.slug).sort()).toEqual(
			[
				'anonymous-message-board',
				'exercise-tracker',
				'file-metadata-microservice',
				'issue-tracker',
				'metric-imperial-converter',
				'personal-library',
				'request-header-parser-microservice',
				'stock-price-checker',
				'timestamp-microservice',
				'url-shortener-microservice',
			].sort(),
		);
	});

	it('matches paths like Express', () => {
		expect(patternRegex('/api/timestamp/:timestamp?').test('/api/timestamp')).toBe(true);
		expect(patternRegex('/api/timestamp/:timestamp?').test('/api/timestamp/2015-12-25')).toBe(true);
		expect(patternRegex('/api/books').test('/api/books/abc')).toBe(false);
		expect(matchServiceRoute(svc('personal-library'), { method: 'DELETE', path: '/api/books/abc' })?.pattern).toBe('/api/books/:id');
	});

	it('timestamp runs Express then the handler, with no dependency', () => {
		const stops = buildStops(svc('timestamp-microservice'), svc('timestamp-microservice').example);
		expect(stops.map(s => s.node)).toEqual(['browser', 'worker', 'express', 'handler', 'express', 'worker', 'browser']);
		expect(stops.at(-1)!.title).toBe('Browser receives 200');
	});

	it('URL shortener goes to DNS, then MongoDB, returning to the handler each time', () => {
		const stops = buildStops(svc('url-shortener-microservice'), svc('url-shortener-microservice').example);
		expect(stops.map(s => s.node)).toEqual(['browser', 'worker', 'express', 'handler', 'dns', 'handler', 'store', 'handler', 'express', 'worker', 'browser']);
		expect(stops.map(s => s.phase).slice(4, 8)).toEqual(['lookup', 'result', 'lookup', 'result']);
	});

	it('stock prices use the store and the proxy, in the order core.ts calls them', () => {
		expect(serviceNodes(svc('stock-price-checker'))).toEqual(['browser', 'worker', 'express', 'handler', 'store', 'proxy']);
		const stops = buildStops(svc('stock-price-checker'), { method: 'GET', path: '/api/stock-prices?stock=GOOG&like=true', status: 404 });
		expect(stops.filter(s => s.phase === 'lookup').map(s => s.node)).toEqual(['store', 'proxy']);
		expect(stops.at(-1)!.title).toBe('Browser receives 404');
	});

	it('an unknown route stops at Express with a 404', () => {
		const stops = buildStops(svc('timestamp-microservice'), { method: 'POST', path: '/api/nope' });
		expect(stops.map(s => s.node)).toEqual(['browser', 'worker', 'express', 'worker', 'browser']);
		expect(stops.at(-1)!.title).toBe('Browser receives 404');
	});
});

describe('request flow layout', () => {
	it('fans dependencies out from the handler', () => {
		const wide = arrange(['browser', 'worker', 'express', 'handler', 'dns', 'store'], false);
		expect(wide.dns![0]).toBe(wide.store![0]);
		expect(wide.dns![1]).toBeLessThan(wide.store![1]);
		const tall = arrange(['browser', 'worker', 'express', 'handler', 'dns', 'store'], true);
		expect(tall.dns![1]).toBe(tall.store![1]);
		expect(tall.handler![1]).toBeLessThan(tall.dns![1]);
	});

	it('walks a track in whole units', () => {
		const pts = track([0, 0], [300, 100], false);
		expect(along(pts, 0).at).toEqual(pts[0]);
		expect(along(pts, 1).at).toEqual(pts[3]);
		const mid = along(pts, 0.5);
		expect(mid.at.every(Number.isInteger)).toBe(true);
	});
});

describe('RequestFlow', () => {
	it('renders the example request and its stages without a browser', () => {
		const html = renderToString(createElement(RequestFlow, { service: 'url-shortener-microservice' }));
		expect(html).not.toContain('How this request travels');
		expect(html).toContain('/api/shorturl/new');
		expect(html).toContain('Handler asks DNS about the host');
		expect(html).toContain('Example');
	});

	it('shows the visitor’s own request', () => {
		const html = renderToString(
			createElement(RequestFlow, { service: 'timestamp-microservice', request: { method: 'GET', path: '/api/timestamp/1451001600', status: 200 } }),
		);
		expect(html).toContain('/api/timestamp/1451001600');
		expect(html).toContain('Your last request');
	});
});
