import { projects, sections, type Project } from './projects';
import { colors } from './tokens';

/** The six railway lines of the index, one per curriculum section. */
export interface Line {
	id: string;
	/** Section id in projects.ts. */
	section: string;
	name: string;
	/** Stub colour, with the text colour that passes AA on it. */
	color: string;
	text: string;
}

export const lines: Line[] = [
	{ id: 'algorithms', section: '02-algorithms', name: 'Algorithms', color: colors.blue, text: colors.paper },
	{ id: 'front-end', section: '03-front-end', name: 'Front End', color: colors.signal, text: colors.ink },
	{ id: 'data', section: '04-data-visualization', name: 'Data', color: colors.forest, text: colors.paper },
	{ id: 'apis', section: '05-apis', name: 'APIs', color: colors.link, text: colors.paper },
	{ id: 'security-qa', section: '06-security-qa', name: 'Security & QA', color: colors.violet, text: colors.paper },
	{ id: 'hackathon', section: '07-hackathon', name: 'Hackathon', color: colors.active, text: colors.ink },
];

/** Short, meaningful ticket names; the full title stays on the project page. */
const shortNames: Record<string, string> = {
	'palindrome-checker': 'Palindromes',
	'roman-numeral-converter': 'Roman Numerals',
	'caesars-cipher': 'Caesar Cipher',
	'telephone-number-validator': 'Phone Validator',
	'cash-register': 'Cash Register',
	'random-quote-machine': 'Quote Machine',
	'markdown-previewer': 'Markdown',
	'drum-machine': 'Drum Machine',
	'javascript-calculator': 'Calculator',
	'pomodoro-clock': 'Pomodoro',
	'bar-chart': 'GDP Chart',
	'scatterplot-graph': 'Cycling Times',
	'heat-map': 'Heat Map',
	'choropleth-map': 'County Map',
	'treemap-diagram': 'Game Sales',
	'timestamp-microservice': 'Timestamp',
	'request-header-parser-microservice': 'Header Parser',
	'url-shortener-microservice': 'URL Shortener',
	'exercise-tracker': 'Exercise Log',
	'file-metadata-microservice': 'File Metadata',
	'metric-imperial-converter': 'Unit Converter',
	'issue-tracker': 'Issue Tracker',
	'personal-library': 'Library',
	'stock-price-checker': 'Stock Prices',
	'anonymous-message-board': 'Message Board',
	'video-audio-matcher': 'Video Matcher',
};

export interface Stop {
	project: Project;
	/** 1-based position in the README order, e.g. 8 for the Drum Machine. */
	index: number;
	/** Two-digit ticket number, e.g. "08". */
	number: string;
	short: string;
	line: Line;
}

const lineBySection = new Map(lines.map(l => [l.section, l]));

export const stops: Stop[] = projects.map((project, i) => {
	const section = sections.find(s => s.projects.includes(project))!;
	const line = lineBySection.get(section.id);
	if (!line) throw new Error(`No line for section ${section.id}`);
	return {
		project,
		index: i + 1,
		number: String(i + 1).padStart(2, '0'),
		short: shortNames[project.slug] ?? project.title,
		line,
	};
});

export const stopBySlug = new Map(stops.map(s => [s.project.slug, s]));

export function stopsOnLine(lineId: string): Stop[] {
	return stops.filter(s => s.line.id === lineId);
}

/** The next project in index order, wrapping from 26 back to 01. */
export function nextStop(slug: string): Stop {
	const i = stops.findIndex(s => s.project.slug === slug);
	return stops[(i + 1) % stops.length];
}

/** The previous project in index order, wrapping from 01 back to 26. */
export function prevStop(slug: string): Stop {
	const i = stops.findIndex(s => s.project.slug === slug);
	return stops[(i - 1 + stops.length) % stops.length];
}

/** The stop a pathname belongs to (`/drum-machine`, `/video-audio-matcher/match/1`). */
export function stopForPath(pathname: string): Stop | undefined {
	const first = pathname.replace(/^\/+/, '').split('/')[0];
	return stopBySlug.get(first);
}

export const filterIds = ['all', ...lines.map(l => l.id)] as const;
export function isFilter(value: string | null): value is string {
	return value !== null && (filterIds as readonly string[]).includes(value);
}
