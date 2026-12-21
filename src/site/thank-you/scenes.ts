import { palette, type PaletteKey } from '../art/palette';
import { dusk, rng, scene } from '../art/landscape';
import { catFrames, catSitBlink, catSleep } from '../art/characters';
import { paint } from '../art/pixels';

/*
 * The thank-you note's vignettes: five small rooms and skies painted in code, one per part of the story,
 * at 1 canvas pixel per art pixel (CSS scales them by a whole number). Every colour is a palette key or a
 * `scene`/`dusk` colour. Each painter redraws the whole picture for a frame number, so a still picture is
 * just frame 0; frames only advance while the vignette is on screen and scenery may move.
 */

type Ctx = CanvasRenderingContext2D;

/** Art size of every vignette. */
export const VIGNETTE_W = 160;
export const VIGNETTE_H = 100;
/** Frames in one loop; each vignette steps through them at its own pace. */
export const LOOP = 24;

const k = (key: PaletteKey) => palette[key];

function rect(ctx: Ctx, color: string, x: number, y: number, w = 1, h = 1) {
	ctx.fillStyle = color;
	ctx.fillRect(x, y, w, h);
}

/** Every other pixel of a rectangle, offset by `phase`: a hard 16-bit gradient step. */
function dither(ctx: Ctx, color: string, x: number, y: number, w: number, h: number, phase = 0) {
	ctx.fillStyle = color;
	for (let j = 0; j < h; j++) for (let i = (j + phase) % 2; i < w; i += 2) ctx.fillRect(x + i, y + j, 1, 1);
}

function ellipse(ctx: Ctx, color: string, cx: number, cy: number, rx: number, ry: number) {
	ctx.fillStyle = color;
	for (let y = -ry; y <= ry; y++) {
		const half = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry + 0.5))));
		ctx.fillRect(cx - half, cy + y, half * 2 + 1, 1);
	}
}

/** A disc of dithered pixels between radius `inner` and `outer`: candle and fire light on a dark wall. */
function glow(ctx: Ctx, color: string, cx: number, cy: number, outer: number, inner = 0, squash = 1) {
	ctx.fillStyle = color;
	for (let y = -outer; y <= outer; y++) {
		for (let x = -outer; x <= outer; x++) {
			const d = Math.sqrt(x * x + (y * y) / (squash * squash));
			if (d > outer || d < inner) continue;
			if (d > (outer + inner) / 2 ? (x + y) % 2 === 0 : true) ctx.fillRect(cx + x, cy + y, 1, 1);
		}
	}
}

function line(ctx: Ctx, color: string, x0: number, y0: number, x1: number, y1: number, every = 1) {
	ctx.fillStyle = color;
	const dx = Math.abs(x1 - x0);
	const dy = -Math.abs(y1 - y0);
	const sx = x0 < x1 ? 1 : -1;
	const sy = y0 < y1 ? 1 : -1;
	let err = dx + dy;
	let n = 0;
	for (;;) {
		if (n++ % every === 0) ctx.fillRect(x0, y0, 1, 1);
		if (x0 === x1 && y0 === y1) break;
		const e2 = 2 * err;
		if (e2 >= dy) {
			err += dy;
			x0 += sx;
		}
		if (e2 <= dx) {
			err += dx;
			y0 += sy;
		}
	}
}

/** A night sky: ink above, the first dusk band dithered in near the horizon, and seeded stars. */
function nightSky(ctx: Ctx, w: number, horizon: number, seed: number, frame: number, count = 28) {
	rect(ctx, k('k'), 0, 0, w, horizon);
	const low = Math.round(horizon * 0.55);
	dither(ctx, dusk.skyBands[0], 0, low, w, 4);
	rect(ctx, dusk.skyBands[0], 0, low + 4, w, horizon - low - 4);
	dither(ctx, dusk.skyBands[1], 0, horizon - 6, w, 2);
	rect(ctx, dusk.skyBands[1], 0, horizon - 4, w, 4);
	const r = rng(seed);
	for (let i = 0; i < count; i++) {
		const x = Math.floor(r() * w);
		const y = Math.floor(r() * (horizon - 10));
		// A few stars twinkle off for one frame in turn.
		if (i % 7 === 0 && (frame + i) % 6 === 0) continue;
		rect(ctx, i % 5 === 0 ? k('w') : dusk.star, x, y);
		if (i % 9 === 0) {
			rect(ctx, dusk.star, x - 1, y);
			rect(ctx, dusk.star, x + 1, y);
			rect(ctx, dusk.star, x, y - 1);
			rect(ctx, dusk.star, x, y + 1);
		}
	}
}

