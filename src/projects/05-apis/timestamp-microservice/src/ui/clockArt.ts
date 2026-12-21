import { gridArt } from '../../../../../site/art/dataUrl';
import type { PixelArt } from '../../../../../site/art/palette';

const SIZE = 41;
const C = 20;
const TOP = 6; // rows of bracket above the face

/** Marks the pixels of a hand from the centre at `angle` (radians, 0 = 12 o'clock). */
function hand(set: Set<string>, angle: number, length: number, thick: boolean) {
	for (let t = 0; t <= length; t += 0.25) {
		const x = Math.round(C + t * Math.sin(angle));
		const y = Math.round(C - t * Math.cos(angle));
		set.add(`${x},${y}`);
		if (thick && t < length - 1) {
			set.add(`${x + 1},${y}`);
			set.add(`${x},${y + 1}`);
		}
	}
}

/**
 * The platform clock as pixel art: a red-rimmed face on a wall bracket with twelve hour marks and two
 * hands. `minutes` is minutes past midnight (0–1439), or null for an invalid date (no hands).
 */
export function clockArt(minutes: number | null): PixelArt {
	const minute = new Set<string>();
	const hour = new Set<string>();
	if (minutes !== null) {
		const m = minutes % 60;
		const h = (minutes / 60) % 12;
		hand(minute, (m / 60) * Math.PI * 2, 14, false);
		hand(hour, (h / 12) * Math.PI * 2, 9, true);
	}
	return gridArt(SIZE, SIZE + TOP, (x, yy) => {
		// The bracket: a wooden arm and a short iron stem down to the rim.
		if (yy < TOP) {
			if (yy < 2) return x >= 12 && x <= 28 ? (yy === 0 ? 'k' : 'N') : '.';
			if (yy === 2) return x >= 12 && x <= 28 ? 'k' : '.';
			return x >= 19 && x <= 21 ? (x === 20 ? 'K' : 'k') : '.';
		}
		const y = yy - TOP;
		const d = Math.hypot(x - C, y - C);
		if (d > 20.4) return '.';
		if (d > 19) return 'k';
		if (d > 17.2) return x + y < 34 ? 'o' : 'r';
		if (d > 16.2) return 'k';
		if (x === C && y === C) return 'y';
		if (minute.has(`${x},${y}`)) return 'k';
		if (hour.has(`${x},${y}`)) return 'r';
		// Hour marks: a short tick for each hour, longer at 12, 3, 6 and 9.
		for (let i = 0; i < 12; i++) {
			const a = (i / 12) * Math.PI * 2;
			const long = i % 3 === 0;
			for (let t = long ? 12.6 : 13.8; t <= 15.4; t += 0.3) {
				if (Math.round(C + t * Math.sin(a)) === x && Math.round(C - t * Math.cos(a)) === y) return 'k';
			}
		}
		return 'p';
	});
}
