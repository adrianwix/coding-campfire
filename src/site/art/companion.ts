import { catFrames, catSitBlink } from './characters';
import type { PixelArt } from './palette';
import {
	tigerLounge,
	tigerLoungeBlink,
	tigerLoungeEar,
	tigerLoungeTail2,
	tigerLoungeTail3,
	tigerSit,
	tigerSitBlink,
	tigerSitEar,
	tigerSitTail2,
	tigerSitTail3,
} from './tiger';

/*
 * Who keeps the hero's campfire company. The sitting tiger ships; the ginger cat (still the station
 * cat everywhere else on the site) and the lounging tiger are the alternatives. Switch the scene with
 * `CAMP_COMPANION`; in development, `?companion=cat` (or `tiger-lounging`, `tiger-sitting`) on the
 * index overrides it for side-by-side looks.
 */

export type CompanionId = 'cat' | 'tiger-lounging' | 'tiger-sitting';

export const CAMP_COMPANION: CompanionId = 'tiger-sitting';

export interface Companion {
	/** Idle frames, all one size; `sequence` indexes them. */
	frames: readonly PixelArt[];
	/** One entry per animation step (every other fire tick, 240 ms). */
	sequence: readonly number[];
	/** Left edge, in art pixels right of the fire's centre. */
	dx: number;
	/** Rows below the camp's ground line the feet stand on: more is nearer the viewer. */
	dy: number;
	/** Columns the camp needs past the platform: [narrow scenes, wide scenes]. */
	campWidth: readonly [number, number];
	/** Columns from the camp's left edge to the tent. */
	tentX: number;
	/** How the scene's description names it. */
	label: string;
}

// Each idle loop is 24 steps (5.8 s): a tail flick, a long rest, one blink and, for the tigers, an ear
// twitch. Relaxed, never twitchy.
export const companions: Record<CompanionId, Companion> = {
	cat: {
		frames: [...catFrames, catSitBlink],
		sequence: [0, 1, 2, 1, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 1, 2, 1, 0, 0, 0, 0, 0, 0, 0],
		dx: 11,
		dy: 0,
		campWidth: [64, 104],
		tentX: 72,
		label: 'a ginger cat sits by a campfire, between a log and a tent',
	},
	'tiger-sitting': {
		frames: [tigerSit, tigerSitTail2, tigerSitTail3, tigerSitBlink, tigerSitEar],
		sequence: [0, 1, 2, 1, 0, 0, 0, 0, 3, 0, 0, 0, 0, 4, 0, 0, 0, 0, 1, 2, 1, 0, 0, 0],
		dx: 11,
		dy: 0,
		campWidth: [74, 108],
		tentX: 76,
		label: 'a young tiger sits by a campfire, between a log and a tent',
	},
	'tiger-lounging': {
		frames: [tigerLounge, tigerLoungeTail2, tigerLoungeTail3, tigerLoungeBlink, tigerLoungeEar],
		sequence: [0, 1, 2, 1, 0, 0, 0, 0, 3, 0, 0, 0, 0, 4, 0, 0, 0, 0, 1, 2, 1, 0, 0, 0],
		dx: 12,
		dy: 2,
		campWidth: [90, 126],
		tentX: 94,
		label: 'a tiger lounges by a campfire, between a log and a tent',
	},
};

function pick(): CompanionId {
	if (import.meta.env.DEV && typeof location !== 'undefined') {
		const asked = new URLSearchParams(location.search).get('companion');
		if (asked && asked in companions) return asked as CompanionId;
	}
	return CAMP_COMPANION;
}

export const companion: Companion = companions[pick()];