interface PersonColors {
	hair: string;
	hairLit: string;
	skin: string;
	shirt: string;
	shirtLit: string;
}

/**
 * A person seen from behind, head and shoulders, as if we look over their shoulder at the screen. Light
 * comes from the right (the screen, the candle). `x` is the centre of the head, `y` its top.
 */
function personBack(ctx: Ctx, x: number, y: number, c: PersonColors, headphones = false, bottom = VIGNETTE_H) {
	// Shoulders and back: an ink outline, then the shirt, widening from the neck.
	const neckY = y + 15;
	for (let row = 0; neckY + row < bottom; row++) {
		const half = Math.min(14, 4 + row * 3);
		rect(ctx, k('k'), x - half - 1, neckY + row, half * 2 + 3, 1);
		rect(ctx, c.shirt, x - half, neckY + row, half * 2 + 1, 1);
		if (row > 0) rect(ctx, c.shirtLit, x + half - 2, neckY + row, 2, 1);
	}
	// Collar and shoulder blade shading.
	rect(ctx, k('k'), x - 3, neckY, 7, 1);
	rect(ctx, c.shirtLit, x + 5, neckY + 6, 1, 6);
	// Neck.
	rect(ctx, c.skin, x - 2, neckY - 2, 5, 3);
	// Head: outline, hair, the lit side and the ears.
	ellipse(ctx, k('k'), x, y + 7, 7, 8);
	ellipse(ctx, c.hair, x, y + 7, 6, 7);
	for (let i = 0; i < 9; i++) rect(ctx, c.hairLit, x + 3 + (i > 5 ? 1 : 0) - (i < 2 ? 1 : 0), y + 2 + i, 1, 1);
	rect(ctx, c.hairLit, x - 1, y + 1, 3, 1);
	rect(ctx, c.skin, x - 7, y + 7, 1, 3);
	rect(ctx, c.skin, x + 7, y + 7, 1, 3);
	if (headphones) {
		// Band over the crown and two cups.
		for (let i = -6; i <= 6; i++) rect(ctx, k('S'), x + i, y + Math.round((i * i) / 12), 1, 1);
		rect(ctx, k('k'), x - 9, y + 5, 3, 6);
		rect(ctx, k('k'), x + 7, y + 5, 3, 6);
		rect(ctx, k('S'), x - 8, y + 6, 1, 4);
		rect(ctx, k('s'), x + 8, y + 6, 1, 4);
	}
}

/** A seated figure in side view, facing right: a generic silhouette, no likeness. `x`,`y` is the seat. */
function seatedFigure(ctx: Ctx, x: number, y: number, body: string, edge: string) {
	// Chair.
	rect(ctx, k('N'), x - 7, y - 14, 2, 22);
	rect(ctx, k('N'), x - 7, y, 14, 2);
	rect(ctx, k('N'), x + 4, y + 2, 2, 6);
	// Legs under the desk, torso, a bun of hair, an arm resting forward on the desk.
	rect(ctx, body, x - 4, y - 3, 12, 3);
	rect(ctx, body, x + 6, y - 3, 3, 11);
	rect(ctx, body, x - 4, y - 16, 8, 14);
	rect(ctx, edge, x + 3, y - 15, 1, 12);
	ellipse(ctx, body, x + 1, y - 21, 4, 4);
	rect(ctx, edge, x + 4, y - 23, 1, 4);
	rect(ctx, body, x - 4, y - 25, 3, 3);
	rect(ctx, body, x + 2, y - 12, 9, 3);
	rect(ctx, edge, x + 2, y - 12, 9, 1);
}

function catSit(ctx: Ctx, x: number, y: number, frame: number, flip = false) {
	// Tail swish, then a long rest with one blink (as on the index).
	const seq = [0, 1, 2, 1, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 1, 2, 1, 0, 0, 0, 0, 0, 0, 0];
	const art = [...catFrames, catSitBlink][seq[frame % seq.length]];
	paint(ctx, art, x, y, flip);
}

/** Flame for candles and campfires: three shapes that alternate. */
function flame(ctx: Ctx, x: number, base: number, size: number, frame: number) {
	const sway = [0, 1, 0, -1][frame % 4];
	const h = size + [0, 1, -1, 0][frame % 4];
	for (let i = 0; i < h; i++) {
		const t = i / h;
		const half = Math.max(0, Math.round((size / 3) * Math.sin(Math.PI * Math.min(1, (1 - t) * 1.2)) ));
		const lean = t > 0.5 ? sway : 0;
		const y = base - i;
		rect(ctx, k('o'), x - half + lean, y, half * 2 + 1, 1);
		if (half > 1) rect(ctx, k('y'), x - half + 1 + lean, y, half * 2 - 1, 1);
		if (half > 2 && t < 0.5) rect(ctx, k('w'), x - half + 2 + lean, y, half * 2 - 3, 1);
	}
	rect(ctx, k('y'), x + sway, base - h, 1, 1);
}

