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

/** Beside a link that leaves the site: an arrow out of a corner, in link red. 7×7. */
export const arrowOut: PixelArt = {
	rows: ['...rrrr', '.....rr', '....r.r', 'r..r..r', 'r.r....', 'r......', 'rrrrr..'],
};

/** A small campfire: the thank-you note's mark on the index. 16×16. */
export const campfire: PixelArt = {
	rows: [
		'.......o........',
		'.......oo.......',
		'......oyo.......',
		'......oyyo..o...',
		'.....oyyyo.oo...',
		'....oyywyyooyo..',
		'....oywwwyoyyo..',
		'...ooywwwyyyyo..',
		'...oyywwwwyyo...',
		'...oyyywwyyyo...',
		'....oyyyyyyo....',
		'..kNNkoyyokNNk..',
		'..knnnkkkknnnk..',
		'...kNnnNNnnNk...',
		'..kNNkkkkkkNNk..',
		'..kkk......kkk..',
	],
};

/** The theme switch by day: a low sun with eight rays. 11×11. */
export const sunIcon: PixelArt = {
	rows: [
		'.....o.....',
		'.o...o...o.',
		'..o.....o..',
		'....ooo....',
		'...oyyyo...',
		'oo.oywyo.oo',
		'...oyyyo...',
		'....ooo....',
		'..o.....o..',
		'.o...o...o.',
		'.....o.....',
	],
};

/** The theme switch at night: a cream crescent and two stars. 12×12. */
export const moonIcon: PixelArt = {
	rows: [
		'............',
		'...PP.......',
		'..wP.....y..',
		'.wpP........',
		'.wpP......y.',
		'wppP........',
		'wpppP.......',
		'.wppPP......',
		'.wpppPPPPPP.',
		'..wppppppw..',
		'...wwppww...',
		'.....ww.....',
	],
};
