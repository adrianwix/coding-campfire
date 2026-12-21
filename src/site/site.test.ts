import { describe, expect, it } from 'vitest';
import { lines, nextStop, prevStop, stopForPath, stops } from './catalog';
import { layerProjectCss } from './useInjectedCss';
import { toPaths } from './art/pixels';
import { icons } from './art/icons';
import * as characters from './art/characters';
import * as tiger from './art/tiger';
import { companions } from './art/companion';
import * as ui from './art/ui';
import { padIcons } from '../projects/03-front-end/drum-machine/src/padIcons';
import * as djTiger from '../projects/03-front-end/drum-machine/src/djTiger';
import type { PixelArt } from './art/palette';

describe('catalog', () => {
	it('numbers 26 stops 01–26 in README order on six lines', () => {
		expect(stops).toHaveLength(26);
		expect(stops[7]).toMatchObject({ number: '08', short: 'Drum Machine' });
		expect(stops[7].line.id).toBe('front-end');
		expect(stops[25].line.id).toBe('hackathon');
		for (const line of lines.slice(0, 5)) expect(stops.filter(s => s.line === line)).toHaveLength(5);
	});
	it('wraps Next project from 26 to 01', () => {
		expect(nextStop('drum-machine').project.slug).toBe('javascript-calculator');
		expect(nextStop('video-audio-matcher').number).toBe('01');
	});
	it('wraps Previous project from 01 to 26', () => {
		expect(prevStop('drum-machine').project.slug).toBe('markdown-previewer');
		expect(prevStop('palindrome-checker').number).toBe('26');
	});
	it('finds the stop for nested paths', () => {
		expect(stopForPath('/video-audio-matcher/match/3')?.number).toBe('26');
		expect(stopForPath('/')).toBeUndefined();
	});
});

describe('layerProjectCss', () => {
	it('wraps rules in the project layer and hoists imports', () => {
		const out = layerProjectCss('@charset "UTF-8";\n@import url(a.css);\nbody{color:red}');
		expect(out).not.toContain('@charset');
		expect(out.indexOf('@import url(a.css) layer(project);')).toBeLessThan(out.indexOf('@layer project {'));
		expect(out).toContain('body{color:red}');
	});
});

describe('pixel art', () => {
	const check = (name: string, art: PixelArt) => {
		const width = art.rows[0].length;
		expect(art.rows.every(r => r.length === width), `${name} rows are ragged`).toBe(true);
		expect(() => toPaths(art), name).not.toThrow();
	};
	it('has a valid 20×20 icon for every stop', () => {
		for (const stop of stops) {
			const art = icons[stop.project.slug];
			expect(art, stop.project.slug).toBeDefined();
			expect(art.rows).toHaveLength(20);
			check(stop.project.slug, art);
		}
	});
	it('draws characters and pad icons with palette keys only', () => {
		for (const [name, art] of Object.entries(characters)) if ('rows' in art) check(name, art as PixelArt);
		for (const [name, art] of Object.entries(tiger)) if ('rows' in art) check(name, art as PixelArt);
		for (const [name, art] of Object.entries(djTiger)) check(name, art);
		for (const [name, art] of Object.entries(padIcons)) check(name, art);
		for (const [name, art] of Object.entries(ui)) check(name, art);
	});
	it('keeps each camp companion\'s frames one size, with a valid idle loop', () => {
		for (const [id, { frames, sequence }] of Object.entries(companions)) {
			const sizes = new Set(frames.map(f => `${f.rows[0].length}×${f.rows.length}`));
			expect(sizes.size, id).toBe(1);
			for (const f of frames) for (const row of f.rows) expect(row.length, id).toBe(f.rows[0].length);
			expect(sequence.every(i => i >= 0 && i < frames.length), id).toBe(true);
		}
	});
	it('keeps the small tiger\'s frames one size, with a valid idle loop, and its sleeping and awake poses one footprint', () => {
		const sizes = new Set(tiger.tigerSmallFrames.map(f => `${f.rows[0].length}×${f.rows.length}`));
		expect([...sizes]).toEqual(['20×16']);
		expect(tiger.tigerSmallIdle.every(i => i < tiger.tigerSmallFrames.length)).toBe(true);
		expect(`${tiger.tigerSleep.rows[0].length}×${tiger.tigerSleep.rows.length}`).toBe(`${tiger.tigerAwake.rows[0].length}×${tiger.tigerAwake.rows.length}`);
	});
	it('merges runs into one path per colour', () => {
		const { w, h, paths } = toPaths({ rows: ['kk.', '.kp'] });
		expect([w, h]).toEqual([3, 2]);
		expect(paths).toHaveLength(2);
		expect(paths[0].d).toBe('M0 0h2v1h-2zM1 1h1v1h-1z');
	});
});

describe('dataset cache', () => {
	it('shares one request per URL and forgets failures', async () => {
		const { fetchJson, clearDatasetCache } = await import('./datasets');
		clearDatasetCache();
		let calls = 0;
		let fail = true;
		const original = globalThis.fetch;
		globalThis.fetch = (async () => {
			calls++;
			if (fail) return new Response('nope', { status: 503 });
			return new Response('{"ok":true}', { status: 200 });
		}) as typeof fetch;
		try {
			await expect(fetchJson('https://example.test/a.json')).rejects.toThrow('503');
			fail = false;
			const [a, b] = await Promise.all([fetchJson('https://example.test/a.json'), fetchJson('https://example.test/a.json')]);
			expect(a).toEqual({ ok: true });
			expect(b).toBe(a);
			expect(calls).toBe(2);
		} finally {
			globalThis.fetch = original;
		}
	});
});

describe('companion descriptions', () => {
	it('match the English companion labels in site.i18n.ts', async () => {
		const { companions } = await import('./art/companion');
		const { siteMessages } = await import('./site.i18n');
		for (const [id, c] of Object.entries(companions)) expect(siteMessages.en.companion[id as keyof typeof siteMessages.en.companion]).toBe(c.label);
	});
});
