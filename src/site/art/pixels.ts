import { palette, type PaletteKey, type PixelArt } from './palette';

export interface PixelPath {
	/** The palette key, so CSS can retint one colour of a sprite (`[data-px='k']`). */
	key: PaletteKey;
	fill: string;
	d: string;
}

const cache = new WeakMap<readonly string[], { w: number; h: number; paths: PixelPath[] }>();

/**
 * Turns rows of palette keys into one SVG path per colour, merging horizontal runs, so a 16×16 icon
 * becomes a handful of nodes instead of 256 rects. Pure, so it is unit-tested.
 */
export function toPaths(art: PixelArt): { w: number; h: number; paths: PixelPath[] } {
	const hit = cache.get(art.rows);
	if (hit) return hit;
	const h = art.rows.length;
	const w = Math.max(...art.rows.map(r => r.length));
	const byKey = new Map<string, string[]>();
	art.rows.forEach((row, y) => {
		let x = 0;
		while (x < row.length) {
			const key = row[x];
			let end = x + 1;
			while (end < row.length && row[end] === key) end++;
			if (key !== '.' && key !== ' ') {
				if (!(key in palette)) throw new Error(`Unknown palette key "${key}" in row ${y}`);
				const list = byKey.get(key) ?? [];
				list.push(`M${x} ${y}h${end - x}v1h${x - end}z`);
				byKey.set(key, list);
			}
			x = end;
		}
	});
	const paths = [...byKey].map(([key, parts]) => ({ key: key as PaletteKey, fill: palette[key as PaletteKey], d: parts.join('') }));
	const result = { w, h, paths };
	cache.set(art.rows, result);
	return result;
}

/** Paints pixel art onto a 2D canvas context at 1:1 (the canvas is scaled up with CSS). */
export function paint(ctx: CanvasRenderingContext2D, art: PixelArt, x0: number, y0: number, flip = false): void {
	const w = Math.max(...art.rows.map(r => r.length));
	art.rows.forEach((row, y) => {
		for (let x = 0; x < row.length; x++) {
			const key = row[x];
			if (key === '.' || key === ' ') continue;
			ctx.fillStyle = palette[key as PaletteKey];
			ctx.fillRect(x0 + (flip ? w - 1 - x : x), y0 + y, 1, 1);
		}
	});
}
