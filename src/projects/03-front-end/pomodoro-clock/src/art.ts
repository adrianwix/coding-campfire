import type { PixelArt } from '../../../../site/art/palette';
import { palette, type PaletteKey } from '../../../../site/art/palette';
import { px, layoutScene, paintClouds, paintLand, paintSky } from '../../../../site/art/landscape';

/** Sprites for the carriage window: an enamel mug, its steam, a pothos in a pot. */

export const mug: PixelArt = {
	rows: [
		'kkkkkkkkkk..',
		'kNNnnnnNNk..',
		'kwpppppppkkk',
		'kwppgpppPk.k',
		'kwpggfppPk.k',
		'kwgggffpPk.k',
		'kwppppppPkkk',
		'kwppppppPk..',
		'.kPPPPPPk...',
		'..kkkkkk....',
	],
};

export const plant: PixelArt = {
	rows: [
		'....kk...kk...',
		'...kGgk.kGgk..',
		'..kGggkkGggk..',
		'.kkgggkGgggkk.',
		'kGgkkgGggkkGgk',
		'kgggkgggkgGggk',
		'.kkgggfkggggk.',
		'..kkfgkkfggk..',
		'...kkkffkkk...',
		'..kkkkkkkkkk..',
		'..kcccccccck..',
		'..kkkkkkkkkk..',
		'...kccccCCk...',
		'...kcccccCk...',
		'....kccCCk....',
		'....kkkkkk....',
	],
};

// Two wisps winding upwards; each frame shifts the curve up one row, so four frames loop.
const path = [3, 4, 4, 3, 2, 2, 3, 4];
function steamFrame(f: number): PixelArt {
	const rows: string[] = [];
	for (let y = 0; y < 10; y++) {
		const row = Array(9).fill('.');
		const a = path[(y + f * 2) % path.length];
		if (y > 0) row[a] = y < 3 ? 'P' : 'w';
		if (y > 3) row[a + 3] = y < 6 ? 'P' : 'w';
		rows.push(row.join(''));
	}
	return { rows };
}
export const steamFrames = [0, 1, 2, 3].map(steamFrame);

/** The empty tomato: the full one's outline with a paper body. */
export function hollow(art: PixelArt): PixelArt {
	return { rows: art.rows.map(r => r.replace(/[^kfgG.]/g, 'p')) };
}

/** Things on the sill are nearer than the valley, so they are drawn at twice the pixel size. */
export const NEAR = 2;

function paintNear(ctx: CanvasRenderingContext2D, art: PixelArt, x0: number, y0: number) {
	art.rows.forEach((row, y) => {
		for (let x = 0; x < row.length; x++) {
			const key = row[x];
			if (key === '.' || key === ' ') continue;
			px(ctx, palette[key as PaletteKey], x0 + x * NEAR, y0 + y * NEAR, NEAR, NEAR);
		}
	});
}

const c = (k: PaletteKey) => palette[k];

export interface CarriageLayout {
	w: number;
	h: number;
	scale: number;
	sillY: number;
	winX0: number;
	winX1: number;
	compact: boolean;
}

/** `fillHeight`: the window stretches beside the timer, so its art fills that height. */
export function carriageLayout(width: number, compact: boolean, fillHeight = 0): CarriageLayout {
	const scale = width >= 700 ? 4 : width >= 460 ? 3 : 2;
	const w = Math.max(120, Math.ceil(width / scale));
	const h = fillHeight ? Math.max(80, Math.ceil(fillHeight / scale)) : compact ? 66 : 96;
	return { w, h, scale, sillY: h - (compact ? 14 : 26), winX0: compact ? 6 : 12, winX1: w - 8, compact };
}

