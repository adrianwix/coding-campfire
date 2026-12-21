import type { PixelArt } from './palette';

/*
 * The tiger who sits by the hero's campfire (see companion.ts); the ginger cat stays the station cat
 * everywhere else.
 * Burnt-orange coat (C) with a lighter back (c), ink stripes (k), a white muzzle, cheek ruff, brows and
 * chest (w), amber eyes (y) and a rose nose (E). Both poses face left, towards the fire. Frames of a pose
 * share its size and differ only in the pixels `frame` patches, so they swap pixel for pixel.
 */

/** A copy of `base` with runs of pixels replaced: each patch is [column, row, keys]. */
function frame(base: PixelArt, patches: readonly (readonly [number, number, string])[]): PixelArt {
	const rows = [...base.rows];
	for (const [x, y, keys] of patches) rows[y] = rows[y].slice(0, x) + keys + rows[y].slice(x + keys.length);
	return { rows };
}

/**
 * Option B: a stylised tiger sitting up by the fire, a size up from the cat. Seated big-cat build: tall
 * straight forelegs, a deep white chest, one clean slope from the shoulder blades to a big rounded haunch,
 * and the tail lying on the ground behind, its black tip curling up. 27×20.
 */
export const tigerSit: PixelArt = {
	rows: [
		'..kk......kk...............',
		'.kwCkkkkkkCwk..............',
		'.kCckckkckcCk..............',
		'.kkcccccccckk..............',
		'.kCwwcCCcwwCk..............',
		'.kCykCCCCkyCkk.............',
		'kwkwwCEECwwkwkck...........',
		'kwwkwwkkwwkwwkCck..........',
		'.kwwwwwwwwwwkkCCck.........',
		'..kkwwwwwwkkCkCCkck........',
		'...kwwwwwwkCCkCCkCck.......',
		'...kCwwwwCkCCCCCkCCck......',
		'...kCwwwwCkCCCCCCkkkck.....',
		'...kkCwwCkkCCCCCkCCCCck....',
		'...kCCwwCCkCCCCkCCkkCCck.kk',
		'...kkCwwCkkCCCkCCkCCCkCkkkk',
		'...kCCwwCCkCCCkCCkCCkCCk.kC',
		'..kCCCkkCCCkCCCkCCCCCCCkkCk',
		'..kwCwkkwCwkwwCkCCCCCCCkCCk',
		'..kkkkkkkkkkkkkkkkkkkkkkkk.',
	],
};

/** Tail tip flicked up. */
export const tigerSitTail2 = frame(tigerSit, [[26, 13, 'k'], [25, 14, '.k']]);

/** Tail tip curled back. */
export const tigerSitTail3 = frame(tigerSit, [[24, 14, 'kk.']]);

/** Eyes shut. */
export const tigerSitBlink = frame(tigerSit, [[3, 5, 'kk'], [9, 5, 'kk']]);

/** Near ear flicked back. */
export const tigerSitEar = frame(tigerSit, [[0, 0, '.kk.'], [0, 1, 'kwCk']]);

/** Option A: a full-size tiger lounging on its belly, head up, forepaws towards the fire. 42×16. */
export const tigerLounge: PixelArt = {
	rows: [
		'.....kk......kk...........................',
		'....kwCkkkkkkCwk.............kkkkk........',
		'....kCckckkckcCkkkkk........kkccccck......',
		'....kkcccccccckcccccckkkkkkkkccckCcck.....',
		'....kCwwcCCcwwCkcCCCcccccccccCCkCCCcck....',
		'....kCykCCCCkyCkkCCCkCCCkCCCCCCkCCCkCk....',
		'...kwkwwCEECwwkwkCCkCCCkCCCCCCkCCCkCk.....',
		'...kwwkwwkkwwkwwkCCkCCkCCCkCCkCCCCkCk.....',
		'....kwwwwwwwwwwkCCkCCCkCCCCCkCCCCkCCk..kk.',
		'.....kkwwwwwwkkCCCkCCkCCCCCCkCCCCkCCk.kkkk',
		'......kwwwwwwkCCCCCCCkCCCCkCCCCCCCCCk.kCCk',
		'..kkkkkwwwwwkCCCCkCCCCCCCkCCCCCkkCCCk.kkkk',
		'.kCkCCkkwwwkkCCCkCCCCCCCkCCCCCCCCCkkCkkCCk',
		'kwCCkCCkkkkkCCCCCCCCCCCkcCCCCCCCCCCCCCkCk.',
		'kwwwkCCCkwwwkCCCCCCCCCkcwcwckCCCCCCCCCCk..',
		'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk..',
	],
};

export const tigerLoungeTail2 = frame(tigerLounge, [[37, 7, '...k.'], [37, 8, '..kkk']]);

export const tigerLoungeTail3 = frame(tigerLounge, [[37, 7, '.k...'], [36, 8, 'kkkk..']]);

export const tigerLoungeBlink = frame(tigerLounge, [[6, 5, 'kk'], [12, 5, 'kk']]);

export const tigerLoungeEar = frame(tigerLounge, [[4, 0, 'kk.'], [3, 1, 'kwCk']]);