/* ----------------------------------------------------------------------------------------------- */

/**
 * 2018: a blackout night in Venezuela. Over a young learner's shoulder: an old laptop with a slow loading
 * bar and a campfire on screen, a candle, a dark city with no lights in the window, a water bucket on the
 * floor and the ginger cat asleep on the desk.
 */
export function paintBlackout(ctx: Ctx, frame: number) {
	const W = VIGNETTE_W;
	const H = VIGNETTE_H;
	const flick = frame % 3;
	// The room in the dark, a little darker at the edges.
	rect(ctx, k('K'), 0, 0, W, H);
	dither(ctx, k('k'), 0, 0, W, 3);
	rect(ctx, k('k'), 0, 0, W, 1);
	// Candle light on the wall, flickering by a pixel.
	glow(ctx, k('N'), 124, 50, 22 + (flick === 1 ? 1 : 0), 0);
	glow(ctx, k('n'), 124, 50, 9 + (flick === 2 ? 1 : 0), 0);

	// Window on a dark city: no lit windows anywhere, only the stars and a thin moon.
	const wx = 10;
	const wy = 8;
	const ww = 50;
	const wh = 40;
	rect(ctx, k('k'), wx - 2, wy - 2, ww + 4, wh + 4);
	ctx.save();
	ctx.beginPath();
	ctx.rect(wx, wy, ww, wh);
	ctx.clip();
	ctx.translate(wx, wy);
	nightSky(ctx, ww, wh, 11, frame, 14);
	ellipse(ctx, k('p'), 38, 8, 4, 4);
	ellipse(ctx, k('k'), 36, 7, 4, 4);
	const r = rng(5);
	for (let x = 0; x < ww; ) {
		const bw = 5 + Math.floor(r() * 7);
		const bh = 8 + Math.floor(r() * 16);
		rect(ctx, k('k'), x, wh - bh, bw, bh);
		rect(ctx, k('K'), x, wh - bh, 1, bh);
		x += bw + (r() < 0.3 ? 1 : 0);
	}
	ctx.restore();
	rect(ctx, k('N'), wx + ww / 2 - 1, wy, 2, wh);
	rect(ctx, k('N'), wx, wy + wh / 2 - 1, ww, 2);
	rect(ctx, k('n'), wx - 3, wy + wh + 2, ww + 6, 2);
	rect(ctx, k('N'), wx - 3, wy + wh + 4, ww + 6, 1);

	// Floor and desk.
	rect(ctx, k('k'), 0, 80, W, H - 80);
	for (let x = 4; x < W; x += 12) rect(ctx, k('K'), x, 84 + (x % 24 ? 0 : 6), 9, 1);
	rect(ctx, k('k'), 24, 65, W - 24, 1);
	rect(ctx, k('l'), 24, 66, W - 24, 2);
	rect(ctx, k('n'), 24, 68, W - 24, 7);
	rect(ctx, k('N'), 24, 75, W - 24, 1);
	rect(ctx, k('N'), 150, 76, 4, 6);
	// Candle light on the desk top.
	dither(ctx, k('y'), 112, 66, 30, 1);

	// Water bucket on the floor, to the right.
	rect(ctx, k('k'), 128, 83, 18, 14);
	rect(ctx, k('s'), 129, 84, 16, 12);
	rect(ctx, k('S'), 129, 90, 16, 1);
	rect(ctx, k('S'), 141, 84, 4, 12);
	rect(ctx, k('B'), 130, 84, 14, 2);
	rect(ctx, k('b'), 131, 84, 5, 1);
	line(ctx, k('S'), 128, 83, 137, 76);
	line(ctx, k('S'), 137, 76, 146, 83);

	// The laptop: a thick old bezel, the screen lit forest green.
	const lx = 66;
	const ly = 34;
	rect(ctx, k('k'), lx - 1, ly - 1, 42, 31);
	rect(ctx, k('S'), lx, ly, 40, 29);
	rect(ctx, k('s'), lx, ly, 40, 1);
	rect(ctx, k('F'), lx + 3, ly + 3, 34, 23);
	// On screen: a small campfire, two lines of text, and the loading bar, filling slowly.
	const fx = lx + 20;
	const fy = ly + 13;
	rect(ctx, k('N'), fx - 4, fy + 1, 9, 1);
	rect(ctx, k('n'), fx - 3, fy, 7, 1);
	flame(ctx, fx, fy - 1, 7, frame);
	rect(ctx, k('m'), lx + 7, ly + 17, 26, 1);
	rect(ctx, k('g'), lx + 9, ly + 19, 16, 1);
	rect(ctx, k('m'), lx + 7, ly + 22, 26, 3);
	rect(ctx, k('F'), lx + 8, ly + 23, 24, 1);
	rect(ctx, k('G'), lx + 8, ly + 23, Math.min(24, 2 + Math.floor(frame * 0.9)), 1);
	// Hinge and keyboard deck.
	rect(ctx, k('k'), lx - 4, ly + 29, 48, 1);
	rect(ctx, k('s'), lx - 4, ly + 30, 48, 3);
	for (let x = lx - 2; x < lx + 42; x += 3) rect(ctx, k('S'), x, ly + 31, 2, 1);
	rect(ctx, k('k'), lx - 4, ly + 33, 48, 1);
	// Screen light falling on the desk.
	dither(ctx, k('f'), lx - 2, ly + 34, 44, 1, 1);

	// The candle on a saucer.
	const cx = 124;
	rect(ctx, k('k'), cx - 5, 64, 11, 2);
	rect(ctx, k('s'), cx - 4, 64, 9, 1);
	rect(ctx, k('k'), cx - 2, 53, 5, 11);
	rect(ctx, k('p'), cx - 1, 53, 3, 11);
	rect(ctx, k('P'), cx + 1, 54, 1, 10);
	rect(ctx, k('w'), cx - 1, 53, 1, 2);
	rect(ctx, k('k'), cx, 51, 1, 2);
	flame(ctx, cx, 50, 6, frame + 1);

	// The cat, asleep at the far end of the desk.
	paint(ctx, catSleep, 135, 55);

	// Over the shoulder: the learner, lit from the screen and candle on the right.
	personBack(ctx, 38, 58, { hair: k('k'), hairLit: k('N'), skin: k('l'), shirt: k('B'), shirtLit: k('b') }, false);
}

