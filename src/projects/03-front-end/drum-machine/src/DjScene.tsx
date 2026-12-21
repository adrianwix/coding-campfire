import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { djCat, djCatNod, djDeck, lantern, stationSign, train } from '../../../../site/art/characters';
import { layoutScene, paintClouds, paintLand, paintSky, px, scene } from '../../../../site/art/landscape';
import { paint } from '../../../../site/art/pixels';
import { Sprite } from '../../../../site/art/Sprite';
import { useReducedMotion } from '../../../../site/art/useScenery';
import type { PixelArt } from '../../../../site/art/palette';

const size = (art: PixelArt) => ({ w: Math.max(...art.rows.map(r => r.length)), h: art.rows.length });

const dusk = ['#5B3E7E', '#71488A', '#8A5294', '#A65E98', '#C26C96', '#DB7E8E', '#EE9584', '#F9AF80'];
const BARS = 6;
const LEVELS = 9;

export interface Hit {
	/** Increments on every strike. */
	n: number;
	pad: number;
}

/**
 * The platform DJ: a ginger cat in headphones at the decks under the station canopy at dusk, a train
 * waiting behind. Nothing loops; the cat nods, the meter jumps and square stars burst only on a strike.
 */
export function DjScene({ hit, compact }: { hit: Hit; compact: boolean }) {
	const box = useRef<HTMLDivElement>(null);
	const canvas = useRef<HTMLCanvasElement>(null);
	const [width, setWidth] = useState(0);
	const [nod, setNod] = useState(false);
	const [levels, setLevels] = useState<number[]>(() => Array(BARS).fill(1));
	const [stars, setStars] = useState<{ id: number; x: number; y: number }[]>([]);
	const reduced = useReducedMotion();

	useLayoutEffect(() => {
		const el = box.current!;
		setWidth(el.clientWidth);
		const ro = new ResizeObserver(() => setWidth(el.clientWidth));
		ro.observe(el);
		return () => ro.disconnect();
	}, []);

	const scale = width >= 560 ? 3 : 2;
	const H = compact ? 74 : 112;
	const w = Math.max(120, Math.ceil((width || 600) / scale));
	const floorY = H - (compact ? 12 : 18);
	const desk = size(djDeck);
	const cat = size(djCat);
	const deskX = Math.round(w * 0.46 - desk.w / 2);
	const deskY = H - desk.h - (compact ? 1 : 3);
	// The artist's registration: the deck's top-left sits at (cat.x − 14, cat.y + 33), paws on its back edge.
	const catX = deskX + 14;
	const catY = deskY - 33;
	const meterX = w - BARS * 5 - 6;

	useLayoutEffect(() => {
		const c = canvas.current;
		if (!c || !width) return;
		c.width = w;
		c.height = H;
		const ctx = c.getContext('2d')!;
		const t = size(train);
		const layout = { ...layoutScene(w, H, t.w, t.h, 0), railY: floorY - 6 };
		paintSky(ctx, layout, { bands: dusk, sunX: 0.62, sunRise: compact ? 6 : 16, sun: '#FF9A52', sunRing: '#FFC27A', sunRadius: compact ? 9 : 13 });
		paintClouds(ctx, w, Math.round(H * 0.7), 11);
		paintLand(ctx, layout, 5);
		// Dusk: fold violet into the land before the lit objects go on.
		ctx.globalCompositeOperation = 'multiply';
		ctx.fillStyle = '#D9B3E0';
		ctx.fillRect(0, 0, w, H);
		ctx.globalCompositeOperation = 'source-over';
		paint(ctx, train, w - Math.min(t.w, Math.round(w * 0.42)), layout.railY - t.h);
		// Platform floor: boards with a tactile edge.
		px(ctx, scene.tactile, 0, floorY, w, 1);
		px(ctx, scene.ink, 0, floorY + 1, w, 1);
		px(ctx, '#B98A5C', 0, floorY + 2, w, H - floorY - 2);
		for (let y = floorY + 4; y < H; y += 3) px(ctx, '#8F6440', 0, y, w, 1);
		for (let x = 3; x < w; x += 13) px(ctx, '#8F6440', x + ((x / 13) % 2 ? 6 : 0), floorY + 2, 1, H - floorY - 2);
		// Canopy on the left: beam, post, sign and lantern.
		px(ctx, scene.wallDark, 0, 0, Math.round(w * 0.38), 5);
		px(ctx, scene.wallLit, 0, 4, Math.round(w * 0.38), 1);
		px(ctx, scene.wallDark, 7, 0, 4, floorY);
		px(ctx, scene.wallLit, 7, 0, 1, floorY);
		if (!compact) paint(ctx, stationSign, 1, Math.round(H * 0.24));
		paint(ctx, lantern, 24, 5);
	}, [width, w, H, floorY, compact]);

	useEffect(() => {
		if (hit.n === 0) return;
		// The meter jumps; louder pads (kick, crash) reach higher.
		const base = [8, 6, 5, 4, 7, 3, 9, 6, 7][hit.pad] ?? 6;
		setLevels(Array.from({ length: BARS }, (_, i) => Math.max(1, Math.min(LEVELS, base - Math.abs(i - 2) + Math.round(Math.random() * 2)))));
		if (reduced) {
			const id = window.setTimeout(() => setLevels(Array(BARS).fill(1)), 300);
			return () => window.clearTimeout(id);
		}
		setNod(true);
		const born = Array.from({ length: 4 }, (_, i) => ({
			id: hit.n * 10 + i,
			x: catX - 8 + Math.round(Math.random() * (cat.w + 16)),
			y: catY + Math.round(Math.random() * cat.h * 0.6),
		}));
		setStars(s => [...s.slice(-12), ...born]);
		const unNod = window.setTimeout(() => setNod(false), 140);
		const decay = window.setInterval(() => setLevels(ls => ls.map(l => Math.max(1, l - 1))), 70);
		const clear = window.setTimeout(() => {
			window.clearInterval(decay);
			setStars(s => s.filter(star => !born.includes(star)));
		}, 620);
		return () => {
			window.clearTimeout(unNod);
			window.clearTimeout(clear);
			window.clearInterval(decay);
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [hit.n]);

	const style = { height: H * scale, '--px': `${scale}px` } as CSSProperties;
	return (
		<div ref={box} className="dm-scene" style={style}>
			<canvas ref={canvas} className="dm-scene__layer ps-pixelated" style={{ width: w * scale, height: H * scale }} aria-hidden="true" />
			<Sprite art={nod ? djCatNod : djCat} scale={scale} className="dm-scene__sprite" style={{ left: catX * scale, top: catY * scale }} />
			<Sprite art={djDeck} scale={scale} className="dm-scene__sprite" style={{ left: deskX * scale, top: deskY * scale }} />
			<svg
				className="dm-scene__sprite"
				aria-hidden="true"
				width={BARS * 5 * scale}
				height={LEVELS * 3 * scale}
				viewBox={`0 0 ${BARS * 5} ${LEVELS * 3}`}
				shapeRendering="crispEdges"
				style={{ left: meterX * scale, top: (floorY - LEVELS * 3 - 1) * scale }}
			>
				{levels.flatMap((level, b) =>
					Array.from({ length: level }, (_, i) => (
						<rect key={`${b}-${i}`} x={b * 5} y={(LEVELS - 1 - i) * 3} width={4} height={2} fill={i >= LEVELS - 2 ? '#FF7143' : '#FFCF53'} stroke="none" />
					)),
				)}
			</svg>
			{stars.map(star => (
				<i key={star.id} className="dm-star" style={{ left: star.x * scale, top: star.y * scale }} />
			))}
		</div>
	);
}
