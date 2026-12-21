import type { PixelArt } from './palette';

/*
 * Character and object sprites for Coding Campfire: the train, the ginger station cat (sitting, sleeping, DJing)
 * and a few platform props. Keys come from palette.ts; '.' is transparent. Light falls from the top-left.
 * Frames of the same character share their size so they swap pixel for pixel.
 */

/** A two-car electric commuter train, side view, facing right. The pantograph's contact strip is row 0, so it can touch an overhead wire drawn just above. 150×38. */
export const train: PixelArt = {
	rows: [
		'.........................................................................................................kkkkkkkkkkkkkkkkk............................',
		'.........................................................................................................k......kkk......k............................',
		'..............................................................................................................kk...kk.................................',
		'............................................................................................................kk.......kk...............................',
		'..............................................................................................................kk...kk.................................',
		'................kkkkkkkkkkkkk.............kkkkkkkkkkkkk.............................kkkkkkkkkkk.................kkk...................................',
		'................kwssssssssssk.............kwssssssssssk.............................kwssssssssk............kskkkkkkkkkksk.............................',
		'...kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk.........kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk.........',
		'.kwwwwwwsssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssk.......kwwwwwwssssssssssssssssssssssssssssssssssssssssssssssssssssssk.........',
		'kssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssk......kssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssk........',
		'kSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSk......kSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSk........',
		'kooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooook......kooooooooooooooooooooooooooooooooooookyykyykooooooooooooooooooook.......',
		'korrrrrrrrrrrrRrrrrrrRrrrrrrrrrrrrrrrrrrrrrrrrrrRrrrrrrRrrrrrrrrrrrrrrrk.kkkk.korrrrrrrrrrrRrrrrrrRrrrrrrrrrrrrrrrrkYYYYYkrrrrrRrrrrrrRrrkkkkkkk......',
		'kKKKKKKKKKKKKKRrrRrrrRKKKKKKKKKKKKKKKKKKKKKKKKKKRrrRrrrRKKKKKKKKKKKKKKKk.KSKS.kKKKKKKKKKKKKRrrRrrrRKKKKKKKKKKKKKKKKKKKKKKKKKKKKRrrRrrrRKKkKKSwkk......',
		'kKKwwyyyyyyYKKRwwRwwYRKKwwyyyKyyyYKKwwyyyKyyyYKKRwwRwwYRKKwwyyyyyyyYKKKk.SKSK.kKKwwyyyyyYKKRwwRwwYRKKwwyyyKyyyyYKKwwyyyKyyyyYKKRwwRwwYRKKwkKSSKkk.....',
		'kKKwyyyyyyyYKKRwYRwyYRKKwyyyyKyyyYKKwyyyyKyyyYKKRwYRwyYRKKwyyyyyyyyYKKKk.KSKS.kKKwyyyyyyYKKRwYRwyYRKKwyyyyKyyyyYKKwyyyyKyyyyYKKRwYRwyYRKKwkeSKKkk.....',
		'kKKyyyyyyyyYKKRyYRyyYRKKyynNyKyyyYKKyynNyKyyyYKKRyYRyyYRKKyyyynNyyyYKKKk.SKSK.kKKyyyyyyyYKKRyYRyyYRKKyynNyKyyyyYKKyyyyyKynNyYKKRyYRyyYRKKyykSKKKkk....',
		'kKKyyyyyyyyYKKRyYRyyYRKKyyNNyKyyyYKKyyNNyKyyyYKKRyYRyyYRKKyyyyNNyyyYKKKk.KSKS.kKKyyyyyyyYKKRyYRyyYRKKyyNNyKyyyyYKKyyyyyKyNNyYKKRyYRyyYRKKyyYkKKKKkk...',
		'kKKYYYYYYYYYKKRyYRyyYRKKYYNKYKYYYYKKYYNKYKYYYYKKRyYRyyYRKKYYYYNKYYYYKKKk.SKSK.kKKYYYYYYYYKKRyYRyyYRKKYYNKYKYYYYYKKYYYYYKYNKYYKKRyYRyyYRKKYYYkKKKKkk...',
		'kKKKKKKKKKKKKKRYYRYYYRKKKKKKKKKKKKKKKKKKKKKKKKKKRYYRYYYRKKKKKKKKKKKKKKKk.KSKS.kKKKKKKKKKKKKRYYRYYYRKKKKKKKKKKKKKKKKKKKKKKKKKKKKRYYRYYYRKKKKKKkkkkkkk..',
		'korrrrrrrrrrrrRrrRrrrRrrrrrrrrrrrrrrrrrrrrrrrrrrRrrRrrrRrrrrrrrrrrrrrrrk.SKSK.korrrrrrrrrrrRrrRrrrRrrrrrrrrrrrrrrrrrrrrrrrrrrrrRrrRrrrRrrrrrrrrrrrrrk.',
		'kpppppppppppppPppPpppPppppppppppppppppppppppppppPppPpppPpppppppppppppppk.KSKS.kppppppppppppPppPpppPppppppppppppppppppppppppppppPppPpppPppppppppppppppk',
		'kPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPk.SKSK.kPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPk',
		'korrrrrrrrrrrrRrrRrrrRrrrrrrrrrrrrrrrrrrrrrrrrrrRrrRrrrRrrrrrrrrrrrrrrrk.KSKS.korrrrrrrrrrrRrrRrrrRrrrrrrrrrrrrrrrrrrrrrrrrrrrrRrrRrrrRrrrrrrrrrrrrrrk',
		'kErrrrrrrrrrrrRrrRrrrRrrrrrrrrrrrrrrrrrrrrrrrrrrRrrRrrrRrrrrrrrrrrrrrrrk.SKSK.korrrrrrrrrrrRrrRrrrRrrrrrrrrrrrrrrrrrrrrrrrrrrrrRrrRrrrRrrrrrrrrrrrkwyk',
		'kRrrrrrrrrrrrrRrrRrrrRrrrrrrrrrrrrrrrrrrrrrrrrrrRrrRrrrRrrrrrrrrrrrrrrrk.KSKS.korrrrrrrrrrrRrrRrrrRrrrrrrrrrrrrrrrrrrrrrrrrrrrrRrrRrrrRrrrrrrrrrrrkyYk',
		'korrrrrrrrrrrrRrrRrrrRrrrrrrrrrrrrrrrrrrrrrrrrrrRrrRrrrRrrrrrrrrrrrrrrrkkkkkkkkorrrrrrrrrrrRrrRrrrRrrrrrrrrrrrrrrrrrrrrrrrrrrrrRrrRrrrRrrrrrrrrrrrrrrk',
		'korrrrrrrrrrrrRrrRrrrRrrrrrrrrrrrrrrrrrrrrrrrrrrRrrRrrrRrrrrrrrrrrrrrrrkSSSSSSkorrrrrrrrrrrRrrRrrrRrrrrrrrrrrrrrrrrrrrrrrrrrrrrRrrRrrrRrrrrrrrrrrrrrrk',
		'kRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRkkkkkkkkRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRkkkkkk',
		'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk......kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkSSSSk',
		'...kkkkkkkkkkkkkkkkkkk..kKKSKKKKSKKKKSKKKKSKKKk...kkkkkkkkkkkkkkkkkkk............kkkkkkkkkkkkkkkkkkk..kKKSKKKKSKKKKSKKKKk....kkkkkkkkkkkkkkkkkkkkkkkkk',
		'...kssssssskkksssssssk..kKKSKKKKSKKKKSKKKKSKKKk...kssssssskkksssssssk............kssssssskkksssssssk..kKKSKKKKSKKKKSKKKKk....kssssssskkksssssssk......',
		'...kSSSSSSSkKkSSSSSSSk..kkkkkkkkkkkkkkkkkkkkkkk...kSSSSSSSkKkSSSSSSSk............kSSSSSSSkKkSSSSSSSk..kkkkkkkkkkkkkkkkkkk....kSSSSSSSkKkSSSSSSSk......',
		'...kkkkkkkkkKkkkkkkkkk............................kkkkkkkkkKkkkkkkkkk............kkkkkkkkkKkkkkkkkkk.........................kkkkkkkkkKkkkkkkkkk......',
		'....kKsKsKkkkkkKsKsKk..............................kKsKsKkkkkkKsKsKk..............kKsKsKkkkkkKsKsKk...........................kKsKsKkkkkkKsKsKk.......',
		'....kKSsSKk...kKSsSKk..............................kKSsSKk...kKSsSKk..............kKSsSKk...kKSsSKk...........................kKSsSKk...kKSsSKk.......',
		'....kKKKKKk...kKKKKKk..............................kKKKKKk...kKKKKKk..............kKKKKKk...kKKKKKk...........................kKKKKKk...kKKKKKk.......',
		'.....kkkkk.....kkkkk................................kkkkk.....kkkkk................kkkkk.....kkkkk.............................kkkkk.....kkkkk........',
	],
};

