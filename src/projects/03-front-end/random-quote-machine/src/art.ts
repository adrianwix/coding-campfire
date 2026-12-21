import { gridArt } from '../../../../site/art/dataUrl';
import type { PixelArt } from '../../../../site/art/palette';

/** Pixel art for the postcard on the station counter, computed on the shared palette. */

const hash = (x: number, y: number) => ((x * 73856093) ^ (y * 19349663)) >>> 0;

/** Counter top: three planks per tile with staggered joints and a little grain. */
export const woodTile: PixelArt = gridArt(48, 18, (x, y) => {
	const plank = Math.floor(y / 6);
	const row = y % 6;
	const joint = (plank * 17 + 9) % 48;
	if (row === 5) return 'N';
	if (x === joint) return 'N';
	if (x === (joint + 1) % 48) return 'l';
	if (row === 0) return 'l';
	if ((row === 2 || row === 3) && hash(Math.floor(x / 3), y + plank * 7) % 9 === 0) return 'N';
	return 'n';
});

/** The airmail border, in pixel-stepped diagonal stripes. */
export const airmailTile: PixelArt = gridArt(16, 16, (x, y) => {
	const d = (x + y) % 16;
	if (d < 4) return 'r';
	if (d >= 8 && d < 12) return 'B';
	return 'w';
});

/** A perforated stamp: the mountain line with a little red train. */
export const stamp: PixelArt = gridArt(26, 30, (x, y) => {
	const W = 26;
	const H = 30;
	if (x === 0 || y === 0 || x === W - 1 || y === H - 1) return (x + y) % 2 === 0 ? 'w' : '.';
	if (x < 3 || y < 3 || x > W - 4 || y > H - 4) return 'w';
	if (x === 3 || y === 3 || x === W - 4 || y === H - 4) return 'k';
	// Picture: x 4..21, y 4..25.
	const sunD = Math.hypot(x - 8, y - 11);
	const peak = 8 + Math.abs(x - 15) * 1.15;
	if (y >= 23) return (x + y) % 3 === 0 ? 'f' : 'g';
	if (y === 22) return [6, 7, 13, 14].includes(x) ? 'k' : 'S';
	if (x >= 5 && x <= 17 && y >= 18 && y <= 21) {
		if (y === 18) return 'k';
		if (y === 19) return x === 17 ? 'y' : x % 2 === 0 ? 'y' : 'r';
		if (y === 20) return 'P';
		return x === 11 ? 'R' : 'r';
	}
	if (y >= 19) return x % 2 === 0 ? 'f' : 'g';
	if (y >= peak) return y < 11 ? 'w' : y - peak < 1 && x < 15 ? 'E' : 'v';
	if (sunD <= 2.6) return 'y';
	if (y < 8) return 'E';
	if (y < 12) return 'e';
	return 'P';
});

/** A worn circular postmark, two rings. */
export const postmark: PixelArt = gridArt(28, 28, (x, y) => {
	const d = Math.hypot(x - 13.5, y - 13.5);
	const worn = hash(x, y) % 6 === 0;
	if (d >= 11.6 && d <= 13.2) return worn ? '.' : 'K';
	if (d >= 8.6 && d <= 9.5 && (x + y) % 2 === 0) return worn ? '.' : 'K';
	// The bars across the middle.
	if (Math.abs(y - 13.5) <= 0.6 && d < 8 && x % 2 === 0) return 'K';
	return '.';
});

/** Wavy cancellation lines to the left of the postmark. */
export const cancelLines: PixelArt = gridArt(40, 14, (x, y) => {
	for (const base of [2, 6, 10]) {
		const wave = Math.round(base + Math.sin(x / 3.2) * 1.4);
		if (y === wave && hash(x, base) % 7 !== 0) return 'K';
	}
	return '.';
});
