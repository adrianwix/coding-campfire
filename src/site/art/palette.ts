/**
 * The one palette every Pixel Station sprite draws from. Sprites are written as rows of single-character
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

export interface PixelArt {
	/** Rows of palette keys, all the same length; `.` (or a space) is transparent. */
	rows: readonly string[];
}