/** The station cat, a ginger tabby, sitting and facing left (towards the train). First of three tail frames. 16×16. */
export const catSit: PixelArt = {
	rows: [
		'.k.....k........',
		'kek...kek.......',
		'kcekkkeck.......',
		'kccCcCccck......',
		'kckccckcck......',
		'kckccckcckk.....',
		'kcwwEwwcCcck....',
		'kcwwkwwccCck.k..',
		'.kkwwwkccccckCk.',
		'..kwwwcccCcckkck',
		'..kwwcccccCcckck',
		'..kwccCcccccCkCk',
		'..kcckcCccccckck',
		'..kcckccCcccckCk',
		'..kwwkccccCcckck',
		'..kkkkkkkkkkkkk.',
	],
};

/** Tail swish frame 2; identical to catSit except the tail tip. 16×16. */
export const catSitTail2: PixelArt = {
	rows: [
		'.k.....k........',
		'kek...kek.......',
		'kcekkkeck.......',
		'kccCcCccck......',
		'kckccckcck......',
		'kckccckcckk.....',
		'kcwwEwwcCcck..k.',
		'kcwwkwwccCck.kck',
		'.kkwwwkccccckkCk',
		'..kwwwcccCcckkck',
		'..kwwcccccCcckck',
		'..kwccCcccccCkCk',
		'..kcckcCccccckck',
		'..kcckccCcccckCk',
		'..kwwkccccCcckck',
		'..kkkkkkkkkkkkk.',
	],
};

