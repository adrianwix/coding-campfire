import * as d3 from 'd3';
// selection.interrupt() comes from d3-transition's side effect, which the 'd3' bundle (sideEffects: false) drops in production.
import 'd3-transition';
import { chartText } from '../../../../site/data-view/frame';
import { messages } from '../i18n';
import { salesFormat, gameKey, platformOf, type GameNode } from './data';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export interface TreemapController {
	/** Platforms to show at full strength; an empty set shows them all. */
	filter(platforms: ReadonlySet<string>): void;
	/** Outlines one tile (or none). */
	select(key: string | null): void;
	destroy(): void;
}

const LABEL_FONT = '700 13px "Atkinson Hyperlegible Next", system-ui, sans-serif';
const VALUE_FONT = '400 12px "Atkinson Hyperlegible Mono", ui-monospace, monospace';
const LINE = 15;
const PAD = 5;

let measureCtx: CanvasRenderingContext2D | null = null;
function measure(text: string, font: string): number {
	measureCtx ??= document.createElement('canvas').getContext('2d');
	if (!measureCtx) return text.length * 7;
	measureCtx.font = font;
	return measureCtx.measureText(text).width;
}

/** Greedy word wrap; null when the name cannot fit the tile at a readable size (labels are hidden then). */
export function wrapLabel(name: string, width: number, height: number): string[] | null {
	const room = width - PAD * 2;
	const maxLines = Math.floor((height - PAD * 2) / LINE);
	if (room < 24 || maxLines < 1) return null;
	const lines: string[] = [];
	for (const word of name.split(/\s+/)) {
		const last = lines[lines.length - 1];
		if (last !== undefined && measure(`${last} ${word}`, LABEL_FONT) <= room) lines[lines.length - 1] = `${last} ${word}`;
		else lines.push(word);
		if (measure(word, LABEL_FONT) > room) return null;
	}
	return lines.length <= maxLines ? lines : null;
}

/**
 * Draws the freeCodeCamp treemap into `root` (which holds #chart): one .tile rect per game with
 * data-name, data-category and data-value, a label where it fits, and the #tooltip. Area is sales;
 * fill is platform. The layout is recomputed only when the width changes, so hovering never moves a
 * tile.
 */
export function mount(root: HTMLElement, data: GameNode, width: number, onPick: (key: string) => void): TreemapController {
	const { t, format } = chartText(messages);
	const formatSales = salesFormat(format.number);
	const height = Math.round(width >= 900 ? width * 0.6 : width >= 560 ? width * 0.85 : width * 1.35);
	const chart = root.querySelector<HTMLElement>('#chart')!;

	const tree = d3
		.hierarchy(data)
		.sum(d => Number(d.value ?? 0))
		.sort((a, b) => b.height - a.height || (b.value ?? 0) - (a.value ?? 0))
		.eachBefore(d => {
			d.data.id = (d.parent ? d.parent.data.id + '.' : '') + d.data.name;
		});

	const laidOut = d3.treemap<GameNode>().size([width, height]).paddingOuter(3).paddingInner(2).round(true)(tree);

	const svg = d3
		.select(chart)
		.append('svg')
		.attr('width', width)
		.attr('height', height)
		.attr('viewBox', `0 0 ${width} ${height}`)
		.attr('shape-rendering', 'crispEdges')
		.attr('aria-hidden', 'true')
		.attr('focusable', 'false');

	const tooltip = d3.select(chart).append('div').attr('class', 'tooltip').attr('id', 'tooltip').style('display', 'none');

	const nodes = svg
		.append('g')
		.selectAll('g')
		.data(laidOut.leaves())
		.enter()
		.append('g')
		.attr('class', 'tm-node')
		.attr('transform', d => `translate(${d.x0}, ${d.y0})`)
		.attr('data-name', d => d.data.name)
		.attr('data-category', d => d.data.category ?? null)
		.attr('data-value', d => d.data.value ?? null)
		.attr('data-key', d => gameKey(d.data.category ?? '', d.data.name))
		.on('mouseover', function (event: MouseEvent, d) {
			const box = chart.getBoundingClientRect();
			const x = event.clientX - box.left;
			const y = event.clientY - box.top;
			const platform = platformOf(d.data.category);
			tooltip
				.style('display', 'block')
				.attr('data-value', d.data.value ?? null)
				.html(`<strong>${esc(d.data.name)}</strong><span>${esc(t('tooltip', { platform: platform.name, sales: formatSales(Number(d.data.value)) }))}</span>`)
				.classed('tooltip--left', x > box.width * 0.6)
				.classed('tooltip--up', y > box.height * 0.75)
				.style('left', `${x}px`)
				.style('top', `${y}px`);
		})
		.on('mouseout', () => tooltip.style('display', 'none'))
		.on('click', (_event, d) => onPick(gameKey(d.data.category ?? '', d.data.name)));

	nodes
		.append('rect')
		.attr('id', d => d.data.id ?? null)
		.attr('class', 'tile')
		.attr('width', d => d.x1 - d.x0)
		.attr('height', d => d.y1 - d.y0)
		.attr('data-name', d => d.data.name)
		.attr('data-category', d => d.data.category ?? null)
		.attr('data-value', d => d.data.value ?? null)
		.attr('fill', d => platformOf(d.data.category).fill);

	nodes.each(function (d) {
		const w = d.x1 - d.x0;
		const h = d.y1 - d.y0;
		const lines = wrapLabel(d.data.name, w, h);
		if (!lines) return;
		const platform = platformOf(d.data.category);
		const text = d3
			.select(this)
			.append('text')
			.attr('class', 'node-label')
			.attr('fill', platform.text);
		lines.forEach((line, i) => {
			text
				.append('tspan')
				.attr('x', PAD)
				.attr('y', PAD + 12 + i * LINE)
				.text(line);
		});
		const valueY = PAD + 12 + lines.length * LINE + 2;
		if (valueY + PAD <= h) {
			d3.select(this)
				.append('text')
				.attr('class', 'node-value')
				.attr('fill', platform.text)
				.attr('x', PAD)
				.attr('y', valueY)
				.text(formatSales(Number(d.data.value)));
		}
	});

	// The chosen tile's outline sits above every tile: paper inside, ink outside.
	const outline = svg.append('g').attr('class', 'tm-selection').style('display', 'none');
	outline.append('rect').attr('class', 'tm-selection__ink');
	outline.append('rect').attr('class', 'tm-selection__paper');

	return {
		filter(platforms) {
			nodes.classed('is-dimmed', d => platforms.size > 0 && !platforms.has(d.data.category ?? ''));
		},
		select(key) {
			const leaf = key ? laidOut.leaves().find(d => gameKey(d.data.category ?? '', d.data.name) === key) : undefined;
			if (!leaf) {
				outline.style('display', 'none');
				return;
			}
			const w = leaf.x1 - leaf.x0;
			const h = leaf.y1 - leaf.y0;
			outline.style('display', null);
			outline
				.select('.tm-selection__ink')
				.attr('x', leaf.x0 - 1.5)
				.attr('y', leaf.y0 - 1.5)
				.attr('width', w + 3)
				.attr('height', h + 3);
			outline
				.select('.tm-selection__paper')
				.attr('x', leaf.x0 + 2)
				.attr('y', leaf.y0 + 2)
				.attr('width', Math.max(0, w - 4))
				.attr('height', Math.max(0, h - 4));
		},
		destroy() {
			d3.select(chart).selectAll('*').interrupt();
			chart.replaceChildren();
		},
	};
}
