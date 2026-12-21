import { DATASETS, fetchJson } from '../../../../site/datasets';
// The following Scatterplot chart is inspired by http://bl.ocks.org/weiglemc/6185069
import * as d3 from 'd3';
// selection.interrupt() comes from d3-transition's side effect, which the 'd3' bundle (sideEffects: false) drops in production.
import 'd3-transition';
import { chartTooltip, dataTable, loadState, selectionStrip, watchWidth } from '../../../../site/data-view/frame';
import { vars } from '../../../../site/tokens';

interface RawCyclist {
	Time: string;
	Place: number;
	Seconds: number;
	Name: string;
	Year: number;
	Nationality: string;
	Doping: string;
	URL: string;
}

interface Cyclist extends Omit<RawCyclist, 'Time'> {
	Time: Date;
	/** "36:50", as published. */
	Clock: string;
}

const url = DATASETS.cyclists;

const ALLEGED = vars.signal;
const CLEAN = vars.forest;
const INK = vars.ink;
const groups = { alleged: 'Doping allegations', clean: 'No doping allegations' } as const;

// value accessors, as in the original: x is the year, y the climb time
const xValue = (d: Cyclist) => d.Year;
const yValue = (d: Cyclist) => d.Time;
const timeFormat = d3.timeFormat('%M:%S');
/**
 * Doping status is never colour alone: riders with allegations are orange discs hatched with ink
 * stripes, riders without are plain forest discs. The legend and the strip's chip draw the same marks.
 */
const HATCH_ID = 'sp-hatch';
const fillOf = (d: Cyclist) => (d.Doping ? `url(#${HATCH_ID})` : CLEAN);
/** The same hatching as a CSS background, for the strip's chip. */
const HATCH_CSS = `repeating-linear-gradient(-45deg, ${INK} 0 2px, ${ALLEGED} 2px 5px)`;
const chipOf = (d: Cyclist) => (d.Doping ? HATCH_CSS : CLEAN);
/** A legend mark: the dot as drawn in the plot. */
const legendMark = (alleged: boolean) =>
	`<svg class="sp-mark" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false">` +
	(alleged
		? `<defs><pattern id="sp-hatch-key" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" style="fill:${ALLEGED}"/><rect width="2" height="5" style="fill:${INK}"/></pattern></defs><circle cx="10" cy="10" r="8" fill="url(#sp-hatch-key)" style="stroke:${INK}" stroke-width="1.5"/>`
		: `<circle cx="10" cy="10" r="8" style="fill:${CLEAN};stroke:${INK}" stroke-width="1.5"/>`) +
	`</svg>`;

/**
 * The 35 fastest climbs of Alpe d'Huez: year across, time up the mountain down the side, fastest at
 * the top. Hatched orange riders carry doping allegations; plain forest ones don't. Hover for a tooltip; click or tap
 * pins a rider in the strip with the allegation and its source; arrow keys step through riders by year
 * (Left/Right) or by rank (Up/Down).
 */