/** Tail swish frame 3; identical to catSit except the tail tip. 16×16. */
export const catSitTail3: PixelArt = {
	rows: [
		'.k.....k........',
		'kek...kek.......',
		'kcekkkeck.......',
		'kccCcCccck......',
		'kckccckcck......',
		'kckccckcckk.....',
		'kcwwEwwcCcck.k..',
		'kcwwkwwccCckkck.',
		'.kkwwwkccccckkCk',
		'..kwwwcccCcckkck',
		'..kwwcccccCcckck',
		'..kwccCcccccCkCk',
		'..kcckcCccccckck',
		'..kcckccCcccckCk',
		'..kwwkccccCcckck',
		'..kkkkkkkkkkkkk.',
	],
};

/** catSit with its eyes closed, for an occasional blink. 16×16. */
export const catSitBlink: PixelArt = {
	rows: [
		'.k.....k........',
		'kek...kek.......',
		'kcekkkeck.......',
		'kccCcCccck......',
		'kcccccccck......',
		'kckkckkcckk.....',
		'kcwwEwwcCcck....',
		'kcwwkwwccCck.k..',
		'.kkwwwkccccckCk.',
		'..kwwwcccCcckkck',
		'..kwwcccccCcckck',
		'..kwccCcccccCkCk',
		'..kcckcCccccckck',
		'..kcckccCcccckCk',
		'..kwwkccccCcckck',
		'..kkkkkkkkkkkkk.',
	],
};

/** The cat curled up asleep (head down, eyes closed). 22×11. */
export const catSleep: PixelArt = {
	rows: [
		'......................',
		'......................',
		'..k.....k.............',
		'.kek...kek..kkkkk.....',
		'.kcekkkeckkkCccCckk...',
		'.kccCcCccckcCcccCcCk..',
		'.kcccccccckccccccccCk.',
		'.kckkckkcckcccccccccCk',
		'.kcwwEwwcCccccccccccCk',
		'.kwwkwwkkCCCcCcCcCcCck',
		'.kkkkkkkkkkkkkkkkkkkkk',
	],
};

/** Same footprint as catSleep: head raised, eyes open, ears up (it wakes when a focus timer ends). 22×11. */
export const catAwake: PixelArt = {
	rows: [
		'..k.....k.............',
		'.kek...kek............',
		'.kcekkkeck............',
		'.kccCcCccck.kkkkk.....',
		'.kckccckcckkCccCckk...',
		'.kckccckcckcCcccCcCk..',
		'.kcwwEwwcCcccccccccCk.',
		'.kcwwkwwccCcccccccccCk',
		'.kwwwwwkkcccccccccccCk',
		'.kwkwwkwkCCCcCcCcCcCck',
		'.kkkkkkkkkkkkkkkkkkkkk',
	],
};

