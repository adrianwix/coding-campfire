import { DATASETS, fetchJson } from '../../../../site/datasets';
import * as d3 from 'd3';
// selection.interrupt() comes from d3-transition's side effect, which the 'd3' bundle (sideEffects: false) drops in production.
import 'd3-transition';
import { chartText, chartTooltip, dataTable, loadState, selectionStrip, watchWidth } from '../../../../site/data-view/frame';
import { vars } from '../../../../site/tokens';
import { messages } from '../i18n';

interface MonthlyVariance {
	year: number;
	month: number;
	variance: number;
}

interface GlobalTemperature {
	baseTemperature: number;
	monthlyVariance: MonthlyVariance[];
}

const url = DATASETS.temperature;

/** The study's diverging ramp: cold blues, a pale straw at the base temperature, warm reds. */
const RAMP = ['#255172', '#4788a0', '#8fc8c5', '#f8e6ab', '#ffb764', '#eb7344', '#a93631'];
/** Bin edges on the difference from the base temperature, °C; symmetric, so the scale is centred. */
const EDGES = [-3, -2, -1, -0.25, 0.25, 1, 2, 3];
const INK = vars.ink;
const PAPER = vars.paper;


/**
 * Monthly land-surface temperature, 1753–2015, as a year × month matrix coloured by the difference
 * from the 8.66 °C base. A one-cell outline marks the selection, which the strip reads out as both
 * the absolute temperature and the difference. Arrow keys move the outline (Left/Right by year,
 * Up/Down by month); on phones a year window pages through the record.
 */
