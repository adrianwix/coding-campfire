import { fireLogs, flameFrames, logSeat, tent } from './characters';
import { companion } from './companion';
import { conifer, firelight, px, rng, scene, type SceneLayout } from './landscape';
import { fireGlow, firelit, glowAt, ringAt, type Glow } from './night';
import { palette, type PaletteKey, type PixelArt } from './palette';
import { paint } from './pixels';

/*
 * The camp beside the station: a knoll past the platform's end with a log, a campfire and a tent, and
 * the firelight on everything near it. The light is painted, pixel by pixel: each colour within reach of
 * the fire is swapped for its lit twin from `firelight`, with an ordered dither where one ring of light
 * gives way to the next.
 */

const size = (art: PixelArt) => ({ w: Math.max(...art.rows.map(r => r.length)), h: art.rows.length });

/** Columns the camp needs to the right of the platform: room for the tent on wider scenes. */
export function campWidth(sceneW: number): number {
	return companion.campWidth[sceneW < 240 ? 0 : 1];
}

export interface CampLayout {
	/** First column of the camp, just past the platform. */
	x: number;
	/** Top row of the camp's ground; props stand on it. */
	groundY: number;
	/** Centre column of the fire. */
	fireX: number;
	/** Centre of the firelight. */
	lightY: number;
	logX: number;
	/** Left edge of the fire's companion, and the row its feet stand on. */
	companionX: number;
	companionY: number;
	tentX: number | null;
}

export function layoutCamp(layout: SceneLayout): CampLayout {
	const x = layout.platformEnd;
	const groundY = layout.platformY + 4;
	const tentX = x + companion.tentX;
	const fireX = x + 35;
	return {
		x,
		groundY,
		fireX,
		lightY: groundY - 8,
		logX: x + 3,
		companionX: fireX + companion.dx,
		companionY: groundY + companion.dy,
		tentX: tentX + size(tent).w <= layout.w + 2 ? tentX : null,
	};
}

/** The knoll, the bare earth round the fire, the log and the tent: the camp's static, unlit layer. */
export function paintCamp(ctx: CanvasRenderingContext2D, layout: SceneLayout, camp: CampLayout): void {
	const { w, h } = layout;
	const { x, groundY } = camp;
	const r = rng(11);
	// A stand of firs behind the camp: a dark backdrop for the flames, lit low down by them.
	for (let cx = x + 3; cx < w + 4; cx += 5 + Math.floor(r() * 4)) {
		conifer(ctx, cx, groundY + 2, 16 + Math.floor(r() * 10), scene.tree, scene.treeLit);
	}
	px(ctx, scene.grassDark, x, groundY, w - x, h - groundY);
	px(ctx, scene.grass, x, groundY, w - x, 2);
	for (let cx = x; cx < w; cx++) {
		if (r() < 0.45) px(ctx, scene.grassLit, cx, groundY - (r() < 0.4 ? 1 : 0));
		if (r() < 0.3) px(ctx, scene.grass, cx, groundY + 2 + Math.floor(r() * (h - groundY - 3)));
		if (r() < 0.08) px(ctx, [scene.flowerY, scene.flowerP][Math.floor(r() * 2)], cx, groundY + 4 + Math.floor(r() * (h - groundY - 5)));
	}
	// Trodden earth round the fire, wider than it is deep.
	for (let dy = 0; dy < 4; dy++) {
		const half = 16 - dy * 3;
		px(ctx, scene.soil, camp.fireX - half, groundY + dy, half * 2 + 1, 1);
		if (dy === 0) for (let dx = -half; dx <= half; dx += 3) px(ctx, scene.soilLit, camp.fireX + dx, groundY);
	}
	const log = size(logSeat);
	paint(ctx, logSeat, camp.logX, groundY - log.h + 1);
	if (camp.tentX !== null) paint(ctx, tent, camp.tentX, groundY - size(tent).h + 1);
	const logs = size(fireLogs);
	paint(ctx, fireLogs, camp.fireX - 10, groundY - logs.h + 1);
}

