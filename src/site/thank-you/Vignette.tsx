import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { useFrames } from '../art/useScenery';
import { LOOP, VIGNETTE_H, VIGNETTE_W } from './scenes';

/** Whole-number scale that fits the column: 1 only below 320 px, 2 on phones, 3 from 480 px. */
export function vignetteScale(width: number): number {
	return Math.max(1, Math.min(3, Math.floor(width / VIGNETTE_W)));
}

/** Watches an element: `near` once it comes within a screen of the viewport, `visible` while it is on screen. */
export function useInView(margin = '50% 0px') {
	const ref = useRef<HTMLDivElement>(null);
	const [near, setNear] = useState(false);
	const [visible, setVisible] = useState(false);
	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		if (!('IntersectionObserver' in window)) {
			setNear(true);
			setVisible(true);
			return;
		}
		const nearIo = new IntersectionObserver(([entry]) => {
			if (entry.isIntersecting) {
				setNear(true);
				nearIo.disconnect();
			}
		}, { rootMargin: margin });
		const seenIo = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
		nearIo.observe(el);
		seenIo.observe(el);
		return () => {
			nearIo.disconnect();
			seenIo.disconnect();
		};
	}, [margin]);
	return { ref, near, visible };
}

/**
 * One painted vignette. The frame keeps its size from the first layout, so nothing shifts; the canvas is
 * only created and painted once the vignette nears the viewport, and frames only advance while it is on
 * screen and scenery may move. Decorative: the story is all in the text beside it.
 */
export function Vignette({
	paint,
	moving,
	ms = 180,
	className = '',
}: {
	paint: (ctx: CanvasRenderingContext2D, frame: number) => void;
	moving: boolean;
	ms?: number;
	className?: string;
}) {
	const { ref, near, visible } = useInView();
	const canvas = useRef<HTMLCanvasElement>(null);
	const [width, setWidth] = useState(0);
	const frame = useFrames(LOOP, ms, moving && visible);

	useLayoutEffect(() => {
		const el = ref.current!;
		setWidth(el.clientWidth);
		const ro = new ResizeObserver(() => setWidth(el.clientWidth));
		ro.observe(el);
		return () => ro.disconnect();
	}, [ref]);

	useEffect(() => {
		const ctx = canvas.current?.getContext('2d');
		if (!ctx) return;
		ctx.clearRect(0, 0, VIGNETTE_W, VIGNETTE_H);
		paint(ctx, frame);
	}, [paint, frame, near]);

	// The frame's 2 px rule on each side has to fit too.
	const scale = vignetteScale((width || VIGNETTE_W * 2 + 4) - 4);
	const style = { width: VIGNETTE_W * scale, height: VIGNETTE_H * scale } as CSSProperties;
	return (
		<div ref={ref} className={`ps-vignette ${className}`} aria-hidden="true">
			<div className="ps-vignette__frame" style={style}>
				{near && <canvas ref={canvas} width={VIGNETTE_W} height={VIGNETTE_H} className="ps-pixelated" style={style} />}
			</div>
		</div>
	);
}
