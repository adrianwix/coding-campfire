import type { PixelArt } from './palette';
import { toPaths } from './pixels';

const cache = new WeakMap<readonly string[], string>();

/**
 * Pixel art as an SVG data URL, for tiling as a CSS background (wood, paper edges, binding rings).
 * Size the background at a whole-number multiple of the art so the pixels stay square.
 */
export function artToDataUrl(art: PixelArt): string {
	const hit = cache.get(art.rows);
	if (hit) return hit;
	const { w, h, paths } = toPaths(art);
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">${paths
		.map(p => `<path fill="${p.fill}" d="${p.d}"/>`)
		.join('')}</svg>`;
	const url = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
	cache.set(art.rows, url);
	return url;
}

/** Builds pixel art from a w×h grid filled by `pick(x, y)`, for patterns that are easier to compute than to type. */
export function gridArt(w: number, h: number, pick: (x: number, y: number) => string): PixelArt {
	return { rows: Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => pick(x, y)).join('')) };
}
