import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { colors } from './tokens';
import { palette, paletteNames, type PaletteKey } from './art/palette';
import { dusk, scene } from './art/landscape';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
const declarations = (css: string) =>
	new Map([...css.matchAll(/^\s*(--ps-[\w-]+):\s*([^;]+);/gm)].map(([, name, value]) => [name, value.trim()]));

const site = declarations(read('./styles/site.css'));
const art = declarations(read('./styles/palette.css'));
const kebab = (key: string) => key.replace(/[A-Z0-9]/g, c => `-${c.toLowerCase()}`);

/** A token's hex, following one `var(--ps-art-…)` alias into palette.css. */
function resolve(value: string): string {
	const alias = /^var\((--ps-art-[\w-]+)\)$/.exec(value);
	return (alias ? art.get(alias[1]) ?? value : value).toUpperCase();
}

describe('colour tokens', () => {
	it('match between site.css and tokens.ts', () => {
		const css = [...site].filter(([, value]) => /^#|^var\(--ps-art-/.test(value)).map(([name]) => name);
		expect(css.sort()).toEqual(Object.keys(colors).map(key => `--ps-${kebab(key)}`).sort());
		for (const [key, hex] of Object.entries(colors)) expect(resolve(site.get(`--ps-${kebab(key)}`)!), key).toBe(hex);
	});

	it('mirror the art palette in palette.css', () => {
		const names = [...art.keys()].filter(name => !name.startsWith('--ps-scene-'));
		expect(names.sort()).toEqual(Object.values(paletteNames).map(name => `--ps-art-${name}`).sort());
		for (const key of Object.keys(palette) as PaletteKey[]) expect(art.get(`--ps-art-${paletteNames[key]}`)!.toUpperCase(), key).toBe(palette[key]);
	});

	it('mirror the scene colours CSS paints', () => {
		expect(art.get('--ps-scene-horizon')!.toUpperCase()).toBe(scene.skyBands.at(-1));
		expect(art.get('--ps-scene-dusk')!.toUpperCase()).toBe(dusk.skyBands[0]);
		expect(art.get('--ps-scene-star')!.toUpperCase()).toBe(dusk.star);
	});
});

/**
 * No colour literals outside the token and palette files. Stylesheets use `var(--ps-…)`; TypeScript imports
 * `colors`, `palette`, `scene` or `dusk`. Data scales (a chart's colour ramp) are named constants in the
 * files listed below. The legacy Node-mode pages (`views/`, `public/`) are standalone HTML outside the site.
 */
describe('colour literals', () => {
	const allowed = [
		'src/site/tokens.ts',
		'src/site/styles/site.css',
		'src/site/styles/palette.css',
		'src/site/art/palette.ts',
		'src/site/art/landscape.ts',
		// Data scales.
		'src/projects/04-data-visualization/choropleth-map/src/data.ts',
		'src/projects/04-data-visualization/heat-map/src/main.ts',
		'src/projects/04-data-visualization/treemap-diagram/src/data.ts',
	];
	// Being rebuilt on other branches; drop each from this list when it lands.
	const pending = ['stock-price-checker', 'anonymous-message-board', '07-hackathon', 'src/backend/'];

	it('appear only in the token, palette and data-scale files', () => {
		const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', 'src/site', 'src/projects', 'src/backend'], { encoding: 'utf8' })
			.split('\n')
			.filter(file => /\.(css|tsx?)$/.test(file) && !/\.test\.ts$|\/tests\/|\/views\/|\/public\//.test(file))
			.filter(file => !allowed.includes(file) && !pending.some(dir => file.includes(dir)));
		const literal = /(?<![\w&])#[0-9a-f]{3,8}\b(?![-\w])|\brgba?\(|\bhsla?\(/i;
		const found = files.flatMap(file =>
			readFileSync(file, 'utf8')
				.split('\n')
				.map((line, i) => ({ file, line: i + 1, text: line.trim() }))
				.filter(({ text }) => literal.test(text.replace(/\/\*.*?\*\/|\/\/.*$|^\*.*$/g, ''))),
		);
		expect(found).toEqual([]);
	});
});
