import { DATASETS, DATASET_SOURCES, fetchJson } from '../../../../site/datasets';
import * as d3 from 'd3';
import { colors } from '../../../../site/tokens';

export interface GameNode {
	name: string;
	category?: string;
	/** The source stores sales as strings, e.g. "22.7". */
	value?: string | number;
	children?: GameNode[];
	id?: string;
}

export interface Game {
	/** Unique key, `platform/name`: several games appear on more than one platform. */
	key: string;
	name: string;
	platform: string;
	sales: number;
	rank: number;
	platformRank: number;
	platformTotal: number;
}

export const VIDEO_GAMES = DATASETS.videoGames;
/** Attribution link: where the copy in public/data/ came from. */
export const VIDEO_GAMES_SOURCE = DATASET_SOURCES.videoGames;

export interface Platform {
	id: string;
	name: string;
	maker: 'Nintendo' | 'Sony' | 'Microsoft' | 'Other';
	fill: string;
	/** Label colour that passes AA on the fill. */
	text: string;
}

const INK = colors.ink;
const CREAM = colors.paper;

/** Colour is platform; hue family is the maker, so related consoles read as neighbours. */
export const platforms: Platform[] = [
	{ id: 'Wii', name: 'Wii', maker: 'Nintendo', fill: '#FF7143', text: INK },
	{ id: 'DS', name: 'Nintendo DS', maker: 'Nintendo', fill: '#FFCF53', text: INK },
	{ id: 'GB', name: 'Game Boy', maker: 'Nintendo', fill: '#E9A33A', text: INK },
	{ id: '3DS', name: 'Nintendo 3DS', maker: 'Nintendo', fill: '#FFB89A', text: INK },
	{ id: 'NES', name: 'NES', maker: 'Nintendo', fill: '#B93412', text: CREAM },
	{ id: 'SNES', name: 'Super NES', maker: 'Nintendo', fill: '#7A2210', text: CREAM },
	{ id: 'N64', name: 'Nintendo 64', maker: 'Nintendo', fill: '#F08A7A', text: INK },
	{ id: 'GBA', name: 'Game Boy Advance', maker: 'Nintendo', fill: '#D9752F', text: INK },
	{ id: 'PS', name: 'PlayStation', maker: 'Sony', fill: '#3E6FA8', text: CREAM },
	{ id: 'PS2', name: 'PlayStation 2', maker: 'Sony', fill: '#8CC4DE', text: INK },
	{ id: 'PS3', name: 'PlayStation 3', maker: 'Sony', fill: '#24466E', text: CREAM },
	{ id: 'PS4', name: 'PlayStation 4', maker: 'Sony', fill: '#6A9BD0', text: INK },
	{ id: 'PSP', name: 'PSP', maker: 'Sony', fill: '#C4DFEC', text: INK },
	{ id: 'X360', name: 'Xbox 360', maker: 'Microsoft', fill: '#286052', text: CREAM },
	{ id: 'XB', name: 'Xbox', maker: 'Microsoft', fill: '#9BCB7A', text: INK },
	{ id: 'XOne', name: 'Xbox One', maker: 'Microsoft', fill: '#5DA56E', text: INK },
	{ id: 'PC', name: 'PC', maker: 'Other', fill: '#5E3F7A', text: CREAM },
	{ id: '2600', name: 'Atari 2600', maker: 'Other', fill: '#A396A4', text: INK },
];

export const platformById = new Map(platforms.map(p => [p.id, p]));
export const makers = ['Nintendo', 'Sony', 'Microsoft', 'Other'] as const;

const fallback: Platform = { id: '?', name: 'Other', maker: 'Other', fill: '#A396A4', text: INK };
export const platformOf = (id: string | undefined) => platformById.get(id ?? '') ?? { ...fallback, id: id ?? '?', name: id ?? '?' };

export interface Dataset {
	root: GameNode;
	games: Game[];
	byKey: Map<string, Game>;
}

export const gameKey = (platform: string, name: string) => `${platform}/${name}`;

let pending: Promise<Dataset> | null = null;

export function loadDataset(): Promise<Dataset> {
	pending ??= fetchJson<GameNode>(VIDEO_GAMES)
		.then(root => {
			if (!root?.children) throw new Error('Empty response');
			const flat = root.children.flatMap(p =>
				(p.children ?? []).map(g => ({ name: g.name, platform: g.category ?? p.name, sales: Number(g.value) })),
			);
			const totals = d3.rollup(flat, v => d3.sum(v, g => g.sales), g => g.platform);
			const sorted = [...flat].sort((a, b) => b.sales - a.sales);
			const games: Game[] = sorted.map((g, i) => ({
				...g,
				key: gameKey(g.platform, g.name),
				rank: i + 1,
				platformRank: sorted.filter(o => o.platform === g.platform).indexOf(g) + 1,
				platformTotal: totals.get(g.platform) ?? 0,
			}));
			return { root, games, byKey: new Map(games.map(g => [g.key, g])) };
		})
		.catch(error => {
			pending = null;
			throw error;
		});
	return pending;
}

export const formatSales = (v: number) => v.toFixed(2).replace(/0$/, '');

/** Sales as a locale-formatted number: one to two decimals, as the source prints them. */
export const salesFormat = (number: (v: number, o?: Intl.NumberFormatOptions) => string) => (v: number) =>
	number(v, { minimumFractionDigits: 1, maximumFractionDigits: 2 });
