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
