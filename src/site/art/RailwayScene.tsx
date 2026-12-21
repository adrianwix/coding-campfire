import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { catFrames, catSitBlink, lantern, stationSign, train, bench } from './characters';
import { bakeFirelight, campWidth, dayLight, layoutCamp, nightLight, paintCamp, paintFireFrame, type CampLight, type Firelight } from './camp';
import { layoutScene, night, paintCatenary, paintClouds, paintLand, paintSky, paintStation, scene } from './landscape';
import { distant, isLit, lampGlow, paintNightSky, paintTwinkles, relightCanvas, twinkleStars, type Lit } from './night';
import { palette } from './palette';
import { paint } from './pixels';
import { useTheme } from '../theme';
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
	const stars = useRef<HTMLCanvasElement>(null);
	const baked = useRef<{ fire: Firelight; light: CampLight; stars: { x: number; y: number; phase: number }[] } | null>(null);
	const dark = useTheme() === 'dark';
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
		draw(sky.current, w, ctx => (dark ? paintNightSky(ctx, layout) : paintSky(ctx, layout, { bands: scene.lateSkyBands, sunRise: 18 })));
		draw(clouds.current, w * 2, ctx =>
			paintClouds(ctx, w, H, 3, dark ? { light: night.cloudLight, body: night.cloud, shade: night.cloudShade } : undefined),
		);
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
			const lanternX = layout.platformX + 14;
			const lanternY = layout.platformY - 32 - l.h + 1;
			paint(ctx, lantern, lanternX, lanternY);
			if (!dark) {
				const light = dayLight(camp);
				baked.current = { fire: bakeFirelight(ctx, layout, camp, light), light, stars: [] };
				return;
			}
			// Night: the lantern and the fire light what is near them, and glass and flame keep their glow.
			const lamps = [lampGlow(lanternX + 3, lanternY + 7)];
			const glass = new Set([palette.y, palette.Y, palette.w]);
			const trainTop = layout.railY - t.h;
			const lit: Lit[] = [
				// The train's window band (rows 14–18 of the sprite) and its headlamp (rows 24–25).
				{ x: layout.trainX, y: trainTop + 14, w: t.w, h: 5, colors: glass },
				{ x: layout.trainX, y: trainTop + 24, w: t.w, h: 2, colors: glass },
				{ x: lanternX, y: lanternY, w: l.w, h: l.h, colors: new Set([...glass, palette.o]) },
				// The station's window (see paintStation).
				{ x: layout.platformX + 40, y: layout.platformY - 28, w: 22, h: 16, colors: new Set([scene.window, scene.windowLit]) },
			];
			const light = nightLight(camp, lamps, (day, x, y) => distant.has(day) || isLit(lit, day, x, y));
			const fireBake = bakeFirelight(ctx, layout, camp, light);
			relightCanvas(ctx, w, H, lamps, lit);
			baked.current = { fire: fireBake, light, stars: twinkleStars(layout, ctx) };
		});
		draw(fire.current, w, () => {});
		draw(stars.current, w, () => {});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [width, w, H, dark]);

	// The camp's moving layer: firelight, flames, embers and the cat. Paused or reduced, `tick` stays at 0.
	useLayoutEffect(() => {
		const ctx = fire.current?.getContext('2d');
		const b = baked.current;
		if (!width || !ctx || !b) return;
		paintFireFrame(ctx, layout, camp, b.fire, b.light, tick, cat);
		const starCtx = stars.current?.getContext('2d');
		if (starCtx) paintTwinkles(starCtx, layout, b.stars, tick);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [width, w, H, tick, dark]);

	const style = {
		'--scene-scale': scale,
		'--scene-w': `${w * scale}px`,
		height: H * scale,
	} as CSSProperties;

	return (
		<div ref={box} className={`ps-scene ${className}`} style={style} data-moving={moving || undefined}>
			<div className="ps-scene__art" role="img" aria-label={
					dark
						? "A red and cream local train waits at a small mountain station under the moon; past the platform's end, a ginger cat sits by a campfire, between a log and a tent."
						: "A red and cream local train waits at a small mountain station at sunset; past the platform's end, a ginger cat sits by a campfire, between a log and a tent."
				}>
				<canvas ref={sky} className="ps-scene__layer ps-pixelated" style={{ width: w * scale, height: H * scale }} />
				<canvas ref={stars} className="ps-scene__layer ps-pixelated" style={{ width: w * scale, height: H * scale }} />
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
