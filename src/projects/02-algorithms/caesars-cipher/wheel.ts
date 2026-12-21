import { gridArt } from '../../../site/art/dataUrl';

/** Size of the cipher wheel art in art pixels; letters are laid out in the same units. */
export const WHEEL = 80;
const C = (WHEEL - 1) / 2;
export const OUTER_R = 34; // radius of the outer (plain) letters
export const INNER_R = 23.5; // radius of the inner (shifted) letters

/**
 * The signal-box cipher wheel: a brass outer ring, a paler inner ring and a dark wooden hub, each with
 * an ink rule, and 26 ink ticks between the letter places. Computed on the shared palette.
 */
export const wheelArt = gridArt(WHEEL, WHEEL, (x, y) => {
	const dx = x - C;
	const dy = y - C;
	const r = Math.hypot(dx, dy);
	if (r > 39.6) return '.';
	if (r > 38.4) return 'k';
	const angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90 + 360 / 52; // ticks sit between letters
	const onTick = Math.abs(((angle % (360 / 26)) + 360 / 26) % (360 / 26)) < 360 / 26 / 9;
	if (r > 29.4) {
		if (onTick && r < 37.6) return 'Y';
		return r > 37.4 ? 'Y' : dy < -6 && dx < 0 && r > 36.2 ? 'w' : 'y';
	}
	if (r > 28.2) return 'k';
	if (r > 18.6) {
		if (onTick) return 'l';
		return 'P';
	}
	if (r > 17.4) return 'k';
	if (r > 6.6) return r < 8 ? 'N' : (x + y) % 7 === 0 ? 'N' : 'n';
	if (r > 5.4) return 'k';
	return r < 2 ? 'k' : 'Y';
});