/** The cat as a DJ: green hoodie, headphones, eyes happily closed, paws raised. Only to the waist: draw djDeck over it with its top-left at (djCat.x - 14, djCat.y + 33). 44×38. */
export const djCat: PixelArt = {
	rows: [
		'............................................',
		'............................................',
		'..............k...............k.............',
		'.............kCk....kkkkk....kck............',
		'.............kcCkkkkSSSSSkkkkcck............',
		'.............kceCkSSkkkkkSSkceck............',
		'............kceeeCkkkkkkkkkceeeck...........',
		'............kceekkkCccCccCkkkeeck...........',
		'...........kkcekcccCccCccCccCkeckk..........',
		'..........kkkkkcccccccCccccccckkkkk.........',
		'........kkkkkkccccccccccccccccCkkkkkk.......',
		'.......kSSSSkkccccccccccccccccckSSSSkk......',
		'.......kSKKKkkCckkccccccccckkcCkSKKKkk......',
		'.......kSKKykkckcckccccccckcckckSKKKkk......',
		'.......kSKyykkccccccccwcccccccckSKKKkk......',
		'.......kSyyykkEEcccwwEEEwwcccEEkSKKokk......',
		'.......koyyykkccccwwwwkwwwwcccckSKKykk......',
		'.......koooykkCcccwwkkwkkwwcccCkSKKKkk......',
		'.......kSKKKkkkCccwwwwwwwwwccCkkSKKKkk......',
		'.......kkkkkkkkkCCCcwwwwwcCCCkkkkkkkkk......',
		'........kkkkkkffkkkCCCCCCCkkkffkkkkkk.......',
		'...........kFFfffffkkkkkkkfffffFFk..........',
		'..........kGkkFFFFfffffffffFFFFkkk..........',
		'..........kGggkkkkFFFFFFFFFkkkkgfk..........',
		'......kk.kGkkkggggkkkkkkkkkgggkkkfk.........',
		'.....kcckkkGGGkkkggpgggggpgkkkggfkk.........',
		'....kCCkkkGgggfkgggpgggggpggkggggfkk........',
		'...kcck.kGgggfkggggpgggggpgggkggggfk........',
		'..kCCk.kkGgggfkggggpgggggpgggkggggfkk.......',
		'..kcck.kGgggfkgggggPgggggPggggkggggfk.......',
		'..kCCkkkkkggfkgggggkgggggkggggkfggkkkkk.....',
		'..kckwwwwwkfkggggggggggggggggggkfkwwwwwk....',
		'...kkwkwkwkkggggggggggggggggggggkkwkwkwk....',
		'....kpppppkggggggggggggggggggggggkpppppk....',
		'.....kkkkkggggggggggggggggggggggggkkkkk.....',
		'....kGggggggggggggggggggggggggggggggggfk....',
		'....kffffffffffffffffffffffffffffffffffk....',
		'...kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk...',
	],
};

/** djCat with the head one pixel lower, for a beat nod. Same size and alignment. 44×38. */
export const djCatNod: PixelArt = {
	rows: [
		'............................................',
		'............................................',
		'............................................',
		'..............k...............k.............',
		'.............kCk....kkkkk....kck............',
		'.............kcCkkkkSSSSSkkkkcck............',
		'.............kceCkSSkkkkkSSkceck............',
		'............kceeeCkkkkkkkkkceeeck...........',
		'............kceekkkCccCccCkkkeeck...........',
		'...........kkcekcccCccCccCccCkeckk..........',
		'..........kkkkkcccccccCccccccckkkkk.........',
		'........kkkkkkccccccccccccccccCkkkkkk.......',
		'.......kSSSSkkccccccccccccccccckSSSSkk......',
		'.......kSKKKkkCckkccccccccckkcCkSKKKkk......',
		'.......kSKKykkckcckccccccckcckckSKKKkk......',
		'.......kSKyykkccccccccwcccccccckSKKKkk......',
		'.......kSyyykkEEcccwwEEEwwcccEEkSKKokk......',
		'.......koyyykkccccwwwwkwwwwcccckSKKykk......',
		'.......koooykkCcccwwkkwkkwwcccCkSKKKkk......',
		'.......kSKKKkkkCccwwwwwwwwwccCkkSKKKkk......',
		'.......kkkkkkkfkCCCcwwwwwcCCCkfkkkkkkk......',
		'........kkkkkFffkkkCCCCCCCkkkffFkkkkk.......',
		'..........kGkkFFFFfkkkkkkkfFFFFkkk..........',
		'..........kGggkkkkFFFFFFFFFkkkkgfk..........',
		'......kk.kGkkkggggkkkkkkkkkgggkkkfk.........',
		'.....kcckkkGGGkkkggpgggggpgkkkggfkk.........',
		'....kCCkkkGgggfkgggpgggggpggkggggfkk........',
		'...kcck.kGgggfkggggpgggggpgggkggggfk........',
		'..kCCk.kkGgggfkggggpgggggpgggkggggfkk.......',
		'..kcck.kGgggfkgggggPgggggPggggkggggfk.......',
		'..kCCkkkkkggfkgggggkgggggkggggkfggkkkkk.....',
		'..kckwwwwwkfkggggggggggggggggggkfkwwwwwk....',
		'...kkwkwkwkkggggggggggggggggggggkkwkwkwk....',
		'....kpppppkggggggggggggggggggggggkpppppk....',
		'.....kkkkkggggggggggggggggggggggggkkkkk.....',
		'....kGggggggggggggggggggggggggggggggggfk....',
		'....kffffffffffffffffffffffffffffffffffk....',
		'...kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk...',
	],
};

