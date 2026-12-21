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
	// A one-colour sprite in ink or link red is a glyph: at night it takes the colour of the text around it.
	const glyph = paths.length === 1 && (paths[0].key === 'k' || paths[0].key === 'r');
	return (
		<svg
			className={glyph ? `ps-glyph ${className ?? ''}`.trim() : className}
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
