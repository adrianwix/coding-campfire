import type { PixelArt } from '../art/palette';

/**
 * The Request Flow's stations, 14 px wide, on the shared palette. Each sits in the coloured band of its
 * node card. Drawn after the study's machines (pixel-station-flow.html), redrawn on palette keys.
 */

export const browserArt: PixelArt = {
	rows: [
		'..kkkkkkkkkk..',
		'.kwwwwwwwwwwk.',
		'.kwkkkkkkkkwk.',
		'.kwkbbbbbbkwk.',
		'.kwkbwwbbbkwk.',
		'.kwkbbwwbbkwk.',
		'.kwkbbbbbbkwk.',
		'.kwkkkkkkkkwk.',
		'.kwwwwwwwwowk.',
		'..kkkkkkkkkk..',
		'.....kSSk.....',
		'..kkkkkkkkkk..',
		'.kwwwwwwwwwwk.',
		'..kkkkkkkkkk..',
	],
};

/** A railway signal head: the service worker stops every API request before it leaves the browser. */
export const workerArt: PixelArt = {
	rows: [
		'....kkkkkk....',
		'...kKKKKKKk...',
		'...kKkkkkKk...',
		'...kKkggkKk...',
		'...kKkggkKk...',
		'...kKkkkkKk...',
		'...kKkkkkKk...',
		'...kKkrrkKk...',
		'...kKkrrkKk...',
		'...kKkkkkKk...',
		'...kKKKKKKk...',
		'....kkkkkk....',
		'......kk......',
		'....kkkkkk....',
	],
};

export const expressArt: PixelArt = {
	rows: [
		'..kkkkkkkkkk..',
		'.kwwwwwwwwwwk.',
		'kSSSSSSSSSSSSk',
		'kSmmSmmSSSoySk',
		'kSSSSSSSSSSSSk',
		'kkkkkkkkkkkkkk',
		'kwwwwwwwwwwwwk',
		'kSSSSSSSSSSSSk',
		'kSmmSmmSSSoySk',
		'kSSSSSSSSSSSSk',
		'kkkkkkkkkkkkkk',
		'..kk......kk..',
	],
};

export const handlerArt: PixelArt = {
	rows: [
		'......kk......',
		'......kk......',
		'..kkkkkkkkk...',
		'.kwwwwwwwwwk..',
		'.kwoooooooookk',
		'..kkkkkkkkk...',
		'......kk......',
		'...kkkkkkkkkk.',
		'..kwmmmmmmmmk.',
		'.kwmmmmmmmmmk.',
		'..kkkkkkkkkkk.',
		'......kk......',
		'....kkkkkk....',
	],
};

export const dnsArt: PixelArt = {
	rows: [
		'....kkkkkk....',
		'..kkbbwwbbkk..',
		'.kbbbmbbbbbbk.',
		'.kbbmmmmbbbbk.',
		'kbbmmmmmmbbbbk',
		'kbbbmmmbbbbbbk',
		'kbbbbbbbbbmmbk',
		'kbbbmmbbbmmmwk',
		'kbbmmmmbbbmmwk',
		'.kbbmmbbbbbwk.',
		'.kbbbmmbbbwk..',
		'..kkbbbbwwkk..',
		'....kkkkkk....',
	],
};

export const storeArt: PixelArt = {
	rows: [
		'...kkkkkkkk...',
		'.kkwwwwwwwwkk.',
		'kwmmmmmmmmmmwk',
		'kffmmmmmmmmffk',
		'kffkkkkkkkkffk',
		'kffmmmmmmmmffk',
		'kffmmmmmmmmffk',
		'kffkkkkkkkkffk',
		'kffmmmmmmmmffk',
		'kffmmmmmmmmffk',
		'.kkffmmmmffkk.',
		'...kkkkkkkk...',
	],
};

export const proxyArt: PixelArt = {
	rows: [
		'.kkkkkkkkkkkk.',
		'.kwwwwwwwwwwk.',
		'.kwSSSSSSSSwk.',
		'.kwSSSSSSmSwk.',
		'.kwSSSSSmmSwk.',
		'.kwSSmSSmSSwk.',
		'.kwSmSSmSSSwk.',
		'.kwmSSSSSSSwk.',
		'.kwwwwwwwwwwk.',
		'.kkkkkkkkkkkk.',
		'.....kSSk.....',
		'...kkkkkkkk...',
	],
};

/** A document with a folded corner: the browser's File API reading the upload. */
export const fileArt: PixelArt = {
	rows: [
		'..kkkkkkkk....',
		'..kwwwwwwkk...',
		'..kwwwwwwkwk..',
		'..kwkkkkwkkkk.',
		'..kwwwwwwwwwk.',
		'..kwkkkkkkkwk.',
		'..kwwwwwwwwwk.',
		'..kwkkkkkkkwk.',
		'..kwwwwwwwwwk.',
		'..kwkkkkkwwwk.',
		'..kwwwwwwwwwk.',
		'..kkkkkkkkkkk.',
	],
};

export const zoomInArt: PixelArt = {
	rows: ['...kk...', '...kk...', '...kk...', 'kkkkkkkk', 'kkkkkkkk', '...kk...', '...kk...', '...kk...'],
};

export const zoomOutArt: PixelArt = {
	rows: ['kkkkkkkk', 'kkkkkkkk'],
};
