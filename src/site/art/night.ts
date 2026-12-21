import { firelight, night, paintSky, px, rng, scene, type SceneLayout } from './landscape';

/*
 * The hero after dark. Night is a relighting, not a second set of art: the land, the train, the station
 * and the camp are painted in their day colours, then every pixel is lit again by the moon (cool, dim) and,
 * near the lantern or the fire, by their warm light too. A day colour stands in for the surface's own
 * colour, so the red train turns a dark plum and the cream tent a moonlit blue, and both turn gold again
 * where the fire reaches them. Light falls off in rings with an ordered dither between them, as in the day.
 */

type RGB = readonly [number, number, number];

const channelCache = new Map<string, RGB>();
function channels(hex: string): RGB {
	let hit = channelCache.get(hex);
	if (!hit) {
		const n = parseInt(hex.slice(1, 7), 16);
		hit = [n >> 16, (n >> 8) & 255, n & 255];
		channelCache.set(hex, hit);
	}
	return hit;
}
const NONE: RGB = [0, 0, 0];
const MOON = channels(night.moonlight);
const AMBIENT = channels(night.ambient);
export const FIRE: readonly RGB[] = night.fire.map(channels);
const LAMP: readonly RGB[] = night.lamp.map(channels);

/** A day colour under the moon, plus any warm `light`. */
export function relight(day: RGB, light: RGB = NONE): RGB {
	return [0, 1, 2].map(i => Math.min(255, Math.round((day[i] * (MOON[i] + light[i])) / 255 + AMBIENT[i]))) as unknown as RGB;
}

const hexOf = (c: RGB) => `#${((1 << 24) | (c[0] << 16) | (c[1] << 8) | c[2]).toString(16).slice(1).toUpperCase()}`;

const shadeCache = new Map<string, string>();
/** A day colour (hex) under the moon, plus any warm light; cached, since the palette is small. */
export function relightHex(day: string, light: RGB = NONE): string {
	const key = `${day}|${light.join(',')}`;
	let hit = shadeCache.get(key);
	if (!hit) {
		hit = hexOf(relight(channels(day), light));
		shadeCache.set(key, hit);
	}
	return hit;
}

/** A warm light: an ellipse of rings, `tints` from the outermost ring in, each cut a fraction of the reach. */
export interface Glow {
	x: number;
	y: number;
	rx: number;
	ry: number;
	tints: readonly RGB[];
	cuts: readonly number[];
}

/** Which ring of `glow` (x, y) is in, 0 outside: a checkerboard where one ring gives way to the next. */
export function ringAt(glow: Glow, x: number, y: number): number {
	const dx = (x - glow.x) / glow.rx;
	const dy = (y - glow.y) / glow.ry;
	const d = Math.sqrt(dx * dx + dy * dy);
	const checker = (x + y) % 2 === 0;
	let level = 0;
	for (const cut of glow.cuts) {
		if (d < cut - 0.05) level++;
		else if (d < cut + 0.05 && checker) level++;
	}
	return level;
}

/** The lamps' light at (x, y), ring by ring. */
export function glowAt(glows: readonly Glow[], x: number, y: number): RGB {
	let r = 0;
	let g = 0;
	let b = 0;
	for (const glow of glows) {
		const level = ringAt(glow, x, y);
		if (level === 0) continue;
		const t = glow.tints[level - 1];
		r += t[0];
		g += t[1];
		b += t[2];
	}
	return [Math.min(255, r), Math.min(255, g), Math.min(255, b)];
}

// How far each ring of firelight carries a colour from moonlit towards its day firelight.
const FIRE_STRENGTH = [0.4, 0.65, 0.88, 1] as const;

const fireCache = new Map<string, string>();
/**
 * A day colour in ring `level` of the fire, over a base of moon and lamplight. Colours the day's
 * `firelight` table knows (grass, earth, stone, wood, the cat and the tiger) are drawn towards their lit twin there, so
 * night and day firelight are the same gold; anything else is lit by the fire's own colour.
 */
export function firelit(day: string, level: number, lamp: RGB = NONE): string {
	const base = relightHex(day, lamp);
	if (level === 0) return base;
	const key = `${day}|${level}|${lamp.join(',')}`;
	let hit = fireCache.get(key);
	if (!hit) {
		const twin = firelight[day];
		const target = channels(twin ? twin[level >= 3 ? 1 : 0] : relightHex(day, FIRE[level - 1]));
		const from = channels(base);
		const t = FIRE_STRENGTH[level - 1];
		hit = hexOf([0, 1, 2].map(i => Math.round(from[i] + (target[i] - from[i]) * t)) as unknown as RGB);
		fireCache.set(key, hit);
	}
	return hit;
}

/** The fire's light for one flicker step: wider than by day, since nothing else is lit. */
export function fireGlow(x: number, y: number, flick: number): Glow {
	return { x, y, rx: 58 + flick * 3, ry: 30 + flick, tints: FIRE, cuts: [1, 0.7, 0.42, 0.2] };
}

export function lampGlow(x: number, y: number): Glow {
	return { x, y, rx: 15, ry: 13, tints: LAMP, cuts: [1, 0.5] };
}

export interface Rect {
	x: number;
	y: number;
	w: number;
	h: number;
}

/** Pixels that make their own light (window glass, the lantern) and keep their day colour. */
export interface Lit extends Rect {
	colors: ReadonlySet<string>;
}

