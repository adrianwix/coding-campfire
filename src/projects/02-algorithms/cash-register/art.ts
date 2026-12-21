import type { PixelArt } from '../../../site/art/palette';

// 1 face, 2 shade, 3 highlight; filled in per metal below.
const COIN = [
	'..kkkkkk..',
	'.k111111k.',
	'k13311112k',
	'k13111111k',
	'k11111111k',
	'k11111111k',
	'k11111122k',
	'k12111122k',
	'.k222222k.',
	'..kkkkkk..',
];
/** A coin in three shades of the palette: face, shade and highlight. 10×10. */
const coin = (face: string, shade: string, light: string): PixelArt => ({
	rows: COIN.map(r => r.replace(/1/g, face).replace(/2/g, shade).replace(/3/g, light)),
});

export const copperCoin = coin('c', 'C', 'e');
export const silverCoin = coin('s', 'S', 'w');

/** A dollar note: green paper, a darker border and an oval portrait. 18×10. */
export const note: PixelArt = {
	rows: [
		'kkkkkkkkkkkkkkkkkk',
		'kGGGGGGGGGGGGGGGGk',
		'kGgggggggggggggGGk',
		'kGgGGGGgkkgGGGGgGk',
		'kGgGfGGkGGkGGfGgGk',
		'kGgGfGGkGGkGGfGgGk',
		'kGgGGGGgkkgGGGGgGk',
		'kGgggggggggggggGGk',
		'kGGGGGGGGGGGGGGGGk',
		'kkkkkkkkkkkkkkkkkk',
	],
};
