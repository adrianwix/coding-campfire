import type { CSSProperties } from 'react';
import type { PixelArt } from './palette';
import { toPaths } from './pixels';

interface SpriteProps {
	art: PixelArt;
	/** Whole-number scale: every art pixel becomes `scale` × `scale` screen pixels. */
	scale?: number;
	className?: string;
	style?: CSSProperties;
	/** Accessible name; leave it out for decorative art. */
	label?: string;
	flip?: boolean;
}

/** Renders pixel art as crisp SVG at an integer scale. */
export function Sprite({ art, scale = 1, className, style, label, flip }: SpriteProps) {
	const { w, h, paths } = toPaths(art);
	return (
		<svg
			className={className}
			style={style}
			width={w * scale}
			height={h * scale}
			viewBox={`0 0 ${w} ${h}`}
			shapeRendering="crispEdges"
			role={label ? 'img' : undefined}
			aria-label={label}
			aria-hidden={label ? undefined : true}
			focusable="false"
		>
			<g transform={flip ? `translate(${w} 0) scale(-1 1)` : undefined}>
				{paths.map(p => (
					<path key={p.key} data-px={p.key} fill={p.fill} d={p.d} />
				))}
			</g>
		</svg>
	);
}