export function mount(root: HTMLElement): () => void {
	const { t, format } = chartText(messages);
	const fixed = (v: number, digits = 2) => format.number(v, { minimumFractionDigits: digits, maximumFractionDigits: digits });
	const signed = (v: number) => `${v < 0 ? '−' : v > 0 ? '+' : '±'}${fixed(Math.abs(v))}`;
	const monthName = (month: number, style: 'long' | 'short' = 'long') => format.date(Date.UTC(2000, month - 1, 1), { month: style, timeZone: 'UTC' });
	const longestMonth = Math.max(...d3.range(1, 13).map(m => monthName(m).length));
	const host = root.querySelector<HTMLElement>('#chart')!;
	const strip = selectionStrip(host);
	const controls = document.createElement('div');
	controls.className = 'dv-controls';
	host.append(controls);
	const plot = document.createElement('div');
	plot.className = 'dv-plot';
	plot.tabIndex = 0;
	plot.setAttribute('role', 'group');
	plot.setAttribute('aria-label', t('plot'));
	host.append(plot);
	const state = loadState(plot);
	let cancelled = false;
	let unwatch = () => {};

	function load() {
		state.loading();
		fetchJson<GlobalTemperature>(url)
			.then(loaded => {
				if (cancelled || !loaded) return;
				state.clear();
				createChart(loaded);
			})
			.catch(() => {
				if (!cancelled) state.failed(load);
			});
	}

	function createChart({ baseTemperature, monthlyVariance }: GlobalTemperature) {
		const years = Array.from(new Set(monthlyVariance.map(d => d.year)));
		const firstYear = years[0];
		const lastYear = years[years.length - 1];
		const byKey = new Map(monthlyVariance.map(d => [`${d.year}-${d.month}`, d]));
		const colors = EDGES.concat(Infinity).map((_e, i) => d3.piecewise(d3.interpolateRgb, RAMP)(i / EDGES.length));
		const color = d3.scaleThreshold<number, string>().domain(EDGES).range(colors);

		// Legend: the nine steps, labelled with the difference and, under it, the absolute temperature.
		controls.innerHTML = '';
		const legendBox = document.createElement('div');
		legendBox.className = 'hm-legend-box';
		const STEP = 30;
		const legendW = 9 * STEP;
		const legend = d3
			.select(legendBox)
			.append('svg')
			.attr('id', 'legend')
			.attr('role', 'img')
			.attr('aria-label', t('legend.label', { base: format.number(baseTemperature) }))
			.attr('width', legendW + 24)
			.attr('height', 58)
			.attr('viewBox', `-12 0 ${legendW + 24} 58`);
		legend
			.selectAll('rect')
			.data(colors)
			.enter()
			.append('rect')
			.attr('x', (_c, i) => i * STEP)
			.attr('y', 0)
			.attr('width', STEP)
			.attr('height', 18)
			.attr('fill', c => c)
			.style('stroke', INK)
			.attr('stroke-width', 1.5);
		const ticks = legend.selectAll('g.hm-tick').data(EDGES).enter().append('g').attr('class', 'hm-tick').attr('transform', (_e, i) => `translate(${(i + 1) * STEP},0)`);
		ticks.append('line').attr('y1', 18).attr('y2', 24).style('stroke', INK);
		// Labels on every other edge, so they never touch: ±1 and ±3 °C.
		const labelled = (e: number) => Math.abs(e) === 1 || Math.abs(e) === 3;
		ticks
			.filter(labelled)
			.append('text')
			.attr('y', 37)
			.attr('text-anchor', 'middle')
			.text(e => `${e > 0 ? '+' : '−'}${Math.abs(e)}`);
		ticks
			.filter(labelled)
			.append('text')
			.attr('class', 'hm-abs')
			.attr('y', 53)
			.attr('text-anchor', 'middle')
			.text(e => fixed(baseTemperature + e, 1));
		legend
			.append('text')
			.attr('x', 4.5 * STEP)
			.attr('y', 37)
			.attr('text-anchor', 'middle')
			.text('0');
		legend
			.append('text')
			.attr('class', 'hm-abs')
			.attr('x', 4.5 * STEP)
			.attr('y', 53)
			.attr('text-anchor', 'middle')
			.text(fixed(baseTemperature));
		const legendCaption = document.createElement('p');
		legendCaption.className = 'dv-hint';
		legendCaption.append(t('legend.caption', { base: format.number(baseTemperature) }), document.createElement('br'), t('legend.second'));
		legendBox.append(legendCaption);

		const windowBox = document.createElement('div');
		windowBox.className = 'hm-window';
		windowBox.innerHTML = `
			<button type="button" class="dv-button" data-step="-1"><span class="hm-arrow hm-arrow--back" aria-hidden="true"></span> ${t('window.earlier')}</button>
			<label class="hm-window__range"><span class="hm-window__label"></span>
				<input type="range" min="${firstYear}" max="${lastYear}" step="1" aria-label="${t('window.first')}" /></label>
			<button type="button" class="dv-button" data-step="1">${t('window.later')} <span class="hm-arrow" aria-hidden="true"></span></button>`;
		controls.append(legendBox, windowBox);
		const windowLabel = windowBox.querySelector<HTMLElement>('.hm-window__label')!;
		const windowRange = windowBox.querySelector<HTMLInputElement>('input')!;

		const tooltip = chartTooltip(plot);
		const svg = d3.select(plot).append('svg').attr('aria-hidden', 'true');
		const cellsG = svg.append('g').attr('class', 'map');
		const outline = svg.append('g').attr('pointer-events', 'none');
		const outlineOuter = outline.append('rect').attr('fill', 'none').style('stroke', INK).attr('stroke-width', 3);
		const outlineInner = outline.append('rect').attr('fill', 'none').style('stroke', PAPER).attr('stroke-width', 1);
		const xAxisG = svg.append('g').attr('id', 'x-axis');
		const yAxisG = svg.append('g').attr('id', 'y-axis');

		let sel = byKey.get('1878-1') ?? monthlyVariance[0];
		let windowStart = firstYear;
		let windowSize = years.length;
		let x = d3.scaleBand<number>();
		let y = d3.scaleBand<number>();
		let width = 0;

		const temp = (d: MonthlyVariance) => baseTemperature + d.variance;

		const cells = cellsG
			.selectAll<SVGRectElement, MonthlyVariance>('rect')
			.data(monthlyVariance)
			.enter()
			.append('rect')
			.attr('class', 'cell')
			.attr('data-month', d => d.month - 1)
			.attr('data-year', d => d.year)
			.attr('data-temp', d => temp(d))
			.attr('fill', d => color(d.variance))
			.on('mouseover', function (event: MouseEvent, d) {
				const [px, py] = d3.pointer(event, plot);
				tooltip.show(px, py, [`${monthName(d.month)} ${d.year}`, t('tip.value', { temp: fixed(temp(d)) }), t('tip.diff', { diff: signed(d.variance) })], { 'data-year': d.year });
			})
			.on('mouseout', () => tooltip.hide());

		const select = (d: MonthlyVariance) => {
			sel = d;
			strip.show([
				{ text: `${monthName(d.month)} ${d.year}`, strong: true, swatch: color(d.variance) },
				{ text: t('tip.value', { temp: fixed(temp(d)) }), strong: true },
				{ text: t('tip.value', { temp: signed(d.variance) }), strong: true },
				{ text: t('strip.from', { base: format.number(baseTemperature) }) },
			]);
			if (d.year < windowStart || d.year >= windowStart + windowSize) {
				setWindow(d.year - Math.floor(windowSize / 2));
			} else placeOutline();
		};

		const placeOutline = () => {
			const cx = x(sel.year);
			const cy = y(sel.month);
			if (cx === undefined || cy === undefined) {
				outline.attr('display', 'none');
				return;
			}
			outline.attr('display', null);
			const w = Math.max(x.bandwidth(), 2);
			outlineOuter.attr('x', cx - 2).attr('y', cy - 2).attr('width', w + 4).attr('height', y.bandwidth() + 4);
			outlineInner.attr('x', cx - 0.5).attr('y', cy - 0.5).attr('width', w + 1).attr('height', y.bandwidth() + 1);
		};

		const setWindow = (start: number) => {
			windowStart = Math.max(firstYear, Math.min(lastYear - windowSize + 1, start));
			layout();
		};

		const layout = () => {
			const narrow = width < 720;
			const margin = { top: 6, right: 6, bottom: 34, left: narrow ? 42 : Math.max(86, longestMonth * 8 + 16) };
			const innerW = width - margin.left - margin.right;
			const cellH = narrow ? 22 : 26;
			const innerH = cellH * 12;
			const h = margin.top + innerH + margin.bottom;
			// Phones show a window of years at a readable cell width; wide screens show the whole record.
			windowSize = narrow ? Math.max(10, Math.floor(innerW / 9)) : years.length;
			windowStart = Math.max(firstYear, Math.min(lastYear - windowSize + 1, windowStart));
			const shown = years.filter(yr => yr >= windowStart && yr < windowStart + windowSize);
			windowBox.hidden = !narrow;
			windowRange.max = String(lastYear - windowSize + 1);
			windowRange.value = String(windowStart);
			windowLabel.textContent = `${shown[0]}–${shown[shown.length - 1]}`;
			windowBox.querySelector<HTMLButtonElement>('[data-step="-1"]')!.disabled = windowStart <= firstYear;
			windowBox.querySelector<HTMLButtonElement>('[data-step="1"]')!.disabled = windowStart + windowSize > lastYear;

			svg.attr('width', width).attr('height', h).attr('viewBox', `0 0 ${width} ${h}`);
			x = d3.scaleBand<number>().domain(shown).range([margin.left, margin.left + innerW]);
			y = d3.scaleBand<number>().domain(d3.range(1, 13)).range([margin.top, margin.top + innerH]);
			const every = narrow ? 5 : 10;
			xAxisG
				.attr('transform', `translate(0,${margin.top + innerH})`)
				.call(d3.axisBottom(x).tickValues(shown.filter(yr => yr % every === 0)).tickFormat(d3.format('d')));
			yAxisG.attr('transform', `translate(${margin.left},0)`).call(d3.axisLeft(y).tickFormat(m => monthName(m, narrow ? 'short' : 'long')));
			cells
				.attr('display', d => (x(d.year) === undefined ? 'none' : null))
				.attr('x', d => x(d.year) ?? 0)
				.attr('y', d => y(d.month)!)
				.attr('width', x.bandwidth())
				.attr('height', y.bandwidth());
			placeOutline();
		};

		windowBox.addEventListener('click', e => {
			const step = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-step]')?.dataset.step;
			if (step) setWindow(windowStart + Number(step) * windowSize);
		});
		windowRange.addEventListener('input', () => setWindow(Number(windowRange.value)));

		plot.addEventListener('pointerdown', e => {
			const target = e.target as Element;
			if (target.classList?.contains('cell')) select(d3.select<Element, MonthlyVariance>(target).datum());
		});
		plot.addEventListener('keydown', e => {
			const moves: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], PageUp: [-10, 0], PageDown: [10, 0] };
			let next: MonthlyVariance | undefined;
			if (e.key in moves) {
				const [dy, dm] = moves[e.key];
				let year = sel.year + dy;
				let month = sel.month + dm;
				if (month < 1 || month > 12) return e.preventDefault();
				year = Math.max(firstYear, Math.min(lastYear, year));
				next = byKey.get(`${year}-${month}`);
				// 2015 stops in September: step back to the last month on record.
				while (!next && year > firstYear) next = byKey.get(`${--year}-${month}`);
			} else if (e.key === 'Home') next = byKey.get(`${firstYear}-${sel.month}`);
			else if (e.key === 'End') next = byKey.get(`${lastYear}-${sel.month}`) ?? byKey.get(`${lastYear - 1}-${sel.month}`);
			else return;
			e.preventDefault();
			if (next) select(next);
		});

		dataTable(host, {
			summary: t('table.summary', { years: String(years.length) }),
			caption: t('table.caption', { base: format.number(baseTemperature), first: String(firstYear), last: String(lastYear) }),
			head: [t('table.year'), ...d3.range(1, 13).map(m => monthName(m, 'short'))],
			numeric: [false, ...Array(12).fill(true)],
			rows: () => years.map(yr => [yr, ...d3.range(1, 13).map(m => {
				const d = byKey.get(`${yr}-${m}`);
				return d ? fixed(temp(d)) : '—';
			})]),
		});

		unwatch = watchWidth(plot, w => {
			width = w;
			layout();
		});
		select(sel);
	}

	load();

	return () => {
		cancelled = true;
		unwatch();
		d3.select(root).selectAll('*').interrupt();
		root.replaceChildren();
	};
}