export function mount(root: HTMLElement): () => void {
	const host = root.querySelector<HTMLElement>('#scatterplot')!;
	const strip = selectionStrip(host);
	const controls = document.createElement('div');
	controls.className = 'dv-controls';
	host.append(controls);
	const plot = document.createElement('div');
	plot.className = 'dv-plot';
	plot.tabIndex = 0;
	plot.setAttribute('role', 'group');
	plot.setAttribute(
		'aria-label',
		'Riders by year and climb time. Left and right arrows move through riders by year; up and down move by rank.',
	);
	host.append(plot);
	const state = loadState(plot);
	let cancelled = false;
	let unwatch = () => {};
	let data: Cyclist[] = [];
	let byYear: number[] = [];
	let byRank: number[] = [];
	let selected = -1;
	let paint: () => void = () => {};

	const select = (i: number) => {
		selected = i;
		const d = data[i];
		strip.show([
			{ text: `#${d.Place}`, strong: true, swatch: chipOf(d) },
			{ text: `${d.Year} · ${d.Clock}`, strong: true },
			{ text: `${d.Name} (${d.Nationality})` },
			d.Doping ? { text: d.Doping } : { text: 'No doping allegations' },
			...(d.URL ? [{ text: 'Source', href: d.URL }] : []),
		]);
		paint();
	};

	function load() {
		state.loading();
		fetchJson<RawCyclist[]>(url)
			.then(raw => {
				if (cancelled || !raw) return;
				state.clear();
				// change string (from JSON) into Date format
				data = raw.map(d => {
					const parsedTime = d.Time.split(':');
					return { ...d, Clock: d.Time, Time: new Date(Date.UTC(1970, 0, 1, 0, +parsedTime[0], +parsedTime[1])) };
				});
				byYear = d3.range(data.length).sort((a, b) => data[a].Year - data[b].Year || data[a].Seconds - data[b].Seconds);
				byRank = d3.range(data.length).sort((a, b) => data[a].Place - data[b].Place);
				createChart();
			})
			.catch(() => {
				if (!cancelled) state.failed(load);
			});
	}

	function createChart() {
		const counts = { alleged: data.filter(d => d.Doping).length, clean: data.filter(d => !d.Doping).length };
		controls.innerHTML = '';
		const legend = document.createElement('ul');
		legend.className = 'dv-legend';
		legend.id = 'legend';
		legend.setAttribute('aria-label', 'Legend');
		for (const [key, label] of Object.entries(groups) as [keyof typeof groups, string][]) {
			const li = document.createElement('li');
			li.innerHTML = legendMark(key === 'alleged');
			li.append(`${label} (${counts[key]})`);
			legend.append(li);
		}
		const hint = document.createElement('p');
		hint.className = 'dv-hint';
		hint.textContent = 'Point at a rider, tap one, or focus the chart and use the arrow keys.';
		controls.append(legend, hint);

		const tooltip = chartTooltip(plot);
		const svg = d3.select(plot).append('svg').attr('aria-hidden', 'true');
		const hatch = svg
			.append('defs')
			.append('pattern')
			.attr('id', HATCH_ID)
			.attr('width', 5)
			.attr('height', 5)
			.attr('patternUnits', 'userSpaceOnUse')
			.attr('patternTransform', 'rotate(45)');
		hatch.append('rect').attr('width', 5).attr('height', 5).style('fill', ALLEGED);
		hatch.append('rect').attr('width', 2).attr('height', 5).style('fill', INK);
		const gridX = svg.append('g').attr('class', 'dv-grid');
		const gridY = svg.append('g').attr('class', 'dv-grid');
		const guides = svg.append('g').attr('pointer-events', 'none');
		const guideX = guides.append('line');
		const guideY = guides.append('line');
		guides.selectAll('line').style('stroke', INK).attr('stroke-width', 1.5).attr('stroke-dasharray', '3 3');
		const xAxisG = svg.append('g').attr('id', 'x-axis');
		const yAxisG = svg.append('g').attr('id', 'y-axis');
		const xTitle = svg.append('text').attr('class', 'dv-axis-title').text('Year');
		const yTitle = svg.append('text').attr('class', 'dv-axis-title').text('Climb time (min:sec), fastest at the top');
		const dotsG = svg.append('g');

		const dots = dotsG
			.selectAll<SVGCircleElement, Cyclist>('.dot')
			.data(data)
			.enter()
			.append('circle')
			.attr('class', 'dot')
			.attr('data-xvalue', xValue)
			.attr('data-yvalue', d => yValue(d).toISOString())
			.style('fill', fillOf)
			.attr('data-doping', d => (d.Doping ? 'alleged' : 'none'))
			.style('stroke', INK)
			.attr('stroke-width', 1.5)
			.on('mouseover', function (event: MouseEvent, d) {
				const [px, py] = d3.pointer(event, plot);
				tooltip.show(px, py, [`${d.Name} (${d.Nationality})`, `${d.Year} · ${d.Clock}`, d.Doping || 'No doping allegations'], { 'data-year': d.Year });
			})
			.on('mouseout', () => tooltip.hide());

		let xScale = d3.scaleLinear();
		let yScale = d3.scaleTime();
		let r = 6;

		const render = (width: number) => {
			const narrow = width < 560;
			const margin = { top: 30, right: 14, bottom: 46, left: narrow ? 50 : 58 };
			const h = narrow ? 360 : width < 900 ? 420 : 480;
			const innerW = width - margin.left - margin.right;
			const innerH = h - margin.top - margin.bottom;
			r = narrow ? 5 : 6.5;
			svg.attr('width', width).attr('height', h).attr('viewBox', `0 0 ${width} ${h}`);
			// don't want dots overlapping axis, so add in buffer to data domain
			xScale = d3.scaleLinear().domain([d3.min(data, xValue)! - 1, d3.max(data, xValue)! + 1]).range([margin.left, margin.left + innerW]);
			yScale = d3
				.scaleTime()
				.domain([d3.timeSecond.offset(d3.min(data, yValue)!, -10), d3.timeSecond.offset(d3.max(data, yValue)!, 10)])
				.range([margin.top, margin.top + innerH]);
			const xTicks = narrow ? 5 : 10;
			gridX.attr('transform', `translate(0,${margin.top + innerH})`).call(d3.axisBottom(xScale).ticks(xTicks).tickSize(-innerH).tickFormat(() => ''));
			gridY.attr('transform', `translate(${margin.left},0)`).call(d3.axisLeft(yScale).ticks(8).tickSize(-innerW).tickFormat(() => ''));
			xAxisG.attr('transform', `translate(0,${margin.top + innerH})`).call(d3.axisBottom(xScale).ticks(xTicks).tickFormat(d3.format('d')));
			yAxisG.attr('transform', `translate(${margin.left},0)`).call(d3.axisLeft(yScale).ticks(8).tickFormat(d => timeFormat(d as Date)));
			xTitle.attr('x', margin.left + innerW).attr('y', h - 6).attr('text-anchor', 'end');
			yTitle.attr('x', margin.left - 8).attr('y', 14).attr('text-anchor', 'start');
			dots.attr('cx', d => xScale(xValue(d))).attr('cy', d => yScale(yValue(d))).attr('r', r);
			paint = () => {
				dots.attr('r', (_d, i) => (i === selected ? r + 3 : r)).attr('stroke-width', (_d, i) => (i === selected ? 3 : 1.5));
				const d = data[selected];
				if (!d) return;
				dots.filter((_d, i) => i === selected).raise();
				const cx = xScale(xValue(d));
				const cy = yScale(yValue(d));
				guideX.attr('x1', margin.left).attr('x2', cx - r - 4).attr('y1', cy).attr('y2', cy);
				guideY.attr('x1', cx).attr('x2', cx).attr('y1', cy + r + 4).attr('y2', margin.top + innerH);
			};
			paint();
		};

		plot.addEventListener('pointerdown', e => {
			if (!(e.target instanceof SVGElement)) return;
			const [px, py] = d3.pointer(e, svg.node());
			let best = -1;
			let bestD = 32 * 32;
			data.forEach((d, i) => {
				const dx = xScale(xValue(d)) - px;
				const dy = yScale(yValue(d)) - py;
				if (dx * dx + dy * dy < bestD) {
					best = i;
					bestD = dx * dx + dy * dy;
				}
			});
			if (best >= 0) select(best);
		});
		plot.addEventListener('keydown', e => {
			const order = e.key === 'ArrowUp' || e.key === 'ArrowDown' ? byRank : byYear;
			const at = order.indexOf(selected);
			// Up means faster: towards rank #1.
			const step: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 };
			if (e.key in step) select(order[Math.max(0, Math.min(order.length - 1, at + step[e.key]))]);
			else if (e.key === 'Home') select(byYear[0]);
			else if (e.key === 'End') select(byYear[byYear.length - 1]);
			else return;
			e.preventDefault();
		});

		dataTable(host, {
			summary: `Show the data as a table (${data.length} climbs)`,
			caption: "The 35 fastest times up Alpe d'Huez, with doping allegations",
			head: ['Rank', 'Rider', 'Nationality', 'Year', 'Time', 'Doping allegation'],
			numeric: [true, false, false, true, true, false],
			rows: () => byRank.map(i => data[i]).map(d => [d.Place, d.Name, d.Nationality, d.Year, d.Clock, d.Doping || 'None']),
		});

		unwatch = watchWidth(plot, render);
		select(byRank[0]);
	}

	load();

	return () => {
		cancelled = true;
		unwatch();
		d3.select(root).selectAll('*').interrupt();
		root.replaceChildren();
	};
}
