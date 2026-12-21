import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { catFrames, catSitBlink, lantern, stationSign, train, bench } from './characters';
import { bakeFirelight, campWidth, layoutCamp, paintCamp, paintFireFrame, type Firelight } from './camp';
import { layoutScene, paintCatenary, paintClouds, paintLand, paintSky, paintStation, scene } from './landscape';
import { paint } from './pixels';
import { SceneryToggle } from './SceneryToggle';
import { useFrames, useScenery } from './useScenery';
import type { PixelArt } from './palette';


const size = (art: PixelArt) => ({ w: Math.max(...art.rows.map(r => r.length)), h: art.rows.length });

/** Whole-number scale for a container width: 2 on phones and tablets, 3 on laptops, 4 on large screens. */
export function sceneScale(width: number): number {
	if (width >= 1600) return 4;
	if (width >= 1000) return 3;
	return 2;
}

// The fire flickers every tick; the cat moves every other tick. Tail swish, then a long rest with one
// blink: the cat is relaxed, not twitchy.
const TICK_MS = 120;
const CAT_SEQUENCE = [0, 1, 2, 1, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 1, 2, 1, 0, 0, 0, 0, 0, 0, 0];
const catArt = [...catFrames, catSitBlink];

/**
 * The campfire station: sky, drifting clouds, mountains, forest, track, catenary, the train at the
 * platform and, past the platform's end, a camp where the ginger cat sits by the fire. Layout is anchored
 * on the right edge, so the camp, the station and the train's cab stay in frame at every width; the rear
 * of the train runs off the left edge on phones.
 */
export function RailwayScene({ children, className = '' }: { children?: ReactNode; className?: string }) {
	const box = useRef<HTMLDivElement>(null);
	const sky = useRef<HTMLCanvasElement>(null);
	const clouds = useRef<HTMLCanvasElement>(null);
	const land = useRef<HTMLCanvasElement>(null);
	const fire = useRef<HTMLCanvasElement>(null);
	const light = useRef<Firelight | null>(null);
	const [width, setWidth] = useState(0);
	const { moving, paused, reduced, togglePaused } = useScenery();
	const tick = useFrames(CAT_SEQUENCE.length * 2 * 4, TICK_MS, moving);

	useLayoutEffect(() => {
		const el = box.current!;
		setWidth(el.clientWidth);
		const ro = new ResizeObserver(() => setWidth(el.clientWidth));
		ro.observe(el);
		return () => ro.disconnect();
	}, []);

	const scale = sceneScale(width || 1024);
	// Wide screens set the title in the sky, so the land sits lower.
	const H = (width || 1024) >= 1180 ? 150 : 120;
	const w = Math.max(1, Math.ceil((width || 1024) / scale));
	const t = size(train);
	const layout = layoutScene(w, H, t.w, t.h, w < 240 ? 62 : 88, campWidth(w));
	const camp = layoutCamp(layout);
	const cat = catArt[CAT_SEQUENCE[Math.floor(tick / 2) % CAT_SEQUENCE.length]];

	useLayoutEffect(() => {
		if (!width) return;
		const draw = (canvas: HTMLCanvasElement | null, cw: number, fn: (ctx: CanvasRenderingContext2D) => void) => {
			if (!canvas) return;
			canvas.width = cw;
			canvas.height = H;
			const ctx = canvas.getContext('2d');
			if (!ctx) return;
			ctx.clearRect(0, 0, cw, H);
			fn(ctx);
		};
		draw(sky.current, w, ctx => paintSky(ctx, layout, { bands: scene.lateSkyBands, sunRise: 18 }));
		draw(clouds.current, w * 2, ctx => paintClouds(ctx, w, H));
		draw(land.current, w, ctx => {
			paintLand(ctx, layout);
			paintCamp(ctx, layout, camp);
			paintCatenary(ctx, layout);
			paint(ctx, train, layout.trainX, layout.railY - t.h);
			paintStation(ctx, layout);
			const end = layout.platformEnd;
			const s = size(stationSign);
			const signX = layout.platformX + 22;
			if (signX + s.w < end - 10) paint(ctx, stationSign, signX, layout.platformY - s.h);
			const b = size(bench);
			const benchX = layout.platformX + 50;
			if (benchX + b.w < end - 9) paint(ctx, bench, benchX, layout.platformY - b.h + 1);
			const l = size(lantern);
			paint(ctx, lantern, layout.platformX + 14, layout.platformY - 32 - l.h + 1);
			light.current = bakeFirelight(ctx, layout, camp);
		});
		draw(fire.current, w, () => {});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [width, w, H]);

	// The camp's moving layer: firelight, flames, embers and the cat. Paused or reduced, `tick` stays at 0.
	useLayoutEffect(() => {
		const ctx = fire.current?.getContext('2d');
		if (!width || !ctx || !light.current) return;
		paintFireFrame(ctx, layout, camp, light.current, tick, cat);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [width, w, H, tick]);

	const style = {
		'--scene-scale': scale,
		'--scene-w': `${w * scale}px`,
		height: H * scale,
	} as CSSProperties;

	return (
		<div ref={box} className={`ps-scene ${className}`} style={style} data-moving={moving || undefined}>
			<div className="ps-scene__art" role="img" aria-label="A red and cream local train waits at a small mountain station at sunset; past the platform's end, a ginger cat sits by a campfire, between a log and a tent.">
				<canvas ref={sky} className="ps-scene__layer ps-pixelated" style={{ width: w * scale, height: H * scale }} />
				<div
					className="ps-scene__clouds"
					style={{
						width: w * 2 * scale,
						// One art pixel per step, so the clouds never land between pixels.
						animationName: reduced ? 'none' : 'ps-drift',
						animationDuration: `${w * 0.9}s`,
						animationTimingFunction: `steps(${w})`,
						animationIterationCount: 'infinite',
						animationPlayState: moving ? 'running' : 'paused',
					}}
				>
					<canvas ref={clouds} className="ps-scene__layer ps-pixelated" style={{ width: w * 2 * scale, height: H * scale }} />
				</div>
				<canvas ref={land} className="ps-scene__layer ps-pixelated" style={{ width: w * scale, height: H * scale }} />
				<canvas ref={fire} className="ps-scene__layer ps-pixelated" style={{ width: w * scale, height: H * scale }} />
			</div>
			{children}
			<SceneryToggle paused={paused} reduced={reduced} onToggle={togglePaused} className="ps-scene__toggle" />
		</div>
	);
}
