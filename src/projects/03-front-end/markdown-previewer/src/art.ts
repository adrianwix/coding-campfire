import { gridArt } from '../../../../site/art/dataUrl';
import type { PixelArt } from '../../../../site/art/palette';

/** One loop of the notebook's wire binding; tiled down the spine. */
export const ringTile: PixelArt = {
	rows: [
		'................',
		'..kkkkkkkkkkkk..',
		'.kwwwwwwwwwwwsk.',
		'.kssssssssssSSk.',
		'..kkkkkkkkkkkk..',
		'................',
		'................',
		'................',
	],
};

/** The red ribbon bookmark, notched at the tail. */
export const bookmark: PixelArt = gridArt(10, 30, (x, y) => {
	const body = x === 0 || x === 9 ? 'k' : x <= 2 ? 'o' : x === 8 ? 'R' : 'r';
	if (y < 26) return body;
	const i = y - 26;
	const d = Math.abs(x - 4.5);
	if (d < i + 0.5) return '.';
	if (d < i + 1.5) return 'k';
	return body;
});