/** A DJ desk with two turntables and a small mixer, front view. Drawn in front of djCat (see djCat for the offset). 68×16. */
export const djDeck: PixelArt = {
	rows: [
		'..kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk..',
		'..ksssssSSSkkkkkkkSSSssssssskoKyKgKbKEKksssssssSSSkkkkkkkSSSsssssk..',
		'.ksSSkkkKKKKKKKKKKKKKkkppSSSkKKKKKKKKKKkSSSSkkkKKKKKKKKKKKKKkkppSSk.',
		'.kskkSSSSKKKooyooKKKKppKkkSSkkKkKkKkKkKkSSkkSSSSKKKooyooKKKKppKkkSk.',
		'.kskKKkkkkkkooRookkkpkkKKkSSkpKwKpKwKpKkSSkKKkkkkkkooRookkkpkkKKkSk.',
		'.kskkKKKKKKKKKKKKKKKKKKKkkSSkkKkKkKkKkKkSSkkKKKKKKKKKKKKKKKKKKKkkSk.',
		'.ksSSkkkKKKKKKKKKKKKKkkkSSSSkKKKKKKKKKKkSSSSkkkKKKKKKKKKKKKKkkkSSSk.',
		'kSSSSSSSkkkkkkkkkkkkkSSSSSSSkKKKKKKKKKKkSSSSSSSkkkkkkkkkkkkkSSSSSSSk',
		'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk',
		'kSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSk',
		'kKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKkk',
		'kKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKkk',
		'kKKkKkKkKkKkKkKkKkKkKkKkKKKKKgKgKyKyKoKEKKKKkKkKkKkKkKkKkKkKkKkKkKkk',
		'kKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKkk',
		'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk',
		'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk',
	],
};

/** A wooden station name board on two posts, blank cream face with a red stripe; overlay real text if needed. 28×18. */
export const stationSign: PixelArt = {
	rows: [
		'kkkkkkkkkkkkkkkkkkkkkkkkkkkk',
		'klllllllllllllllllllllllllNk',
		'klpppppppppppppppppppppppPNk',
		'klpppppppppppppppppppppppPNk',
		'klpppppppppppppppppppppppPNk',
		'klpppppppppppppppppppppppPNk',
		'klpppppppppppppppppppppppPNk',
		'klpppppppppppppppppppppppPNk',
		'klrrrrrrrrrrrrrrrrrrrrrrrrNk',
		'klRRRRRRRRRRRRRRRRRRRRRRRRNk',
		'klPPPPPPPPPPPPPPPPPPPPPPPPNk',
		'kNNNNNNNNNNNNNNNNNNNNNNNNNNk',
		'kkkkkkkkkkkkkkkkkkkkkkkkkkkk',
		'.....kNk.............kNk....',
		'.....kNk.............kNk....',
		'.....kNk.............kNk....',
		'.....kNk.............kNk....',
		'.....kkk.............kkk....',
	],
};

/** A hanging station lantern, lit warm. 7×12. */
export const lantern: PixelArt = {
	rows: [
		'...k...',
		'..kSk..',
		'.kkkkk.',
		'knlnnNk',
		'kkkkkkk',
		'kywwyYk',
		'kywyyYk',
		'kyyyyYk',
		'kYyyYok',
		'kkkkkkk',
		'.kNNNk.',
		'..kkk..',
	],
};

/** A wooden station bench. 26×12. */
export const bench: PixelArt = {
	rows: [
		'kkkkkkkkkkkkkkkkkkkkkkkkkk',
		'kyllllllllllllllllllllllnk',
		'knnnnnnnnnnnnnnnnnnnnnnnNk',
		'kkkkkkkkkkkkkkkkkkkkkkkkkk',
		'..kNk................kNk..',
		'kkkkkkkkkkkkkkkkkkkkkkkkkk',
		'kylllllllllllllllllllllllk',
		'kllllllllllllllllllllllllk',
		'knnnnnnnnnnnnnnnnnnnnnnnNk',
		'kkkkkkkkkkkkkkkkkkkkkkkkkk',
		'..kNk................kNk..',
		'..kkk................kkk..',
	],
};

/** The sitting cat's tail swish, in order. */
export const catFrames = [catSit, catSitTail2, catSitTail3] as const;
