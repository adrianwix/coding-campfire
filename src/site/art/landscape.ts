/**
 * The golden-hour mountain railway, painted in layers onto small canvases at 1 canvas pixel per art
 * pixel; CSS scales them up by a whole number with nearest-neighbour sampling. Every layer is seeded,
 * so the same width always paints the same place.
 */

export type Rng = () => number;

export function rng(seed: number): Rng {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/**
 * The landscape's own colours: sky, hills, stone and the station, painted on canvas. Like `palette`, this is
 * an art palette: scene code takes its colours from here, never from literals. CSS that shows a scene
 * colour uses the `--ps-scene-*` variables in styles/palette.css.
 */
export const scene = {
	skyBands: ['#F2A28E', '#F5AE92', '#F8BB97', '#FAC79C', '#FCD2A2', '#FEDDA9', '#FFE6B2', '#FFEDBF'],
	sun: '#FFF7DC',
	sunRing: '#FFE7B0',
	cloudLight: '#FFF8EA',
	cloud: '#FFE4CB',
	cloudShade: '#F7BFA8',
	far: '#C79FBC',
	farLit: '#DDB6C6',
	snow: '#FFF4E8',
	mid: '#6F8F9C',
	midLit: '#93AFAE',
	mist: '#FFE7C9',
	hill: '#3F7A5A',
	hillLit: '#62985F',
	treeBack: '#2B5B50',
	treeBackLit: '#3E7360',
	tree: '#1C4038',
	treeLit: '#2F6A4E',
	grass: '#6FA35A',
	grassLit: '#9BCB7A',
	grassDark: '#4F8A4E',
	ballast: '#9C8E8C',
	ballastDark: '#776A70',
	sleeper: '#5C3020',
	rail: '#D9D0D6',
	railDark: '#665869',
	pole: '#665869',
	poleLit: '#A396A4',
	wire: '#30192A',
	stone: '#B7A79F',
	stoneLit: '#D4C6BA',
	mortar: '#7E6E72',
	paving: '#E6CFA8',
	tactile: '#FFCF53',
	wall: '#8A4B2A',
	wallDark: '#5C3020',
	wallLit: '#A86236',
	window: '#FFCF53',
	windowLit: '#FFF0B0',
	roof: '#7A2210',
	roofLit: '#B93412',
	ink: '#30192A',
	flowerY: '#FFCF53',
	flowerO: '#FF7143',
	flowerP: '#FFB89A',
	pampas: '#F4DDB0',
	/** The index hero's sky, a little later in the evening so the campfire reads; it ends on the same horizon. */
	lateSkyBands: ['#DE8A86', '#E8968A', '#F0A48E', '#F6B494', '#FAC39B', '#FDD2A2', '#FFE0AC', '#FFEDBF'],
	/** Bare earth round the fire. */
	soil: '#7A5A3E',
	soilLit: '#9C7446',
	/** Light on window glass, drawn over the view. */
	glint: 'rgba(255, 252, 242, 0.35)',
	glintFaint: 'rgba(255, 252, 242, 0.2)',
} as const;

/** The same line after sunset: the Drum Machine's platform DJ. */
export const dusk = {
	skyBands: ['#5B3E7E', '#71488A', '#8A5294', '#A65E98', '#C26C96', '#DB7E8E', '#EE9584', '#F9AF80'],
	sun: '#FF9A52',
	sunRing: '#FFC27A',
	/** Multiplied over the land to fold violet into it. */
	haze: '#D9B3E0',
	boards: '#B98A5C',
	boardsDark: '#8F6440',
	/** The square stars that burst on a strike. */
	star: '#FFF6AE',
} as const;

/**
 * The index hero after dark. The sky, the moon, the stars and the night clouds are painted in these colours;
 * everything else (the land, the train, the station, the camp) is painted in its day colours and then
 * relit: each day colour is taken as the surface's own colour and lit by `moonlight` plus `ambient`, and
 * near a lamp or the fire by that light too (see art/night.ts). Window glass and the lantern stay lit.
 */
export const night = {
	skyBands: ['#0B0E26', '#0E122D', '#111734', '#151C3C', '#1A2244', '#20284C', '#282E54', '#33345C'],
	moon: '#F6EED6',
	moonShade: '#D6CFBA',
	moonHalo: '#3C4378',
	star: '#FFF6AE',
	starDim: '#8F9BCB',
	starBright: '#FFFCF2',
	cloudLight: '#4C5488',
	cloud: '#323866',
	cloudShade: '#252A52',
	/** The light that reaches every surface: cool, from the moon and the sky. Multiplied with a day colour. */
	moonlight: '#5A68A8',
	/** Added to every lit colour, so the darkest ink still sits a step above black. */
	ambient: '#0B0B1C',
	/** Firelight, multiplied with a day colour and added to the moonlight: far ring first, the flames last. */
	fire: ['#5A2A10', '#A85A24', '#E8903E', '#FFC060'],
	/** The platform lantern: a small, soft pool. */
	lamp: ['#3A2810', '#7A5424'],
} as const;

/**
 * Firelight: what each colour near the campfire turns into, softly lit (`[0]`) and close to the flames
 * (`[1]`). Colours not listed (the sky, mostly) are out of the fire's reach and stay as they are.
 */
export const firelight: Record<string, readonly [string, string]> = {
	// The meadow and the camp ground.
	'#6FA35A': ['#9EA652', '#D2AE56'], // grass
	'#9BCB7A': ['#C8C66A', '#F0C862'], // grassLit, leaf-light
	'#4F8A4E': ['#7A8A48', '#B0944E'], // grassDark
	'#7A5A3E': ['#A07246', '#D0904E'], // soil
	'#9C7446': ['#C88E4C', '#EEAE5A'], // soilLit
	// The platform's end.
	'#B7A79F': ['#CDAE98', '#E3BC94'], // stone
	'#D4C6BA': ['#E6C9A8', '#F4D3A2'], // stoneLit
	'#7E6E72': ['#977668', '#AE8064'], // mortar
	'#E6CFA8': ['#F0D29C', '#FAD893'], // paving
	// Forest behind the camp.
	'#1C4038': ['#3A4436', '#5A4E36'], // tree
	'#2F6A4E': ['#58704A', '#82784A'], // treeLit
	'#2B5B50': ['#4E5C48', '#6E6446'], // treeBack
	'#3E7360': ['#66784E', '#8C7E4E'], // treeBackLit
	// Wood, canvas, the cat, the tiger and outlines (palette keys n, N, l, p, P, c, C, w, e, s, S, k).
	'#8A4B2A': ['#A35A2E', '#C06E34'],
	'#5C3020': ['#73402A', '#8E5030'],
	'#C98A4B': ['#DE9C4E', '#F0B256'],
	'#FFF3D6': ['#FFEBB8', '#FFE29A'],
	'#FFE3A8': ['#FFD88A', '#FFCB6E'],
	'#F2A35E': ['#F8B060', '#FFC062'],
	'#D06A2C': ['#E07C30', '#EC8C34'],
	'#FFFCF2': ['#FFF4D4', '#FFECB6'],
	'#FFB89A': ['#FFC08C', '#FFC87E'],
	'#A396A4': ['#BC9C92', '#D4A684'],
	'#665869': ['#7E5E5E', '#985F52'],
	'#4A2B3F': ['#5E3238', '#763A32'],
	'#30192A': ['#3F2128', '#552A28'],
};

export interface SceneLayout {
	/** Art pixels. */
	w: number;
	h: number;
	/** Row the train's wheels stand on. */
	railY: number;
	/** Left edge of the platform. */
	platformX: number;
	/** Column just past the platform's right end: the scene's right edge, or where the camp starts. */
	platformEnd: number;
	/** Top surface of the platform. */
	platformY: number;
	/** Row of the overhead wire. */
	wireY: number;
	/** Left edge of the train. */
	trainX: number;
}

/** `campW` leaves room for a camp to the right of the platform (the index hero's campfire). */
export function layoutScene(w: number, h: number, trainW: number, trainH: number, platformW: number, campW = 0): SceneLayout {
	const railY = h - 15;
	const platformEnd = w - campW;
	const platformX = platformEnd - platformW;
	return {
		w,
		h,
		railY,
		platformX,
		platformEnd,
		platformY: railY - 13,
		wireY: railY - trainH,
		trainX: platformX - trainW - 2,
	};
}

export function px(ctx: CanvasRenderingContext2D, color: string, x: number, y: number, w = 1, h = 1) {
	ctx.fillStyle = color;
	ctx.fillRect(x, y, w, h);
}

/** Smooth 1D value noise in 0..1. */
function noise1d(r: Rng, length: number, step: number): number[] {
	const knots = Array.from({ length: Math.ceil(length / step) + 2 }, () => r());
	return Array.from({ length }, (_, x) => {
		const i = Math.floor(x / step);
		const t = (x % step) / step;
		const s = t * t * (3 - 2 * t);
		return knots[i] * (1 - s) + knots[i + 1] * s;
	});
}

/** Top row of a mountain range for every column, plus named peaks. */
function ridge(r: Rng, w: number, base: number, amp: number, peaks: { x: number; height: number; half: number }[]): number[] {
	const a = noise1d(r, w, 23);
	const b = noise1d(r, w, 7);
	return Array.from({ length: w }, (_, x) => {
		let top = base - a[x] * amp - b[x] * amp * 0.35;
		for (const p of peaks) {
			const d = Math.abs(x - p.x) / p.half;
			if (d < 1) top = Math.min(top, base - p.height * (1 - d) - b[x] * 3);
		}
		return Math.round(top);
	});
}

function paintRange(ctx: CanvasRenderingContext2D, tops: number[], bottom: number, body: string, lit: string, snowAbove?: number) {
	tops.forEach((top, x) => {
		px(ctx, body, x, top, 1, bottom - top);
		const prev = tops[x - 1] ?? top;
		const next = tops[x + 1] ?? top;
		// The low sun is on the left: faces that climb to the right catch it.
		if (top < next || top < prev - 1) px(ctx, lit, x, top, 1, Math.min(4, bottom - top));
		else px(ctx, lit, x, top, 1, 1);
		if (snowAbove !== undefined && top < snowAbove) {
			const depth = Math.min(snowAbove - top, 5);
			px(ctx, scene.snow, x, top, 1, depth);
			if (top >= next) px(ctx, body, x, top + depth - 1, 1, 1);
		}
	});
}

function ditherBand(ctx: CanvasRenderingContext2D, color: string, y: number, w: number, rows: number) {
	for (let row = 0; row < rows; row++) {
		for (let x = (row + y) % 2; x < w; x += 2 + row) px(ctx, color, x, y + row);
	}
}

export function conifer(ctx: CanvasRenderingContext2D, x: number, base: number, height: number, body: string, lit: string) {
	px(ctx, scene.wallDark, x, base - 2, 1, 2);
	for (let i = 0; i < height; i++) {
		const tier = i % 4;
		const half = Math.floor(i * 0.42) + (tier === 3 ? 1 : 0);
		const y = base - height - 1 + i;
		px(ctx, body, x - half, y, half * 2 + 1, 1);
		px(ctx, lit, x - half, y, Math.max(1, half), 1);
	}
}

/** Sky bands and the low sun: the layer behind the clouds. */
export interface SkyOptions {
	bands?: readonly string[];
	/** Sun centre as a fraction of the width, and its colours. */
	sunX?: number;
	sunRise?: number;
	sun?: string;
	sunRing?: string;
	sunRadius?: number;
	/** Leave the sun out (the night sky paints its own moon). */
	noSun?: boolean;
}

export function paintSky(ctx: CanvasRenderingContext2D, layout: SceneLayout, options: SkyOptions = {}): void {
	const { w, h, railY } = layout;
	const horizon = railY - 20;
	const bands = options.bands ?? scene.skyBands;

	// Sky in hard bands with a dithered row between, as a 16-bit sunset would be.
	const bandH = Math.ceil(horizon / bands.length);
	bands.forEach((color, i) => {
		px(ctx, color, 0, i * bandH, w, bandH);
		if (i > 0) ditherBand(ctx, bands[i - 1], i * bandH, w, 2);
	});
	px(ctx, bands[bands.length - 1], 0, horizon, w, h - horizon);

	if (options.noSun) return;
	// The sun, low and to the left of the big mountain.
	const sx = Math.round(w * (options.sunX ?? 0.38));
	const sy = horizon - (options.sunRise ?? 22);
	const radius = options.sunRadius ?? 7.2;
	const reach = Math.ceil(radius + 3);
	for (let y = -reach; y <= reach; y++) {
		for (let x = -reach; x <= reach; x++) {
			const d = Math.sqrt(x * x + y * y);
			if (d <= radius) px(ctx, options.sun ?? scene.sun, sx + x, sy + y);
			else if (d <= radius + 2.2 && (x + y) % 2 === 0) px(ctx, options.sunRing ?? scene.sunRing, sx + x, sy + y);
		}
	}
}

/** Mountains, mist, forest, the embankment and the meadow: the land in front of the clouds. */
export function paintLand(ctx: CanvasRenderingContext2D, layout: SceneLayout, seed = 7): void {
	const { w, h, railY } = layout;
	const r = rng(seed);
	const horizon = railY - 20;

	const far = ridge(r, w, horizon + 2, 16, [
		{ x: Math.round(w * 0.6), height: 50, half: 46 },
		{ x: Math.round(w * 0.86), height: 36, half: 30 },
	]);
	paintRange(ctx, far, h, scene.far, scene.farLit, horizon - 30);
	ditherBand(ctx, scene.mist, horizon - 6, w, 3);

	const mid = ridge(r, w, horizon + 10, 14, [
		{ x: Math.round(w * 0.22), height: 26, half: 34 },
		{ x: Math.round(w * 0.74), height: 22, half: 28 },
	]);
	paintRange(ctx, mid, h, scene.mid, scene.midLit);
	px(ctx, scene.mist, 0, horizon + 6, w, 1);
	ditherBand(ctx, scene.mist, horizon + 7, w, 2);

	// Back forest on a rolling hill, then the front row of firs.
	const hill = noise1d(r, w, 31).map(v => Math.round(railY - 14 - v * 8));
	paintRange(ctx, hill, h, scene.hill, scene.hillLit);
	for (let x = 2; x < w; x += 3 + Math.floor(r() * 3)) {
		conifer(ctx, x, hill[x] + 3, 6 + Math.floor(r() * 6), scene.treeBack, scene.treeBackLit);
	}
	for (let x = 1; x < w; x += 5 + Math.floor(r() * 5)) {
		conifer(ctx, x, railY - 5, 9 + Math.floor(r() * 9), scene.tree, scene.treeLit);
	}

	// Embankment, ballast, sleepers and the rail.
	px(ctx, scene.grass, 0, railY - 6, w, 6);
	for (let x = 0; x < w; x++) {
		if (r() < 0.35) px(ctx, scene.grassLit, x, railY - 6 - (r() < 0.5 ? 1 : 0));
		if (r() < 0.2) px(ctx, scene.grassDark, x, railY - 3);
	}
	px(ctx, scene.ballast, 0, railY + 1, w, 6);
	for (let x = 0; x < w; x++) {
		for (let y = railY + 1; y < railY + 7; y++) if (r() < 0.28) px(ctx, scene.ballastDark, x, y);
	}
	for (let x = 1; x < w; x += 5) px(ctx, scene.sleeper, x, railY + 1, 3, 2);
	px(ctx, scene.rail, 0, railY - 1, w, 1);
	px(ctx, scene.railDark, 0, railY, w, 1);

	// Foreground meadow with flowers and pampas grass, in front of the track.
	px(ctx, scene.grassDark, 0, railY + 7, w, h - railY - 7);
	for (let x = 0; x < w; x++) {
		const tuft = 1 + Math.floor(r() * 3);
		px(ctx, r() < 0.5 ? scene.grass : scene.grassLit, x, railY + 7 - (r() < 0.3 ? 1 : 0), 1, tuft);
		if (r() < 0.12) {
			const fy = railY + 8 + Math.floor(r() * (h - railY - 10));
			const color = [scene.flowerY, scene.flowerO, scene.flowerP][Math.floor(r() * 3)];
			px(ctx, color, x, fy);
			if (r() < 0.5) px(ctx, color, x + 1, fy);
		}
	}
	for (let x = 3; x < Math.min(w * 0.3, layout.trainX); x += 6 + Math.floor(r() * 9)) {
		const top = railY - 2 - Math.floor(r() * 8);
		px(ctx, scene.grassDark, x, top + 3, 1, h - top - 3);
		px(ctx, scene.pampas, x - 1, top, 2, 4);
		px(ctx, scene.pampas, x + 1, top + 1, 1, 2);
	}
}

/** Catenary poles and the overhead wire, behind the train. */
export function paintCatenary(ctx: CanvasRenderingContext2D, layout: SceneLayout): void {
	const { w, railY, wireY, platformX } = layout;
	px(ctx, scene.wire, 0, wireY - 3, platformX + 4, 1);
	for (let x = 0; x < platformX + 4; x++) if (x % 2 === 0) px(ctx, scene.wire, x, wireY - 3 + (x % 24 < 12 ? 0 : 1), 1, 1);
	px(ctx, scene.wire, 0, wireY, platformX + 6, 1);
	// Droppers between the catenary and the contact wire.
	for (let x = 6; x < platformX; x += 12) px(ctx, scene.wire, x, wireY - 2, 1, 2);
	for (let x = platformX - 48; x > -4; x -= 56) {
		px(ctx, scene.pole, x, wireY - 9, 3, railY - wireY + 9);
		px(ctx, scene.poleLit, x, wireY - 9, 1, railY - wireY + 9);
		px(ctx, scene.pole, x - 1, wireY - 9, 12, 2);
		px(ctx, scene.poleLit, x - 1, wireY - 9, 12, 1);
		px(ctx, scene.pole, x + 9, wireY - 7, 1, 6);
		px(ctx, scene.ink, x - 1, railY - 1, 5, 2);
	}
}

/** The station: back wall with a lit window, canopy, posts and the stone platform. */
export function paintStation(ctx: CanvasRenderingContext2D, layout: SceneLayout): void {
	const { h, platformX, platformY } = layout;
	// The station stops at the platform's end, which is the scene's right edge unless a camp sits beyond it.
	const w = layout.platformEnd;
	const open = w < layout.w;
	const roofY = platformY - 42;
	const wallTop = roofY + 6;

	// Back wall in planks.
	px(ctx, scene.wall, platformX + 10, wallTop, w - platformX - 10, platformY - wallTop);
	for (let x = platformX + 12; x < w; x += 4) px(ctx, scene.wallDark, x, wallTop, 1, platformY - wallTop);
	px(ctx, scene.wallDark, platformX + 10, platformY - 3, w - platformX - 10, 3);
	// A warm lit window with mullions.
	const wx = platformX + 40;
	if (wx + 22 < w) {
		px(ctx, scene.ink, wx - 1, wallTop + 7, 24, 18);
		px(ctx, scene.window, wx, wallTop + 8, 22, 16);
		px(ctx, scene.windowLit, wx, wallTop + 8, 10, 7);
		px(ctx, scene.wallDark, wx + 10, wallTop + 8, 2, 16);
		px(ctx, scene.wallDark, wx, wallTop + 15, 22, 1);
		px(ctx, scene.wallLit, wx - 2, wallTop + 25, 26, 2);
	}
	// Roof: dark tiles, sloping down towards the track, with a lit fascia.
	for (let y = 0; y < 7; y++) {
		const left = platformX - 6 + (6 - y);
		px(ctx, y % 2 ? scene.roof : scene.roofLit, left, roofY + y, w - left, 1);
	}
	for (let x = platformX + 1; x < w; x += 3) px(ctx, scene.ink, x, roofY + 1, 1, 1);
	px(ctx, scene.ink, platformX - 6, roofY + 7, w - platformX + 6, 1);
	px(ctx, scene.wallLit, platformX - 5, roofY + 8, w - platformX + 5, 2);
	px(ctx, scene.wallDark, platformX - 5, roofY + 10, w - platformX + 5, 1);
	// Posts.
	for (const x of [platformX + 3, w - 8]) {
		px(ctx, scene.wallDark, x, roofY + 10, 3, platformY - roofY - 10);
		px(ctx, scene.wallLit, x, roofY + 10, 1, platformY - roofY - 10);
	}
	// Platform: paving, tactile edge, stone face.
	px(ctx, scene.paving, platformX, platformY, w - platformX, 3);
	px(ctx, scene.tactile, platformX, platformY, w - platformX, 1);
	px(ctx, scene.ink, platformX, platformY + 3, w - platformX, 1);
	px(ctx, scene.stone, platformX, platformY + 4, w - platformX, h - platformY - 4);
	for (let y = platformY + 4, row = 0; y < h; y += 4, row++) {
		px(ctx, scene.mortar, platformX, y + 3, w - platformX, 1);
		for (let x = platformX + (row % 2 ? 0 : 5); x < w; x += 10) px(ctx, scene.mortar, x, y, 1, 3);
		for (let x = platformX + (row % 2 ? 1 : 6); x < w; x += 10) px(ctx, scene.stoneLit, x, y, 4, 1);
	}
	px(ctx, scene.ink, platformX, platformY, 1, h - platformY);
	if (open) {
		// The open end: the wall, the roof and the platform each get a closing edge.
		px(ctx, scene.ink, w - 1, wallTop, 1, platformY - wallTop);
		px(ctx, scene.ink, w, roofY, 1, 11);
		px(ctx, scene.ink, w - 1, platformY, 1, h - platformY);
	}
}

/** Pixel cumulus for the drifting cloud layer, which is twice the scene width and tiles seamlessly. */
export interface CloudTones {
	light: string;
	body: string;
	shade: string;
}

export function paintClouds(
	ctx: CanvasRenderingContext2D,
	w: number,
	h: number,
	seed = 3,
	tones: CloudTones = { light: scene.cloudLight, body: scene.cloud, shade: scene.cloudShade },
): void {
	const r = rng(seed);
	const count = Math.max(3, Math.round(w / 70));
	for (let i = 0; i < count; i++) {
		const cx = Math.round(((i + r() * 0.6) / count) * w);
		const cy = Math.round(8 + r() * h * 0.26);
		const width = 18 + Math.floor(r() * 22);
		const puffs = Array.from({ length: 4 }, (_, k) => ({
			x: cx + Math.round((k / 3 - 0.5) * width),
			y: cy - Math.round(r() * 4) - (k === 1 || k === 2 ? 3 : 0),
			rad: 4 + Math.floor(r() * 4),
		}));
		for (let y = cy - 14; y <= cy + 2; y++) {
			for (let x = cx - width; x <= cx + width; x++) {
				let inside = false;
				let lit = false;
				let shade = false;
				for (const p of puffs) {
					const dx = x - p.x;
					const dy = y - p.y;
					const d = Math.sqrt(dx * dx + dy * dy);
					if (d <= p.rad) {
						inside = true;
						if (dx + dy < -p.rad * 0.6) lit = true;
						if (dy > p.rad * 0.35 || dx > p.rad * 0.7) shade = true;
					}
				}
				if (!inside || y > cy + 1) continue;
				const color = lit ? tones.light : shade ? tones.shade : tones.body;
				// Both copies, so the layer can slide by one scene width and loop without a seam.
				px(ctx, color, ((x % w) + w) % w, y);
				px(ctx, color, (((x % w) + w) % w) + w, y);
			}
		}
	}
}