// The light breathes with the flames: a step wider on tall frames, a step in on low ones.
const FLICKER = [1, 0, 1, -1, 0, 1, -1, 0] as const;
const REACH_X = 40;
const REACH_Y = 22;

/** 0 = unlit, 1 = soft light, 2 = close to the flames. */
function lightLevel(x: number, y: number, camp: CampLayout, flick: number): 0 | 1 | 2 {
	const dx = (x - camp.fireX) / (REACH_X + flick * 2);
	const dy = (y - camp.lightY) / (REACH_Y + flick);
	const d = Math.sqrt(dx * dx + dy * dy);
	const checker = (x + y) % 2 === 0;
	if (d < 0.42) return 2;
	if (d < 0.52) return checker ? 2 : 1;
	if (d < 0.86) return 1;
	if (d < 1) return checker ? 1 : 0;
	return 0;
}

function lit(color: string, level: 0 | 1 | 2): string {
	if (level === 0) return color;
	return firelight[color]?.[level - 1] ?? color;
}

/** How the camp is lit: by day the fire warms the colours near it; at night it is the only warm light. */
export interface CampLight {
	/** Half the width and height of the fire's reach, in art pixels. */
	reachX: number;
	reachY: number;
	/** What a day colour at (x, y) becomes in flicker step `flick`; `soft` keeps the companion's stripes legible. */
	colorAt(day: string, x: number, y: number, flick: number, soft?: boolean): string;
	/** How many embers rise at once. */
	embers: number;
	/** How much longer (ticks) an ember lives, and so how much higher it climbs. */
	emberLife: number;
	/** Pixels the fire does not change: what makes its own light, and what is too far away to catch it. */
	keep?: (day: string, x: number, y: number) => boolean;
}

export function dayLight(camp: CampLayout): CampLight {
	return {
		reachX: REACH_X + 2,
		reachY: REACH_Y + 1,
		colorAt: (day, x, y, flick, soft) => lit(day, Math.min(soft ? 1 : 2, lightLevel(x, y, camp, flick)) as 0 | 1 | 2),
		embers: 5,
		emberLife: 0,
	};
}

/** The camp at night, under the moon: `others` are the scene's other lamps, which the fire's light adds to. */
export function nightLight(camp: CampLayout, others: readonly Glow[] = [], keep?: CampLight['keep']): CampLight {
	return {
		keep,
		reachX: 72,
		reachY: 33,
		colorAt: (day, x, y, flick, soft) => {
			const ring = ringAt(fireGlow(camp.fireX, camp.lightY, flick), x, y);
			return firelit(day, soft ? Math.min(2, ring) : ring, glowAt(others, x, y));
		},
		embers: EMBERS.length,
		emberLife: 14,
	};
}

const hex = (data: Uint8ClampedArray, i: number) =>
	`#${((1 << 24) | (data[i] << 16) | (data[i + 1] << 8) | data[i + 2]).toString(16).slice(1).toUpperCase()}`;

export interface Firelight {
	x: number;
	y: number;
	/** The lit pixels of the land for each flicker step, keyed by step; unlit pixels are transparent. */
	frames: Map<number, ImageData>;
}

/**
 * Paints the firelight onto the land once per flicker step, reading the land canvas's own (day) pixels,
 * so every frame after that is a single `putImageData`.
 */
