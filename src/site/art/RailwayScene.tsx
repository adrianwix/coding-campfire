import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { catFrames, catSitBlink, lantern, stationSign, train, bench } from './characters';
import { layoutScene, paintCatenary, paintClouds, paintLand, paintSky, paintStation } from './landscape';
import { paint } from './pixels';
import { Sprite } from './Sprite';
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

// Tail swish, then a long rest with one blink: the cat is relaxed, not twitchy.
const CAT_SEQUENCE = [0, 1, 2, 1, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 1, 2, 1, 0, 0, 0, 0, 0, 0, 0];
const catArt = [...catFrames, catSitBlink];

/**
 * The golden-hour railway: sky, drifting clouds, mountains, forest, track, catenary, the train at the
 * platform and the ginger cat waiting on it. Layout is anchored on the platform at the right edge, so
 * the train's cab and the cat stay in frame at every width; the rear of the train runs off the left
 * edge on phones.
 */
export function RailwayScene({ children, className = '' }: { children?: ReactNode; className?: string }) {
	const box = useRef<HTMLDivElement>(null);
	const sky = useRef<HTMLCanvasElement>(null);
	const clouds = useRef<HTMLCanvasElement>(null);
	const land = useRef<HTMLCanvasElement>(null);
	const [width, setWidth] = useState(0);
	const { moving, paused, reduced, togglePaused } = useScenery();
	const step = useFrames(CAT_SEQUENCE.length, 240, moving);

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
	const layout = layoutScene(w, H, t.w, t.h, w < 240 ? 62 : 88);
	const cat = size(catFrames[0]);
	const catX = layout.platformX + 4;
	const catY = layout.platformY - cat.h + 1;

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
		draw(sky.current, w, ctx => paintSky(ctx, layout));
		draw(clouds.current, w * 2, ctx => paintClouds(ctx, w, H));
		draw(land.current, w, ctx => {
			paintLand(ctx, layout);
			paintCatenary(ctx, layout);
			paint(ctx, train, layout.trainX, layout.railY - t.h);
			paintStation(ctx, layout);
			const s = size(stationSign);
			const signX = layout.platformX + 22;
			if (signX + s.w < w - 10) paint(ctx, stationSign, signX, layout.platformY - s.h);
			const b = size(bench);
			const benchX = layout.platformX + 50;
			if (benchX + b.w < w - 9) paint(ctx, bench, benchX, layout.platformY - b.h + 1);
			const l = size(lantern);
			paint(ctx, lantern, layout.platformX + 14, layout.platformY - 32 - l.h + 1);
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [width, w, H]);

	const style = {
		'--scene-scale': scale,
		'--scene-w': `${w * scale}px`,
		height: H * scale,
	} as CSSProperties;

	return (
		<div ref={box} className={`ps-scene ${className}`} style={style} data-moving={moving || undefined}>
			<div className="ps-scene__art" role="img" aria-label="A red and cream local train waits at a small mountain station at sunset; a ginger cat sits on the platform watching it.">
				<canvas ref={sky} className="ps-scene__layer ps-pixelated" style={{ width: w * scale, height: H * scale }} />
				<div
					className="ps-scene__clouds"
					style={{
						width: w * 2 * scale,
						// One art pixel per step, so the clouds never land between pixels.
						animation: reduced ? 'none' : `ps-drift ${w * 0.9}s steps(${w}) infinite`,
						animationPlayState: moving ? 'running' : 'paused',
					}}
				>
					<canvas ref={clouds} className="ps-scene__layer ps-pixelated" style={{ width: w * 2 * scale, height: H * scale }} />
				</div>
				<canvas ref={land} className="ps-scene__layer ps-pixelated" style={{ width: w * scale, height: H * scale }} />
				<Sprite
					art={catArt[CAT_SEQUENCE[step]]}
					scale={scale}
					className="ps-scene__cat"
					style={{ left: catX * scale, top: catY * scale }}
				/>
			</div>
			{children}
			<SceneryToggle paused={paused} reduced={reduced} onToggle={togglePaused} className="ps-scene__toggle" />
		</div>
	);
}
