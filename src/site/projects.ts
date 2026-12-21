import type { ComponentType } from 'react';
import { nodePorts } from '../backend/ports';

export type ProjectKind = 'algorithm' | 'app' | 'chart' | 'api' | 'hackathon';

export interface Project {
	/** Route slug and folder name, e.g. `drum-machine` -> `/drum-machine`. */
	slug: string;
	title: string;
	kind: ProjectKind;
	/** Folder of the project below the repo root. */
	dir: string;
	/** Algorithms: the exported functions. */
	functions?: string[];
	/** Backends: default port of the Node server. */
	port?: number;
	/** The route renders its own nested routes (mounted at `/<slug>/*`). */
	nested?: boolean;
	/** Lazy route component. */
	load: () => Promise<{ default: ComponentType }>;
}

export interface Section {
	id: string;
	title: string;
	projects: Project[];
}

const dir = (section: string, slug: string) => `src/projects/${section}/${slug}`;
const algorithm = (slug: string, title: string, functions: string[], load: Project['load']): Project => ({
	slug, title, kind: 'algorithm', dir: dir('02-algorithms', slug), functions, load,
});
const api = (section: string, slug: string, title: string, load: Project['load'], nested = false): Project => ({
	slug, title, kind: 'api', dir: dir(section, slug), port: nodePorts[slug], nested, load,
});

/** In the order of the root README. */
export const sections: Section[] = [
	{
		id: '02-algorithms',
		title: 'JavaScript Algorithms and Data Structures',
		projects: [
			algorithm('palindrome-checker', 'Palindrome Checker', ['palindrome(str)'], () => import('../projects/02-algorithms/palindrome-checker/Route')),
			algorithm('roman-numeral-converter', 'Roman Numeral Converter', ['convertToRoman(num)'], () => import('../projects/02-algorithms/roman-numeral-converter/Route')),
			algorithm('caesars-cipher', 'Caesars Cipher', ['rot13(str)'], () => import('../projects/02-algorithms/caesars-cipher/Route')),
			algorithm('telephone-number-validator', 'Telephone Number Validator', ['telephoneCheck(str)'], () => import('../projects/02-algorithms/telephone-number-validator/Route')),
			algorithm('cash-register', 'Cash Register', ['checkCashRegister(price, cash, cid)'], () => import('../projects/02-algorithms/cash-register/Route')),
		],
	},
	{
		id: '03-front-end',
		title: 'Front End Libraries',
		projects: [
			{ slug: 'random-quote-machine', title: 'Random Quote Machine', kind: 'app', dir: dir('03-front-end', 'random-quote-machine'), load: () => import('../projects/03-front-end/random-quote-machine/Route') },
			{ slug: 'markdown-previewer', title: 'Markdown Previewer', kind: 'app', dir: dir('03-front-end', 'markdown-previewer'), load: () => import('../projects/03-front-end/markdown-previewer/Route') },
			{ slug: 'drum-machine', title: 'Drum Machine', kind: 'app', dir: dir('03-front-end', 'drum-machine'), load: () => import('../projects/03-front-end/drum-machine/Route') },
			{ slug: 'javascript-calculator', title: 'JavaScript Calculator', kind: 'app', dir: dir('03-front-end', 'javascript-calculator'), load: () => import('../projects/03-front-end/javascript-calculator/Route') },
			{ slug: 'pomodoro-clock', title: 'Pomodoro Clock', kind: 'app', dir: dir('03-front-end', 'pomodoro-clock'), load: () => import('../projects/03-front-end/pomodoro-clock/Route') },
		],
	},
	{
		id: '04-data-visualization',
		title: 'Data Visualization',
		projects: [
			{ slug: 'bar-chart', title: 'Bar Chart', kind: 'chart', dir: dir('04-data-visualization', 'bar-chart'), load: () => import('../projects/04-data-visualization/bar-chart/Route') },
			{ slug: 'scatterplot-graph', title: 'Scatterplot Graph', kind: 'chart', dir: dir('04-data-visualization', 'scatterplot-graph'), load: () => import('../projects/04-data-visualization/scatterplot-graph/Route') },
			{ slug: 'heat-map', title: 'Heat Map', kind: 'chart', dir: dir('04-data-visualization', 'heat-map'), load: () => import('../projects/04-data-visualization/heat-map/Route') },
			{ slug: 'choropleth-map', title: 'Choropleth Map', kind: 'chart', dir: dir('04-data-visualization', 'choropleth-map'), load: () => import('../projects/04-data-visualization/choropleth-map/Route') },
			{ slug: 'treemap-diagram', title: 'Treemap Diagram', kind: 'chart', dir: dir('04-data-visualization', 'treemap-diagram'), load: () => import('../projects/04-data-visualization/treemap-diagram/Route') },
		],
	},
	{
		id: '05-apis',
		title: 'APIs and Microservices',
		projects: [
			api('05-apis', 'timestamp-microservice', 'Timestamp Microservice', () => import('../projects/05-apis/timestamp-microservice/Route')),
			api('05-apis', 'request-header-parser-microservice', 'Request Header Parser', () => import('../projects/05-apis/request-header-parser-microservice/Route')),
			api('05-apis', 'url-shortener-microservice', 'URL Shortener', () => import('../projects/05-apis/url-shortener-microservice/Route')),
			api('05-apis', 'exercise-tracker', 'Exercise Tracker', () => import('../projects/05-apis/exercise-tracker/Route')),
			api('05-apis', 'file-metadata-microservice', 'File Metadata Microservice', () => import('../projects/05-apis/file-metadata-microservice/Route')),
		],
	},
	{
		id: '06-security-qa',
		title: 'Information Security and Quality Assurance',
		projects: [
			api('06-security-qa', 'metric-imperial-converter', 'Metric-Imperial Converter', () => import('../projects/06-security-qa/metric-imperial-converter/Route')),
			api('06-security-qa', 'issue-tracker', 'Issue Tracker', () => import('../projects/06-security-qa/issue-tracker/Route'), true),
			api('06-security-qa', 'personal-library', 'Personal Library', () => import('../projects/06-security-qa/personal-library/Route')),
			api('06-security-qa', 'stock-price-checker', 'Stock Price Checker', () => import('../projects/06-security-qa/stock-price-checker/Route')),
			api('06-security-qa', 'anonymous-message-board', 'Anonymous Message Board', () => import('../projects/06-security-qa/anonymous-message-board/Route'), true),
		],
	},
	{
		id: '07-hackathon',
		title: 'Hackathons',
		projects: [
			{
				slug: 'video-audio-matcher',
				title: 'JAMstack Video–Audio Matcher',
				kind: 'hackathon',
				dir: dir('07-hackathon', 'video-audio-matcher'),
				port: nodePorts['video-audio-matcher'],
				nested: true,
				load: () => import('../projects/07-hackathon/video-audio-matcher/Route'),
			},
		],
	},
];

export const projects: Project[] = sections.flatMap(s => s.projects);
