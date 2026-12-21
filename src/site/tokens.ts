import { palette } from './art/palette';

/**
 * The Coding Campfire colour tokens for TypeScript: chart scales, canvas painting and anything else that needs
 * a hex rather than `var(--ps-…)`. Each key is the CSS custom property without its `--ps-` prefix, in
 * camelCase (`inkSoft` is `--ps-ink-soft`); the values are declared once more in styles/site.css, and
 * site.test.ts fails if the two disagree. Prefer the CSS variable wherever CSS can reach.
 */
export const colors = {
	paper: '#FFF3D6',
	paperDeep: '#FFE9BD',
	paperCard: '#FFFAF0',
	console: '#FFE9BD',
	paperBright: '#FFFCF2',
	white: '#FFFFFF',
	paperDim: '#E9D6C3',
	ink: '#30192A',
	inkSoft: '#5B3F52',
	inkMute: '#7D6573',
	inkLift: '#4A2B3F',
	inkLift2: '#432638',
	active: '#FFCF53',
	activePale: '#FFF6D0',
	signal: '#FF7143',
	link: '#B93412',
	redDeep: palette.R,
	forest: '#286052',
	forestLit: '#3F7F6A',
	forestDeep: palette.F,
	blue: '#3E6FA8',
	sky: palette.b,
	violet: '#5E3F7A',
	stone: palette.s,
	lampOn: '#4FD06A',
	lcd: '#CFE8B4',
	lcdInk: '#3D4A33',
	mint: '#BADEAA',
	peach: '#FFBD94',
	butter: '#FFDF89',
	focus: '#1665BB',
} as const;

export type ColorToken = keyof typeof colors;

/**
 * The night theme: the same tokens after dark (`[data-theme='dark']`, or the system's dark scheme). Paper
 * becomes night ink and ink becomes warm parchment; every fill keeps its hue and flips its lightness, so
 * each pair in the Ink-On-Light Rule still passes AA (ink on a fill, cream on a fill). The LCD, the lamp,
 * stone, sky and the deep shades are lit objects or art and stay as they are. site.css declares each
 * token as `light-dark(<colors>, <nightColors>)`; site.test.ts keeps them equal.
 */
export const nightColors: Record<ColorToken, string> = {
	...colors,
	paper: '#1C1320',
	paperDeep: '#150E18',
	paperCard: '#2E2134',
	console: '#2E2134',
	paperBright: '#2B1F30',
	white: '#352839',
	paperDim: '#5E4757',
	ink: '#F3E4C8',
	inkSoft: '#CDB9A5',
	inkMute: '#A7907F',
	inkLift: '#E4D2B3',
	inkLift2: '#DCC9A9',
	active: '#7D5512',
	activePale: '#33261C',
	signal: '#B0441C',
	link: '#FF8F6E',
	forest: '#8FC7A8',
	forestLit: '#B0DCC2',
	blue: '#8EB4E6',
	violet: '#C3A6E0',
	mint: '#2E4A33',
	peach: '#5A2E22',
	butter: '#4F3E16',
	focus: '#78AEF5',
};

/**
 * The tokens as CSS variables (`vars.forest` is `var(--ps-forest)`), for chart marks that should follow the
 * theme. SVG takes them through `style` (`.style('fill', vars.forest)`), not presentation attributes.
 * Marks drawn on a data colour keep the fixed hex from `colors`.
 */
export const vars = Object.fromEntries(
	Object.keys(colors).map(key => [key, `var(--ps-${key.replace(/[A-Z0-9]/g, c => `-${c.toLowerCase()}`)})`]),
) as Record<ColorToken, string>;