/**
 * The work years, golden hour: the same person, grown up, at a startup desk with headphones; a neural
 * network on the monitor with a signal passing through it, a GPU on the desk, a plant, and the cat on
 * the windowsill.
 */
export function paintWorkYears(ctx: Ctx, frame: number) {
	const W = VIGNETTE_W;
	const H = VIGNETTE_H;
	rect(ctx, k('p'), 0, 0, W, H);
	dither(ctx, k('P'), 0, 0, W, 2);

	// A wide window on the city at golden hour.
	const wx = 6;
	const wy = 6;
	const ww = 98;
	const wh = 48;
	rect(ctx, k('k'), wx - 1, wy - 1, ww + 2, wh + 2);
	ctx.save();
	ctx.beginPath();
	ctx.rect(wx, wy, ww, wh);
	ctx.clip();
	ctx.translate(wx, wy);
	const bandH = Math.ceil(wh / scene.skyBands.length);
	scene.skyBands.forEach((color, i) => {
		rect(ctx, color, 0, i * bandH, ww, bandH);
		if (i > 0) dither(ctx, scene.skyBands[i - 1], 0, i * bandH, ww, 1);
	});
	ellipse(ctx, scene.sunRing, 30, 30, 7, 7);
	ellipse(ctx, scene.sun, 30, 30, 5, 5);
	const r = rng(21);
	for (let x = 0; x < ww; ) {
		const bw = 6 + Math.floor(r() * 9);
		const bh = 10 + Math.floor(r() * 22);
		const top = wh - bh;
		rect(ctx, scene.mid, x, top, bw, bh);
		rect(ctx, scene.midLit, x, top, 2, bh);
		for (let yy = top + 3; yy < wh - 2; yy += 4) for (let xx = x + 3; xx < x + bw - 1; xx += 3) if (r() < 0.45) rect(ctx, scene.windowLit, xx, yy);
		x += bw + 1;
	}
	ctx.restore();
	rect(ctx, k('S'), wx + 48, wy, 2, wh);
	rect(ctx, k('s'), wx - 2, wy + wh + 1, ww + 4, 3);
	rect(ctx, k('S'), wx - 2, wy + wh + 4, ww + 4, 1);

	// The cat on the sill, against the sunset.
	catSit(ctx, wx + 34, wy + wh + 1 - 16, frame);

	// A shelf with books and the plant.
	rect(ctx, k('n'), 112, 30, 40, 2);
	rect(ctx, k('N'), 112, 32, 40, 1);
	const books: PaletteKey[] = ['r', 'B', 'y', 'f', 'v', 'o'];
	books.forEach((b, i) => {
		const h = 10 + ((i * 3) % 4);
		rect(ctx, k('k'), 113 + i * 4, 30 - h, 4, h);
		rect(ctx, k(b), 114 + i * 4, 31 - h, 2, h - 1);
	});
	rect(ctx, k('k'), 140, 22, 9, 8);
	rect(ctx, k('r'), 141, 23, 7, 7);
	rect(ctx, k('R'), 146, 23, 2, 7);
	for (const [dx, dy] of [[-3, -4], [-1, -7], [2, -8], [4, -5], [6, -3], [0, -3], [3, -2]]) ellipse(ctx, k('g'), 144 + dx, 22 + dy, 2, 1);
	rect(ctx, k('G'), 142, 13, 2, 1);
	rect(ctx, k('G'), 145, 14, 2, 1);

	// Desk.
	rect(ctx, k('k'), 0, 69, W, 1);
	rect(ctx, k('w'), 0, 70, W, 2);
	rect(ctx, k('s'), 0, 72, W, 4);
	rect(ctx, k('S'), 0, 76, W, 1);
	rect(ctx, k('P'), 0, 77, W, H - 77);
	dither(ctx, k('e'), 0, 77, W, 2);

	// Monitor: a small neural network, a signal pulse passing through it.
	const mx = 62;
	const my = 24;
	rect(ctx, k('k'), mx - 1, my - 1, 50, 36);
	rect(ctx, k('K'), mx, my, 48, 34);
	rect(ctx, k('k'), mx + 2, my + 2, 44, 30);
	const layers = [
		[8, 16, 24],
		[6, 12, 18, 24],
		[12, 20],
	].map((ys, li) => ys.map(yy => ({ x: mx + 8 + li * 16, y: my + yy - 1 })));
	for (let li = 0; li < layers.length - 1; li++) {
		for (const a of layers[li]) for (const b of layers[li + 1]) line(ctx, k('f'), a.x, a.y, b.x, b.y);
	}
	// The pulse: one path from an input to the output, a step per frame.
	const path = [layers[0][frame % 3], layers[1][(frame >> 1) % 4], layers[2][(frame >> 2) % 2]];
	const step = frame % 8;
	if (step < 6) {
		const seg = step < 3 ? 0 : 1;
		const t = (step % 3) / 3;
		const a = path[seg];
		const b = path[seg + 1];
		rect(ctx, k('o'), Math.round(a.x + (b.x - a.x) * t), Math.round(a.y + (b.y - a.y) * t), 2, 2);
	}
	layers.flat().forEach((n, i) => {
		rect(ctx, k('g'), n.x - 1, n.y - 1, 3, 3);
		rect(ctx, k('m'), n.x - 1, n.y - 1, 1, 1);
		if (path.includes(n) && step < 7 && i >= 0) rect(ctx, k('y'), n.x, n.y, 1, 1);
	});
	rect(ctx, k('S'), mx + 21, my + 34, 6, 6);
	rect(ctx, k('k'), mx + 15, my + 40, 18, 2);
	rect(ctx, k('S'), mx + 16, my + 40, 16, 1);

	// The GPU on the desk: a card with two fans and a status light.
	const gx = 118;
	const gy = 56;
	rect(ctx, k('k'), gx - 1, gy - 1, 36, 15);
	rect(ctx, k('S'), gx, gy, 34, 13);
	rect(ctx, k('s'), gx, gy, 34, 1);
	for (const fcx of [gx + 9, gx + 25]) {
		ellipse(ctx, k('k'), fcx, gy + 6, 5, 5);
		ellipse(ctx, k('K'), fcx, gy + 6, 4, 4);
		const spin = frame % 2;
		for (let i = -3; i <= 3; i++) rect(ctx, k('S'), fcx + (spin ? i : 0), gy + 6 + (spin ? 0 : i), 1, 1);
		for (let i = -2; i <= 2; i++) rect(ctx, k('S'), fcx + (spin ? i : -i), gy + 6 + i, 1, 1);
		rect(ctx, k('s'), fcx, gy + 6, 1, 1);
	}
	rect(ctx, frame % 4 < 2 ? palette.g : palette.G, gx + 2, gy + 11, 30, 1);
	rect(ctx, k('Y'), gx + 4, gy + 13, 22, 1);

	// A mug of coffee.
	rect(ctx, k('k'), 46, 60, 9, 10);
	rect(ctx, k('o'), 47, 61, 7, 9);
	rect(ctx, k('y'), 47, 61, 2, 9);
	rect(ctx, k('k'), 55, 62, 3, 5);
	rect(ctx, k('o'), 55, 63, 2, 3);
	rect(ctx, k('N'), 47, 61, 7, 1);

	// The same person, years on: headphones, a forest-green hoodie.
	personBack(ctx, 28, 58, { hair: k('k'), hairLit: k('N'), skin: k('l'), shirt: k('f'), shirtLit: k('g') }, true);
}

