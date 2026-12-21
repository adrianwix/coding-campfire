import { gridArt } from '../../../../../site/art/dataUrl';
import type { PaletteKey, PixelArt } from '../../../../../site/art/palette';

/** Pixel art for the station noticeboard, computed on the shared palette. */

const hash = (x: number, y: number) => ((x * 73856093) ^ (y * 19349663)) >>> 0;

/** Cork: tan with scattered dark-wood and ginger flecks, tiled under the notes. */
export const corkTile: PixelArt = gridArt(24, 24, (x, y) => {
	const h = hash(x, y) % 23;
	if (h === 0 || h === 7) return 'n';
	if (h === 3) return 'C';
	if (h === 11 || h === 15) return 'c';
	return 'l';
});

/** The frame around the cork: one dark-wood plank with a light edge and a little grain. */
export const frameTile: PixelArt = gridArt(16, 16, (x, y) => {
	if (y === 0 || x === 0) return 'n';
	if (hash(Math.floor(x / 4), y) % 7 === 0) return 'N';
	return (x + y * 3) % 11 === 0 ? 'N' : 'n';
});

const PIN = ['..kkk..', '.kwcck.', 'kwcccck', 'kcccc+k', '.kc++k.', '..kkk..', '...k...', '...k...', '...k...'];

const pin = (head: PaletteKey, shade: PaletteKey): PixelArt => ({
	rows: PIN.map(row => row.replace(/c/g, head).replace(/\+/g, shade)),
});

/** Push pins, one colour per note in turn: red, forest, blue, gold. */
export const pins: readonly PixelArt[] = [pin('r', 'R'), pin('f', 'F'), pin('B', 'K'), pin('y', 'Y')];