/**
 * Relights the whole land canvas for the night, once per paint. Reads the day pixels, writes the night
 * ones; the pixels inside a `Lit` rectangle in one of its colours are left as they are.
 */
/** True for a pixel that makes its own light. */
export function isLit(lit: readonly Lit[], day: string, x: number, y: number): boolean {
	return lit.some(l => x >= l.x && x < l.x + l.w && y >= l.y && y < l.y + l.h && l.colors.has(day));
}

/** The far mountains, their snow and the mist: too far off for a lamp or the fire to reach. */
export const distant: ReadonlySet<string> = new Set([scene.far, scene.farLit, scene.snow, scene.mid, scene.midLit, scene.mist]);

export function relightCanvas(ctx: CanvasRenderingContext2D, w: number, h: number, glows: readonly Glow[], lit: readonly Lit[]): void {
	const image = ctx.getImageData(0, 0, w, h);
	const data = image.data;
	for (let y = 0; y < h; y++) {
		for (let x = 0; x < w; x++) {
			const i = (y * w + x) * 4;
			if (data[i + 3] === 0) continue;
			const day: RGB = [data[i], data[i + 1], data[i + 2]];
			const hex = hexOf(day);
			if (isLit(lit, hex, x, y)) continue;
			const out = relight(day, distant.has(hex) ? NONE : glowAt(glows, x, y));
			data[i] = out[0];
			data[i + 1] = out[1];
			data[i + 2] = out[2];
		}
	}
	ctx.putImageData(image, 0, 0);
}

/** The night sky: deep blue bands, a field of stars and a full moon with a dithered halo. */
export function paintNightSky(ctx: CanvasRenderingContext2D, layout: SceneLayout): void {
	const { w, railY } = layout;
	const horizon = railY - 20;
	paintSky(ctx, layout, { bands: night.skyBands, noSun: true });
	const r = rng(29);
	const count = Math.round((w * horizon) / 150);
	for (let i = 0; i < count; i++) {
		const x = Math.floor(r() * w);
		// Thicker overhead, thinning towards the horizon's glow.
		const y = Math.floor(r() ** 1.6 * (horizon - 6));
		px(ctx, r() < 0.3 ? night.star : night.starDim, x, y);
	}
	const { x: mx, y: my } = moonAt(layout);
	for (let y = -8; y <= 8; y++) {
		for (let x = -8; x <= 8; x++) {
			const d = Math.sqrt(x * x + y * y);
			if (d <= 4.6) px(ctx, night.moon, mx + x, my + y);
			else if (d <= 7 && (x + y) % 2 === 0) px(ctx, night.moonHalo, mx + x, my + y);
		}
	}
	// Seas on the moon's face, lower right, away from the light.
	for (const [x, y, n] of [[1, -2, 2], [-2, 1, 1], [1, 2, 2], [2, 0, 1]] as const) px(ctx, night.moonShade, mx + x, my + y, n, 1);
}

/** High in the sky, right of the hero title and clear of the mountains. */
export function moonAt(layout: SceneLayout): { x: number; y: number } {
	return { x: Math.round(layout.w * (layout.w < 240 ? 0.42 : 0.56)), y: Math.max(9, Math.round((layout.railY - 20) * 0.2)) };
}

/** A few stars that twinkle: brighter, then a cross of light, then back. Seeded, so they never move. */
export function twinkleStars(layout: SceneLayout, land: CanvasRenderingContext2D): { x: number; y: number; phase: number }[] {
	const { w, railY } = layout;
	const horizon = railY - 20;
	const r = rng(41);
	const stars: { x: number; y: number; phase: number }[] = [];
	const moon = moonAt(layout);
	for (let tries = 0; stars.length < Math.max(4, Math.round(w / 60)) && tries < 200; tries++) {
		const x = 2 + Math.floor(r() * (w - 4));
		const y = 2 + Math.floor(r() * (horizon * 0.55));
		if (Math.abs(x - moon.x) < 12 && Math.abs(y - moon.y) < 12) continue;
		// Only where the sky shows: never in front of a mountain.
		if (land.getImageData(x - 1, y - 1, 3, 3).data.some((v, i) => i % 4 === 3 && v > 0)) continue;
		stars.push({ x, y, phase: Math.floor(r() * 40) });
	}
	return stars;
}

const TWINKLE = [0, 0, 0, 1, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -1, -1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

/** One frame of the twinkling stars; at tick 0 (paused or reduced motion) each shows its resting state. */
export function paintTwinkles(ctx: CanvasRenderingContext2D, layout: SceneLayout, stars: readonly { x: number; y: number; phase: number }[], tick: number): void {
	ctx.clearRect(0, 0, layout.w, layout.h);
	for (const s of stars) {
		const step = tick === 0 ? 0 : TWINKLE[(tick + s.phase) % TWINKLE.length];
		if (step === -1) px(ctx, night.starDim, s.x, s.y);
		else px(ctx, step === 0 ? night.star : night.starBright, s.x, s.y);
		// A cross of light: dim arms on the way up, bright arms with dim tips at the peak.
		for (let arm = 1; arm <= step; arm++) {
			const color = step === 2 && arm === 1 ? night.star : night.starDim;
			px(ctx, color, s.x - arm, s.y);
			px(ctx, color, s.x + arm, s.y);
			px(ctx, color, s.x, s.y - arm);
			px(ctx, color, s.x, s.y + arm);
		}
	}
}
