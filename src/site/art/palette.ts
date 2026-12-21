/**
 * The one palette every Coding Campfire sprite draws from. Sprites are written as rows of single-character
 * keys (see `PixelArt`); `.` is transparent. Keep new art on these keys so the world stays one place.
 */
export const palette = {
	k: '#30192A', // ink: outlines, the darkest shade
	K: '#4A2B3F', // ink, lifted: shading on dark objects
	p: '#FFF3D6', // paper
	P: '#FFE3A8', // paper in shade, cream
	w: '#FFFCF2', // highlight
	y: '#FFCF53', // ticket yellow
	Y: '#E9A33A', // gold, yellow in shade
	o: '#FF7143', // signal orange
	r: '#B93412', // deep red
	R: '#7A2210', // red in shade
	e: '#FFB89A', // peach
	E: '#F08A7A', // rose
	f: '#286052', // forest
	F: '#1C4038', // deep forest
	g: '#4F9A62', // leaf green
	G: '#9BCB7A', // light green
	m: '#BADEAA', // mint
	b: '#8CC4DE', // sky blue
	B: '#3E6FA8', // blue
	n: '#8A4B2A', // wood
	N: '#5C3020', // dark wood
	l: '#C98A4B', // tan, light wood
	s: '#A396A4', // stone grey
	S: '#665869', // dark grey
	v: '#8E6AA8', // violet
	c: '#F2A35E', // ginger
	C: '#D06A2C', // ginger in shade
} as const;

export type PaletteKey = keyof typeof palette;

/**
 * CSS names for the palette, so stylesheets that draw art (a wooden counter, a stone milestone, a payphone)
 * use the same colours as the sprites: key `n` is `var(--ps-art-wood)`. The variables live in
 * styles/palette.css; site.test.ts checks they match.
 */
export const paletteNames: Record<PaletteKey, string> = {
	k: 'ink',
	K: 'ink-lift',
	p: 'paper',
	P: 'paper-shade',
	w: 'highlight',
	y: 'yellow',
	Y: 'gold',
	o: 'orange',
	r: 'red',
	R: 'red-shade',
	e: 'peach',
	E: 'rose',
	f: 'forest',
	F: 'forest-deep',
	g: 'leaf',
	G: 'leaf-light',
	m: 'mint',
	b: 'sky',
	B: 'blue',
	n: 'wood',
	N: 'wood-dark',
	l: 'tan',
	s: 'stone',
	S: 'stone-dark',
	v: 'violet',
	c: 'ginger',
	C: 'ginger-shade',
};

export interface PixelArt {
	/** Rows of palette keys, all the same length; `.` (or a space) is transparent. */
	rows: readonly string[];
}
