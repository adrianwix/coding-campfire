import type { NodeId } from './services';

/** Diagram geometry in SVG user units. Pure, so it is unit-tested. */

export type Point = [number, number];
export type Coords = Partial<Record<NodeId, Point>>;

export const NODE_W = 160;
export const NODE_H = 112;
/** Keyboard moves and drags snap to this grid. */
export const GRID = 8;

const CHAIN: NodeId[] = ['browser', 'worker', 'express', 'handler'];

/**
 * Default positions (node centres). Wide: the chain runs left to right and the dependencies fan out to
 * the right of the handler. Stacked (phones): the chain runs top to bottom and the dependencies sit
 * side by side under the handler.
 */
export function arrange(ids: NodeId[], vertical: boolean): Coords {
	const coords: Coords = {};
	const deps = ids.filter(id => !CHAIN.includes(id));
	if (vertical) {
		CHAIN.forEach((id, i) => (coords[id] = [0, i * (NODE_H + 40)]));
		const y = CHAIN.length * (NODE_H + 40);
		deps.forEach((id, i) => (coords[id] = [(i - (deps.length - 1) / 2) * (NODE_W + 24), y]));
	} else {
		CHAIN.forEach((id, i) => (coords[id] = [i * (NODE_W + 56), 0]));
		const x = CHAIN.length * (NODE_W + 56) + 16;
		deps.forEach((id, i) => (coords[id] = [x, (i - (deps.length - 1) / 2) * (NODE_H + 40)]));
	}
	return coords;
}

export interface Box {
	x: number;
	y: number;
	w: number;
	h: number;
}

/** Bounding box of the node cards, with a margin. */
export function bounds(coords: Coords, margin = 24): Box {
	const pts = Object.values(coords) as Point[];
	const xs = pts.map(p => p[0]);
	const ys = pts.map(p => p[1]);
	const x = Math.min(...xs) - NODE_W / 2 - margin;
	const y = Math.min(...ys) - NODE_H / 2 - margin;
	return { x, y, w: Math.max(...xs) - Math.min(...xs) + NODE_W + 2 * margin, h: Math.max(...ys) - Math.min(...ys) + NODE_H + 2 * margin };
}

/**
 * The track between two cards: an orthogonal elbow leaving the side (wide) or bottom (stacked) of `a`
 * and entering `b`, so each dependency gets its own branch from the handler.
 */
export function track(a: Point, b: Point, vertical: boolean): Point[] {
	const [x, y] = a;
	const [u, v] = b;
	if (vertical) {
		const sy = Math.sign(v - y) || 1;
		const mid = Math.round((y + v) / 2);
		return [
			[x, y + (NODE_H / 2) * sy],
			[x, mid],
			[u, mid],
			[u, v - (NODE_H / 2) * sy],
		];
	}
	const sx = Math.sign(u - x) || 1;
	const mid = Math.round((x + u) / 2);
	return [
		[x + (NODE_W / 2) * sx, y],
		[mid, y],
		[mid, v],
		[u - (NODE_W / 2) * sx, v],
	];
}

const length = (pts: Point[]) => pts.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);

/** The point a fraction `t` (0–1) along a polyline, rounded to whole units, with the segment's direction. */
export function along(pts: Point[], t: number): { at: Point; dir: Point } {
	let d = Math.max(0, Math.min(1, t)) * length(pts);
	for (let i = 1; i < pts.length; i++) {
		const [x, y] = pts[i - 1];
		const [u, v] = pts[i];
		const seg = Math.hypot(u - x, v - y);
		if (d <= seg || i === pts.length - 1) {
			const f = seg ? Math.min(1, d / seg) : 0;
			return { at: [Math.round(x + (u - x) * f), Math.round(y + (v - y) * f)], dir: [Math.sign(u - x), Math.sign(v - y)] };
		}
		d -= seg;
	}
	return { at: pts[0], dir: [1, 0] };
}

export const snap = (n: number) => Math.round(n / GRID) * GRID;