/** Paints the carriage: panelled wall, a window onto the golden-hour valley, the sill and its things. */
export function paintCarriage(ctx: CanvasRenderingContext2D, L: CarriageLayout): { mugX: number; mugY: number } {
	const { w, h, sillY, winX0, winX1, compact } = L;
	const winY0 = compact ? 5 : 8;
	// Wall: varnished planks.
	px(ctx, c('n'), 0, 0, w, h);
	for (let x = 2; x < w; x += 6) px(ctx, c('N'), x, 0, 1, h);
	for (let x = 4; x < w; x += 6) px(ctx, c('l'), x, 0, 1, h);

	// The view: sky, clouds and the valley, painted into the window opening.
	const vw = winX1 - winX0;
	const vh = sillY - winY0;
	const view = document.createElement('canvas');
	view.width = vw;
	view.height = vh;
	const v = view.getContext('2d')!;
	const layout = { ...layoutScene(vw, vh + 10, 150, 38, 0), railY: vh + 6 };
	paintSky(v, layout, { sunX: 0.7, sunRise: compact ? 6 : 14 });
	paintClouds(v, vw, Math.round(vh * 0.8), 21);
	paintLand(v, layout, 13);
	// Glass glints, top-left to bottom-right.
	for (let i = 0; i < vh; i++) {
		const gx = 6 + i;
		if (gx < vw) px(v, 'rgba(255,252,242,0.35)', gx, i, 2, 1);
		const gx2 = 14 + i;
		if (gx2 < vw) px(v, 'rgba(255,252,242,0.2)', gx2, i, 1, 1);
	}
	ctx.drawImage(view, winX0, winY0);
	// Frame with rounded corners and a bevel lit from the top-left.
	const corner = (x: number, y: number) => px(ctx, c('N'), x, y, 2, 2);
	corner(winX0, winY0);
	corner(winX1 - 2, winY0);
	corner(winX0, sillY - 2);
	corner(winX1 - 2, sillY - 2);
	px(ctx, c('k'), winX0 - 2, winY0 - 2, vw + 4, 2);
	px(ctx, c('k'), winX0 - 2, winY0 - 2, 2, vh + 4);
	px(ctx, c('k'), winX1, winY0 - 2, 2, vh + 4);
	px(ctx, c('Y'), winX0 - 3, winY0 - 3, vw + 6, 1);
	px(ctx, c('Y'), winX0 - 3, winY0 - 3, 1, vh + 6);
	// A window latch.
	px(ctx, c('k'), winX1 + 2, Math.round(winY0 + vh * 0.45), 3, 6);
	px(ctx, c('y'), winX1 + 3, Math.round(winY0 + vh * 0.45) + 1, 1, 4);

	// Sill.
	px(ctx, c('k'), winX0 - 4, sillY, vw + 8, 1);
	px(ctx, c('l'), winX0 - 4, sillY + 1, vw + 8, 2);
	px(ctx, c('P'), winX0 - 4, sillY + 1, vw + 8, 1);
	px(ctx, c('N'), winX0 - 4, sillY + 3, vw + 8, 2);
	px(ctx, c('k'), winX0 - 4, sillY + 5, vw + 8, 1);

	if (!compact) {
		// Below the sill: a checked seat back in the corner.
		const seatW = Math.round(w * 0.34);
		const seatY = h - 13;
		px(ctx, c('k'), 0, seatY - 1, seatW + 1, 14);
		for (let y = 0; y < 13; y++) {
			for (let x = 0; x < seatW; x++) {
				const a = Math.floor(x / 3) % 2;
				const b = Math.floor(y / 3) % 2;
				px(ctx, a && b ? c('R') : a || b ? c('r') : c('p'), x, seatY + y);
			}
		}
		// Luggage net in the top-left corner.
		for (let y = 0; y < 6; y++) for (let x = 0; x < winX0 + 18; x++) if ((x + y) % 3 === 0 || (x - y + 30) % 3 === 0) px(ctx, c('Y'), x, y);
		px(ctx, c('k'), 0, 6, winX0 + 18, 1);
	}

	// Mug and plant on the sill.
	const mugX = Math.round(winX0 + vw * 0.56);
	const mugY = sillY - mug.rows.length * NEAR + 1;
	paintNear(ctx, mug, mugX, mugY);
	const pw = plant.rows[0].length * NEAR;
	const plantX = winX1 - pw - 2;
	paintNear(ctx, plant, plantX, sillY - plant.rows.length * NEAR + 1);
	// The pothos trails over the sill edge.
	const vineX = plantX + pw - 3;
	for (let y = sillY + 1; y < Math.min(h - 2, sillY + 18); y++) {
		const x = vineX + ((y >> 2) % 2) * 2;
		px(ctx, c('f'), x, y, 2, 1);
		if (y % 5 === 1) {
			px(ctx, c('k'), x - 2, y - 1, 5, 5);
			px(ctx, c('g'), x - 1, y, 3, 3);
			px(ctx, c('G'), x - 1, y, 1, 1);
		}
	}
	return { mugX, mugY };
}
