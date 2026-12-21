import type { PixelArt } from './palette';

/** Small interface sprites: the wordmark locomotive, the speaker and the arrow. */

export const miniTrain: PixelArt = {
	rows: [
		'........kkkkk...........',
		'.........k.k............',
		'.kkkkkkkkkkkkkkkkkkkkkk.',
		'kooooooooooooooooooooook',
		'kokyykyykyykyykoooookyyk',
		'kokyykyykyykyykoooookyyk',
		'kokkkkkkkkkkkkkoooookkkk',
		'kPPPPPPPPPPPPPPPPPPPPPPk',
		'koooooooooooooooooooooyk',
		'kRRRRRRRRRRRRRRRRRRRRRRk',
		'.kkkkkkkkkkkkkkkkkkkkkk.',
		'..kSk..kSk....kSk..kSk..',
	],
};

export const speakerOn: PixelArt = {
	rows: [
		'.....k........',
		'....kk.....k..',
		'...kkk..k...k.',
		'kkkkkk...k..k.',
		'kkkkkk...k...k',
		'kkkkkk...k...k',
		'kkkkkk...k...k',
		'kkkkkk...k..k.',
		'...kkk..k...k.',
		'....kk.....k..',
		'.....k........',
	],
};

export const speakerOff: PixelArt = {
	rows: [
		'.....k........',
		'....kk........',
		'...kkk........',
		'kkkkkk.k...k..',
		'kkkkkk..k.k...',
		'kkkkkk...k....',
		'kkkkkk..k.k...',
		'kkkkkk.k...k..',
		'...kkk........',
		'....kk........',
		'.....k........',
	],
};

export const arrowRight: PixelArt = {
	rows: [
		'.....r...',
		'.....rr..',
		'rrrrrrrr.',
		'rrrrrrrrr',
		'rrrrrrrr.',
		'.....rr..',
		'.....r...',
	],
};

export const pauseIcon: PixelArt = {
	rows: ['kk..kk', 'kk..kk', 'kk..kk', 'kk..kk', 'kk..kk', 'kk..kk', 'kk..kk'],
};

export const playIcon: PixelArt = {
	rows: ['k.....', 'kkk...', 'kkkkk.', 'kkkkkk', 'kkkkk.', 'kkk...', 'k.....'],
};