/**
 * To the young reader: a night hill, someone at a telescope with the cat beside them, and the Moon with a
 * tiny base being built on its rim, a crane light blinking.
 */
export function paintMoon(ctx: Ctx, frame: number) {
	const W = VIGNETTE_W;
	const H = VIGNETTE_H;
	nightSky(ctx, W, 82, 4, frame, 40);

	// The Moon: lit paper, shaded edge, craters.
	const mx = 108;
	const my = 38;
	const mr = 24;
	ellipse(ctx, k('P'), mx, my, mr, mr);
	ellipse(ctx, k('p'), mx - 2, my - 1, mr - 3, mr - 2);
	for (let y = -mr; y <= mr; y++) {
		const half = Math.round(mr * Math.sqrt(Math.max(0, 1 - (y * y) / (mr * mr + 0.5))));
		dither(ctx, k('s'), mx + half - 4, my + y, 4, 1, y);
	}
	for (const [dx, dy, cr] of [[-8, -6, 4], [7, 4, 3], [-4, 10, 2], [10, -12, 2], [-14, 6, 2]]) {
		ellipse(ctx, k('s'), mx + dx, my + dy, cr, cr);
		ellipse(ctx, k('P'), mx + dx - 1, my + dy - 1, Math.max(1, cr - 1), Math.max(1, cr - 1));
	}
	// The base on the rim, half built: a dome, a scaffold where the second dome will go, a crane.
	const bx = mx - 6;
	const by = my - mr;
	rect(ctx, k('k'), bx - 5, by - 4, 11, 1);
	ellipse(ctx, k('k'), bx, by, 5, 4);
	ellipse(ctx, k('w'), bx, by, 4, 3);
	rect(ctx, k('b'), bx - 1, by - 2, 2, 1);
	for (let i = 0; i < 9; i += 2) {
		rect(ctx, k('S'), bx + 7 + i, by - 4 + Math.abs(4 - i) / 2, 1, 5 - Math.abs(4 - i) / 2);
	}
	rect(ctx, k('S'), bx + 7, by - 4, 9, 1);
	rect(ctx, k('S'), bx + 18, by - 10, 1, 11);
	rect(ctx, k('S'), bx + 12, by - 10, 9, 1);
	rect(ctx, k('S'), bx + 13, by - 9, 1, 3);
	rect(ctx, frame % 6 < 3 ? palette.o : palette.R, bx + 20, by - 11, 1, 1);

	// The Earth hill in the dark, and a small tree.
	for (let x = 0; x < W; x++) {
		const top = Math.round(80 - 10 * Math.sin((x / W) * Math.PI * 0.9 + 0.2));
		rect(ctx, k('F'), x, top, 1, H - top);
		if (x % 3 === 0) rect(ctx, scene.treeBack, x, top, 1, 1);
	}
	rect(ctx, k('k'), 0, 96, W, 4);
	for (let i = 0; i < 12; i++) {
		const tx = 140;
		rect(ctx, k('k'), tx - Math.floor(i / 2), 62 + i, Math.floor(i / 2) * 2 + 1, 1);
	}
	rect(ctx, k('k'), 140, 74, 1, 4);

	// Telescope on a tripod, aimed at the Moon.
	line(ctx, k('S'), 46, 69, 41, 80);
	line(ctx, k('S'), 46, 69, 51, 80);
	line(ctx, k('S'), 46, 69, 46, 80);
	line(ctx, k('s'), 38, 70, 56, 60);
	line(ctx, k('s'), 38, 69, 56, 59);
	rect(ctx, k('w'), 56, 59, 1, 1);
	// The stargazer: standing, side view, a silhouette lit by the moon on one edge.
	const px0 = 30;
	ellipse(ctx, k('k'), px0, 59, 4, 4);
	rect(ctx, k('s'), px0 + 3, 57, 1, 4);
	rect(ctx, k('k'), px0 - 3, 63, 7, 12);
	rect(ctx, k('s'), px0 + 3, 64, 1, 10);
	rect(ctx, k('k'), px0 + 2, 66, 8, 2);
	rect(ctx, k('k'), px0 - 2, 75, 2, 7);
	rect(ctx, k('k'), px0 + 1, 75, 2, 7);
	// The cat sits beside them, looking up the same way.
	catSit(ctx, 8, 69, frame, true);
}

