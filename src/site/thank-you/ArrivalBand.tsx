import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { train } from '../art/characters';
import { tigerSmall } from '../art/tiger';
import { dusk, layoutScene, paintCatenary, paintLand, paintSky, paintStation, px, scene } from '../art/landscape';
import { paint } from '../art/pixels';
import { Sprite } from '../art/Sprite';
import { sceneScale } from '../art/RailwayScene';
import { stops } from '../catalog';
import { useInView } from './Vignette';

const size = (art: { rows: readonly string[] }) => ({ w: Math.max(...art.rows.map(r => r.length)), h: art.rows.length });
const H = 120;

/**
 * The homage, as a full-width band: the Coding Campfire at dusk, its departure board holding the 26 tickets
 * in their line colours, and the train pulling in when the band scrolls into view. One movement, then it
 * rests; with reduced motion the train is already at the platform. Decorative: the paragraph before it
 * says the same thing.
 */
export function ArrivalBand({ reduced }: { reduced: boolean }) {
	const { ref, near, visible } = useInView('25% 0px');
	const land = useRef<HTMLCanvasElement>(null);
	const [width, setWidth] = useState(0);
	const [arrived, setArrived] = useState(false);

	useLayoutEffect(() => {
		const el = ref.current!;
		setWidth(el.clientWidth);
		const ro = new ResizeObserver(() => setWidth(el.clientWidth));
		ro.observe(el);
		return () => ro.disconnect();
	}, [ref]);

	if (visible && !arrived) setArrived(true);

	const scale = sceneScale(width || 1024);
	const w = Math.max(1, Math.ceil((width || 1024) / scale));
	const t = size(train);
	const layout = layoutScene(w, H, t.w, t.h, w < 240 ? 62 : 88);

	useLayoutEffect(() => {
		const canvas = land.current;
		if (!canvas || !width) return;
		canvas.width = w;
		canvas.height = H;
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		paintSky(ctx, layout, { bands: dusk.skyBands, sun: dusk.sun, sunRing: dusk.sunRing, sunX: 0.2, sunRise: 8 });
		paintLand(ctx, layout, 19);
		paintCatenary(ctx, layout);
		paintStation(ctx, layout);
		// The departure board, over the station window: 26 tickets, two rows of 13, in line colours.
		const bx = layout.platformX + 14;
		const by = layout.platformY - 34;
		const cols = 13;
		const bw = cols * 4 + 3;
		if (bx + bw < w - 2) {
			px(ctx, scene.ink, bx, by, bw, 13);
			px(ctx, scene.wallDark, bx + 1, by + 1, bw - 2, 11);
			stops.forEach((stop, i) => {
				const color = stop.line.color;
				const x = bx + 2 + (i % cols) * 4;
				const y = by + 2 + Math.floor(i / cols) * 5;
				px(ctx, color, x, y, 3, 4);
				px(ctx, scene.windowLit, x, y, 3, 1);
			});
			px(ctx, scene.wallDark, bx + 6, by + 13, 1, 3);
			px(ctx, scene.wallDark, bx + bw - 7, by + 13, 1, 3);
		}
		paint(ctx, tigerSmall, layout.platformX + 5, layout.platformY - 15);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [width, w, near]);

	const travel = (layout.trainX + t.w) * scale;
	const style = { height: H * scale, '--travel': `${-travel}px` } as CSSProperties;
	return (
		<div ref={ref} className="ps-arrival" style={style} aria-hidden="true" data-arrived={arrived || reduced || undefined}>
			{near && (
				<>
					<canvas ref={land} className="ps-arrival__layer ps-pixelated" style={{ width: w * scale, height: H * scale }} />
					<Sprite
						art={train}
						scale={scale}
						className="ps-arrival__train"
						style={{ left: layout.trainX * scale, top: (layout.railY - t.h) * scale }}
					/>
				</>
			)}
		</div>
	);
}