export function bakeFirelight(land: CanvasRenderingContext2D, layout: SceneLayout, camp: CampLayout, light: CampLight): Firelight {
	const x0 = Math.max(0, camp.fireX - light.reachX - 1);
	const y0 = Math.max(0, camp.lightY - light.reachY - 1);
	const x1 = Math.min(layout.w, camp.fireX + light.reachX + 1);
	const y1 = Math.min(layout.h, camp.lightY + light.reachY + 1);
	const base = land.getImageData(x0, y0, x1 - x0, y1 - y0);
	const frames = new Map<number, ImageData>();
	for (const flick of new Set(FLICKER)) {
		const out = new ImageData(base.width, base.height);
		for (let y = 0; y < base.height; y++) {
			for (let x = 0; x < base.width; x++) {
				const i = (y * base.width + x) * 4;
				if (base.data[i + 3] === 0) continue;
				const from = hex(base.data, i);
				if (light.keep?.(from, x0 + x, y0 + y)) continue;
				const to = light.colorAt(from, x0 + x, y0 + y, flick);
				if (to === from) continue;
				out.data[i] = parseInt(to.slice(1, 3), 16);
				out.data[i + 1] = parseInt(to.slice(3, 5), 16);
				out.data[i + 2] = parseInt(to.slice(5, 7), 16);
				out.data[i + 3] = 255;
			}
		}
		frames.set(flick, out);
	}
	return { x: x0, y: y0, frames };
}

/** Pixel art through the firelight. */
function paintLit(ctx: CanvasRenderingContext2D, art: PixelArt, x0: number, y0: number, light: CampLight, flick: number, soft = false): void {
	art.rows.forEach((row, y) => {
		for (let x = 0; x < row.length; x++) {
			const key = row[x];
			if (key === '.' || key === ' ') continue;
			ctx.fillStyle = light.colorAt(palette[key as PaletteKey], x0 + x, y0 + y, flick, soft);
			ctx.fillRect(x0 + x, y0 + y, 1, 1);
		}
	});
}

// Embers: each rises from the flames on its own column and phase, yellow, then orange, then red, then gone.
// The last three rise only at night, when the sky is dark enough to show them.
const EMBERS = [
	{ phase: 0, drift: -1, life: 22 },
	{ phase: 7, drift: 1, life: 26 },
	{ phase: 13, drift: 0, life: 18 },
	{ phase: 19, drift: 2, life: 24 },
	{ phase: 29, drift: -2, life: 20 },
	{ phase: 4, drift: 3, life: 28 },
	{ phase: 23, drift: -3, life: 25 },
	{ phase: 35, drift: 1, life: 30 },
];
const EMBER_COLOURS = [palette.y, palette.y, palette.o, palette.o, palette.o, palette.r] as const;

/**
 * One frame of the camp's moving layer: the firelight, the flames, the logs in front of them, the
 * companion (lit by the fire) and the embers. `tick` advances every 120 ms; the camp is a still, lit frame at 0.
 */
export function paintFireFrame(
	ctx: CanvasRenderingContext2D,
	layout: SceneLayout,
	camp: CampLayout,
	baked: Firelight,
	light: CampLight,
	tick: number,
	sprite: PixelArt,
): void {
	const step = tick % FLICKER.length;
	const flick = FLICKER[step];
	ctx.clearRect(0, 0, layout.w, layout.h);
	ctx.putImageData(baked.frames.get(flick)!, baked.x, baked.y);

	const flames = flameFrames[step];
	const logs = size(fireLogs);
	const logsY = camp.groundY - logs.h + 1;
	paint(ctx, flames, camp.fireX - 7, logsY - size(flames).h + 4);
	paintLit(ctx, fireLogs, camp.fireX - 10, logsY, light, flick);

	// Softly lit, so its stripes and outline still read.
	paintLit(ctx, sprite, camp.companionX, camp.companionY - size(sprite).h + 1, light, flick, true);

	const top = logsY - 16;
	for (const ember of EMBERS.slice(0, light.embers)) {
		const e = { ...ember, life: ember.life + light.emberLife };
		const age = (tick + e.phase) % (e.life + 6);
		if (age >= e.life) continue;
		const rise = Math.floor(age * 1.1);
		// A slow sideways wander, one pixel at a time.
		const sway = Math.round(Math.sin((age + e.phase) / 3) * 0.8) + Math.round((age / e.life) * e.drift * 2);
		const colour = EMBER_COLOURS[Math.min(EMBER_COLOURS.length - 1, Math.floor((age / e.life) * EMBER_COLOURS.length))];
		px(ctx, colour, camp.fireX + e.drift + sway, top - rise);
	}
}