/**
 * Human computers: on the left a 1960s office (two people at desks working trajectories by hand, a
 * chalkboard with a trajectory, a stack of punch cards); the cards cross to the right, where a GPU runs
 * the same arc, and a bigger one.
 */
export function paintComputers(ctx: Ctx, frame: number) {
	const W = VIGNETTE_W;
	const H = VIGNETTE_H;
	const split = 88;

	// Left: a warm office wall and wooden floor.
	rect(ctx, k('P'), 0, 0, split, H);
	dither(ctx, k('p'), 0, 0, split, 30);
	rect(ctx, k('n'), 0, 86, split, H - 86);
	for (let x = 0; x < split; x += 10) rect(ctx, k('N'), x, 86, 1, H - 86);
	// Chalkboard with the trajectory, Earth to Moon, worked out in chalk.
	rect(ctx, k('n'), 4, 5, 80, 30);
	rect(ctx, k('F'), 6, 7, 76, 26);
	ellipse(ctx, k('B'), 13, 26, 3, 3);
	rect(ctx, k('g'), 12, 24, 2, 2);
	ellipse(ctx, k('p'), 74, 14, 2, 2);
	for (let x = 16; x <= 72; x += 2) {
		const t = (x - 16) / 56;
		rect(ctx, k('w'), x, Math.round(25 - Math.sin(t * Math.PI) * 13 - t * 6), 1, 1);
	}
	for (let i = 0; i < 4; i++) rect(ctx, k('G'), 20 + i * 12, 30, 8, 1);
	rect(ctx, k('m'), 30, 27, 5, 1);
	rect(ctx, k('n'), 4, 35, 80, 1);

	// Two desks, a person working at each: generic silhouettes.
	for (const [dx, seatY] of [[8, 74], [46, 74]] as const) {
		seatedFigure(ctx, dx + 8, seatY, k('K'), k('v'));
		rect(ctx, k('k'), dx + 13, seatY - 10, 22, 1);
		rect(ctx, k('N'), dx + 13, seatY - 9, 22, 2);
		rect(ctx, k('N'), dx + 31, seatY - 7, 2, 19);
		// Papers and a mechanical calculator.
		rect(ctx, k('w'), dx + 18, seatY - 11, 7, 1);
		rect(ctx, k('p'), dx + 19, seatY - 12, 6, 1);
		rect(ctx, k('k'), dx + 26, seatY - 15, 7, 5);
		rect(ctx, k('S'), dx + 27, seatY - 14, 5, 3);
		rect(ctx, k('s'), dx + 27, seatY - 14, 5, 1);
	}

	// The punch-card stack: a program written for the new machine.
	const sx = 70;
	rect(ctx, k('k'), sx - 1, 50, 14, 15);
	for (let i = 0; i < 7; i++) {
		rect(ctx, k('p'), sx, 51 + i * 2, 12, 1);
		rect(ctx, k('Y'), sx, 52 + i * 2, 12, 1);
	}
	for (let i = 0; i < 5; i++) rect(ctx, k('k'), sx + 2 + i * 2, 51, 1, 1);
	rect(ctx, k('N'), sx - 2, 65, 16, 2);
	rect(ctx, k('N'), sx, 67, 2, 19);
	rect(ctx, k('N'), sx + 10, 67, 2, 19);

	// Right: the dark machine room.
	rect(ctx, k('k'), split, 0, W - split, H);
	dither(ctx, k('K'), split, 60, W - split, H - 60);
	rect(ctx, k('k'), split - 1, 0, 1, H);
	// Cards crossing the divide, one step per frame.
	for (let i = 0; i < 3; i++) {
		const x = split - 6 + ((frame * 2 + i * 7) % 21);
		rect(ctx, k('k'), x - 1, 43, 7, 5);
		rect(ctx, k('p'), x, 44, 5, 3);
		rect(ctx, k('k'), x + 1, 45, 1, 1);
		rect(ctx, k('k'), x + 3, 45, 1, 1);
	}
	// The chalk arc continues, bigger and brighter, past the Moon to a farther planet.
	const arc = (t: number) => ({ x: Math.round(92 + t * 60), y: Math.round(38 - Math.sin(t * Math.PI) * 30 + t * 2) });
	for (let i = 0; i <= 60; i += 2) {
		const p = arc(i / 60);
		rect(ctx, k('Y'), p.x, p.y, 1, 1);
	}
	ellipse(ctx, k('p'), 120, 8, 2, 2);
	ellipse(ctx, k('r'), 152, 38, 4, 4);
	ellipse(ctx, k('o'), 151, 37, 2, 2);
	const dot = arc(((frame % LOOP) / LOOP) * 1);
	rect(ctx, k('y'), dot.x - 1, dot.y - 1, 3, 3);
	rect(ctx, k('w'), dot.x, dot.y, 1, 1);

	// The GPU, big: shroud, two fans, gold contacts, a light.
	const gx = 96;
	const gy = 58;
	rect(ctx, k('S'), gx - 1, gy - 1, 58, 26);
	rect(ctx, k('K'), gx, gy, 56, 24);
	rect(ctx, k('s'), gx, gy, 56, 1);
	for (const fcx of [gx + 14, gx + 41]) {
		ellipse(ctx, k('S'), fcx, gy + 12, 10, 10);
		ellipse(ctx, k('k'), fcx, gy + 12, 9, 9);
		const spin = frame % 3;
		for (let i = -8; i <= 8; i++) {
			if (spin === 0) rect(ctx, k('S'), fcx + i, gy + 12, 1, 1);
			if (spin === 1) rect(ctx, k('S'), fcx + Math.round(i * 0.7), gy + 12 + Math.round(i * 0.7), 1, 1);
			if (spin === 2) rect(ctx, k('S'), fcx + Math.round(i * 0.7), gy + 12 - Math.round(i * 0.7), 1, 1);
		}
		for (let i = -8; i <= 8; i++) {
			if (spin === 0) rect(ctx, k('S'), fcx, gy + 12 + i, 1, 1);
		}
		ellipse(ctx, k('s'), fcx, gy + 12, 2, 2);
	}
	rect(ctx, k('g'), gx + 26, gy + 3, 3, 1);
	rect(ctx, k('Y'), gx + 6, gy + 25, 40, 2);
	for (let x = gx + 7; x < gx + 46; x += 2) rect(ctx, k('k'), x, gy + 25, 1, 2);
	rect(ctx, k('S'), gx + 52, gy + 24, 4, 6);
}

