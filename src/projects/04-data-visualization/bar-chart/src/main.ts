import $ from 'jquery';
import * as d3 from 'd3';
import { chartTooltip, dataTable, loadState, selectionStrip, watchWidth } from '../../../../site/data-view/frame';

interface GdpData {
	data: [string, number][];
}

interface Quarter {
	/** "1997-01-01", as in the dataset (freeCodeCamp's data-date). */
	date: string;
	time: Date;
	gdp: number;
	label: string;
}

const url = 'https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/GDP-data.json';

const BAR = '#286052';
const BAR_HOVER = '#3f7f6a';
const SELECTED = '#ff7143';
const INK = '#30192A';

const money = d3.format(',.1f');
const quarterOf = (date: string) => `Q${Math.floor((+date.slice(5, 7) - 1) / 3) + 1} ${date.slice(0, 4)}`;

/**
 * United States GDP, one bar per quarter on a zero baseline. Hover shows a tooltip; a click, tap or
 * drag pins a quarter in the selection strip; the arrow keys step through quarters (Page Up/Down by a
 * year, Home/End to the ends). Selection is silent.
 */
export function mount(root: HTMLElement): () => void {
	const chart = root.querySelector<HTMLElement>('#chart')!;
	const strip = selectionStrip(chart);
	const controls = document.createElement('div');
	controls.className = 'dv-controls';
	controls.innerHTML =
		'<p class="dv-hint">Point at a bar, tap or drag across the chart, or focus it and use the arrow keys.</p>';
	chart.append(controls);
	const plot = document.createElement('div');
	plot.className = 'dv-plot';
	plot.tabIndex = 0;
	plot.setAttribute('role', 'group');
	plot.setAttribute('aria-label', 'GDP by quarter. Use the left and right arrow keys to move between quarters, Page Up and Page Down to move by a year.');
	chart.append(plot);
	const state = loadState(plot);
	let request: JQuery.jqXHR | null = null;
	let unwatch = () => {};
	let data: Quarter[] = [];
	let selected = -1;
	let draw: (() => void) | null = null;

	const select = (i: number) => {
		if (!data.length) return;
		selected = Math.max(0, Math.min(data.length - 1, i));
		const q = data[selected];
		strip.show([
			{ text: q.label, strong: true, swatch: SELECTED },
			{ text: `$${money(q.gdp)} billion`, strong: true },
			{ text: 'seasonally adjusted annual rate' },
		]);
		draw?.();
	};

	function load() {
		state.loading();
		request = $.get({ url, dataType: 'json' })
			.done((json: GdpData) => {
				state.clear();
				data = json.data.map(([date, gdp]) => ({ date, gdp, time: new Date(date + 'T00:00:00'), label: quarterOf(date) }));
				createChart();
			})
			.fail((_xhr, status) => {
				if (status !== 'abort') state.failed(load);
			});
	}

	function createChart() {
		const tooltip = chartTooltip(plot);
		const svg = d3.select(plot).append('svg').attr('aria-hidden', 'true');
		const grid = svg.append('g').attr('class', 'dv-grid');
		const bars = svg.append('g');
		const marker = svg.append('rect').attr('fill', 'none').attr('stroke', INK).attr('stroke-width', 2).attr('pointer-events', 'none');
		const xAxisG = svg.append('g').attr('id', 'x-axis');
		const yAxisG = svg.append('g').attr('id', 'y-axis');
		const baseline = svg.append('line').attr('stroke', INK).attr('stroke-width', 2);
		const unit = svg.append('text').attr('class', 'dv-axis-title').text('Billions of US dollars');

		let x = d3.scaleTime();
		let y = d3.scaleLinear();
		let barW = 1;
		const margin = { top: 28, right: 8, bottom: 34, left: 64 };

		// One rect per quarter, as freeCodeCamp's tests expect, carrying data-date and data-gdp.
		const rects = bars
			.selectAll<SVGRectElement, Quarter>('rect')
			.data(data)
			.enter()
			.append('rect')
			.attr('class', 'bar')
			.attr('data-date', d => d.date)
			.attr('data-gdp', d => d.gdp)
			.attr('fill', BAR)
			.on('mouseover', function (event: MouseEvent, d) {
				d3.select(this).attr('fill', data.indexOf(d) === selected ? SELECTED : BAR_HOVER);
				const [px, py] = d3.pointer(event, plot);
				tooltip.show(px, py, [d.label, `$${money(d.gdp)} billion`], { 'data-date': d.date, 'data-gdp': d.gdp });
			})
			.on('mouseout', function (_event, d) {
				d3.select(this).attr('fill', data.indexOf(d) === selected ? SELECTED : BAR);
				tooltip.hide();
			});

		const render = (width: number) => {
			const narrow = width < 560;
			const h = narrow ? 300 : width < 900 ? 360 : 440;
			margin.left = narrow ? 56 : 64;
			const innerW = width - margin.left - margin.right;
			const innerH = h - margin.top - margin.bottom;
			svg.attr('width', width).attr('height', h).attr('viewBox', `0 0 ${width} ${h}`);

			const first = data[0].time;
			const last = data[data.length - 1].time;
			// The domain runs to the end of the last quarter, so every bar sits on its own date.
			const end = d3.timeMonth.offset(last, 3);
			x = d3.scaleTime().domain([first, end]).range([margin.left, margin.left + innerW]);
			y = d3.scaleLinear().domain([0, d3.max(data, d => d.gdp)!]).nice().range([margin.top + innerH, margin.top]);
			barW = innerW / data.length;

			const yTicks = narrow ? 5 : 8;
			grid
				.attr('transform', `translate(${margin.left},0)`)
				.call(d3.axisLeft(y).ticks(yTicks).tickSize(-innerW).tickFormat(() => ''));
			yAxisG
				.attr('transform', `translate(${margin.left},0)`)
				.call(d3.axisLeft(y).ticks(yTicks).tickFormat(d => `$${d3.format(',')(+d)}`));
			xAxisG
				.attr('transform', `translate(0,${margin.top + innerH})`)
				.call(d3.axisBottom(x).ticks(d3.timeYear.every(narrow ? 20 : width < 900 ? 10 : 5)));
			unit.attr('x', margin.left - 8).attr('y', 14).attr('text-anchor', 'start');
			baseline.attr('x1', margin.left).attr('x2', margin.left + innerW).attr('y1', y(0)).attr('y2', y(0));

			const gap = barW > 4 ? 1 : 0;
			rects
				.attr('x', d => x(d.time))
				.attr('width', Math.max(barW - gap, 0.6))
				.attr('y', d => y(d.gdp))
				.attr('height', d => y(0) - y(d.gdp));
			draw = paintSelection;
			paintSelection();
		};

		const paintSelection = () => {
			rects.attr('fill', (_d, i) => (i === selected ? SELECTED : BAR));
			const d = data[selected];
			if (!d) {
				marker.attr('width', 0);
				return;
			}
			const w = Math.max(barW, 3);
			marker
				.attr('x', x(d.time) + barW / 2 - w / 2 - 1)
				.attr('y', y(d.gdp) - 1)
				.attr('width', w + 2)
				.attr('height', y(0) - y(d.gdp) + 1);
		};

		const nearest = (event: PointerEvent) => {
			const [px] = d3.pointer(event, svg.node());
			const i = Math.floor((px - x.range()[0]) / barW);
			return Math.max(0, Math.min(data.length - 1, i));
		};
		let dragging = false;
		plot.addEventListener('pointerdown', e => {
			if (!(e.target instanceof SVGElement)) return;
			dragging = true;
			plot.setPointerCapture(e.pointerId);
			select(nearest(e));
		});
		plot.addEventListener('pointermove', e => {
			if (dragging) select(nearest(e));
		});
		const stop = () => (dragging = false);
		plot.addEventListener('pointerup', stop);
		plot.addEventListener('pointercancel', stop);
		plot.addEventListener('keydown', e => {
			const step: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: -1, ArrowUp: 1, PageDown: -4, PageUp: 4 };
			if (e.key in step) select(selected + step[e.key]);
			else if (e.key === 'Home') select(0);
			else if (e.key === 'End') select(data.length - 1);
			else return;
			e.preventDefault();
		});

		dataTable(chart, {
			summary: `Show the data as a table (${data.length} quarters)`,
			caption: 'United States GDP by quarter, billions of US dollars (seasonally adjusted annual rate)',
			head: ['Quarter', 'GDP ($ billion)'],
			numeric: [false, true],
			rows: () => data.map(d => [d.label, money(d.gdp)]),
		});

		unwatch = watchWidth(plot, render);
		select(data.length - 1);
	}

	load();

	return () => {
		request?.abort();
		unwatch();
		d3.select(root).selectAll('*').interrupt();
		root.replaceChildren();
	};
}
