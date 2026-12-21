import type { PixelArt } from './palette';

/*
 * The young tiger who keeps Coding Campfire company: by the hero's campfire (see companion.ts) and, a
 * size down, on the platform, sills, shelves and counters of the projects and the thank-you note.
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
 * Option B: a stylised tiger sitting up by the fire, a size up from the small tiger. Seated big-cat build: tall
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

/*
 * The small tiger, for the 16-row slots in the projects and the thank-you note: the hero's sitting tiger redrawn on
 * 16 rows, with the same round white-lined ears, forehead stripes, white brows, muzzle, cheek ruff and
 * chest, striped forelegs and a black-tipped tail. Faces left; draw it flipped to face right.
 */

/** Sitting, tail tip curled up behind the haunch. 20×16. */
export const tigerSmall: PixelArt = {
	rows: [
		'..kk.....kk.........',
		'.kwCkkkkkCwk........',
		'.kCckckckcCk........',
		'.kCwwcCcwwCkk.......',
		'.kCykCCCkyCkcck.....',
		'kwkwwCECwwkwkcck....',
		'kwwkwwkwwkwwkCcck...',
		'.kkwwwwwwwkkCkCcck..',
		'...kwwwwwkCCCkCCck..',
		'...kCwwwCkCCCCkCCk..',
		'...kCwwwCkCCCkCCCk..',
		'...kkwwwkkCCkCCCCk.k',
		'...kCwwwCkCCkCCCCkkk',
		'...kCkwkCkCkCCCCCkCk',
		'...kwCkCwkwwCCCCCCCk',
		'...kkkkkkkkkkkkkkkkk',
	],
};

/** Tail tip flicked up. */
export const tigerSmallTail2 = frame(tigerSmall, [[19, 10, 'k'], [18, 12, '.']]);

/** Tail tip curled back towards the haunch. */
export const tigerSmallTail3 = frame(tigerSmall, [[18, 11, 'kk'], [19, 12, '.']]);

/** Eyes shut. */
export const tigerSmallBlink = frame(tigerSmall, [[3, 4, 'kk'], [8, 4, 'kk']]);

/** Near ear flicked back. */
export const tigerSmallEar = frame(tigerSmall, [[1, 0, '.kk.'], [0, 1, 'kwCk']]);

/** The small tiger's idle frames: base, two tail frames, blink, ear twitch. */
export const tigerSmallFrames = [tigerSmall, tigerSmallTail2, tigerSmallTail3, tigerSmallBlink, tigerSmallEar] as const;

/**
 * The idle loop by index into tigerSmallFrames, one step per 240 ms tick: a tail flick, a long rest, a
 * blink and an ear twitch, the same rhythm as the hero's tiger.
 */
export const tigerSmallIdle = [0, 1, 2, 1, 0, 0, 0, 0, 3, 0, 0, 0, 0, 4, 0, 0, 0, 0, 1, 2, 1, 0, 0, 0] as const;

/**
 * Lying down asleep: chin on its forepaws, eyes shut, a rounded striped back behind. The top two rows are
 * empty so it shares tigerAwake's footprint. 24×11.
 */
export const tigerSleep: PixelArt = {
	rows: [
		'........................',
		'........................',
		'..kk.....kk.............',
		'.kwCkkkkkCwk..kkkkkk....',
		'.kCckckckcCkkkcckccckk..',
		'.kCwwcCcwwCkcCCCkCCkccck',
		'.kCCkCCCkCCkCCCkCCCkCkCk',
		'kwkwwCECwwkwkCkCCCkCCkCk',
		'kwwwwwkwwwwwkkCCCCkCCCCk',
		'.kwwwwwwwwkkCCCCCkCCCCCk',
		'kkkkkkkkkkkkkkkkkkkkkkkk',
	],
};

/** tigerSleep's footprint, awake: head raised, eyes open, forepaws out in front. 24×11. */
export const tigerAwake: PixelArt = {
	rows: [
		'..kk.....kk.............',
		'.kwCkkkkkCwk............',
		'.kCckckckcCk............',
		'.kCwwcCcwwCk..kkkkkk....',
		'.kCykCCCkyCkkkcckccckk..',
		'kwkwwCECwwkwkCCCkCCkccck',
		'kwwkwwkwwkwwkCCkCCCkCkCk',
		'.kkwwwwwwwkkCCkCCCkCCkCk',
		'..kCwwwwCkCkCkCCCCkCCCCk',
		'..kwCwkwCwkkCCCCCkCCCCCk',
		'.kkkkkkkkkkkkkkkkkkkkkkk',
	],
};