/** Signature: night, a small campfire, and the cat sitting by it, warm. */
export function paintCampfire(ctx: Ctx, frame: number) {
	const W = VIGNETTE_W;
	const H = VIGNETTE_H;
	nightSky(ctx, W, 74, 9, frame, 34);
	// Pines on the horizon.
	const r = rng(13);
	for (let x = 2; x < W; x += 5 + Math.floor(r() * 7)) {
		const h = 8 + Math.floor(r() * 12);
		for (let i = 0; i < h; i++) rect(ctx, k('F'), x - Math.floor(i * 0.35), 74 - h + i, Math.floor(i * 0.35) * 2 + 1, 1);
	}
	// Ground.
	rect(ctx, k('F'), 0, 74, W, H - 74);
	dither(ctx, k('k'), 0, 74, W, 2);
	rect(ctx, k('k'), 0, 90, W, H - 90);
	dither(ctx, k('F'), 0, 90, W, 2, 1);

	// Firelight on the ground, flickering by a pixel.
	const fx = 66;
	const fy = 84;
	const f = frame % 3;
	// Flattened, so the light lies on the ground.
	glow(ctx, k('N'), fx, fy, 34 + (f === 1 ? 1 : 0), 0, 0.33);
	glow(ctx, k('R'), fx, fy, 22 + (f === 2 ? 1 : 0), 0, 0.33);
	glow(ctx, k('n'), fx, fy + 1, 13, 0, 0.33);

	// Stones, logs and the fire.
	for (const [dx, dy] of [[-10, 2], [-6, 4], [-1, 5], [4, 5], [9, 4], [12, 2]]) {
		rect(ctx, k('k'), fx + dx - 1, fy + dy - 1, 5, 3);
		rect(ctx, k('s'), fx + dx, fy + dy - 1, 3, 2);
		rect(ctx, k('S'), fx + dx, fy + dy, 3, 1);
	}
	line(ctx, k('N'), fx - 8, fy + 2, fx + 6, fy - 2);
	line(ctx, k('n'), fx - 8, fy + 1, fx + 6, fy - 3);
	line(ctx, k('N'), fx + 8, fy + 2, fx - 6, fy - 2);
	line(ctx, k('l'), fx + 8, fy + 1, fx - 6, fy - 3);
	flame(ctx, fx, fy - 2, 13, frame);
	flame(ctx, fx - 4, fy - 1, 7, frame + 2);
	flame(ctx, fx + 4, fy - 1, 8, frame + 1);
	// Sparks rising, a pixel per frame.
	for (let i = 0; i < 3; i++) {
		const t = (frame + i * 8) % LOOP;
		if (t > 14) continue;
		rect(ctx, i % 2 ? k('y') : k('o'), fx + [-2, 3, 0][i] + (t % 4 < 2 ? 0 : 1), fy - 16 - t * 2, 1, 1);
	}

	// The cat, warm on one side, watching the fire.
	catSit(ctx, fx + 20, fy - 13, frame);
}
