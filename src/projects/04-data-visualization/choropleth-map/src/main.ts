import * as d3 from 'd3';
// selection.interrupt() comes from d3-transition's side effect, which the 'd3' bundle (sideEffects: false) drops in production.
import 'd3-transition';
import * as topojson from 'topojson-client';
import type { Feature, Geometry } from 'geojson';
import { color, MAP_HEIGHT, MAP_WIDTH, noData, pct, ramp, thresholds, type Dataset } from './data';
import { chartText } from '../../../../site/data-view/frame';
import { vars } from '../../../../site/tokens';
import { messages } from '../i18n';
import { stepName } from './steps';

export type Direction = 'up' | 'down' | 'left' | 'right';

export interface MapController {
	/** Outlines a county (or clears the outline) without telling the page again. */
	select(fips: number | null): void;
	/** The county's centre in map units (0..975, 0..610). */
	centroid(fips: number): [number, number] | null;
	/** The nearest county in a direction, for arrow-key travel across the map. */
	neighbor(fips: number | null, direction: Direction): number | null;
	destroy(): void;
}

/**
 * Draws the freeCodeCamp choropleth into `root` (which holds #legend and #chart): the legend, one
 * .county path per county with data-fips and data-education, state lines and the #tooltip. The
 * topology comes pre-projected, so d3.geoPath() with no projection draws it in a 975×610 viewBox that
 * scales with the page.
 */
export function mount(root: HTMLElement, data: Dataset, onPick: (fips: number) => void): MapController {
	const { us, byFips } = data;
	const { t, format } = chartText(messages);
	const path = d3.geoPath();
	const features = topojson.feature(us, us.objects.counties).features as Feature<Geometry>[];
	const centroids = new Map<number, [number, number]>();
	const shapes = new Map<number, string>();
	for (const f of features) {
		const fips = Number(f.id);
		centroids.set(fips, path.centroid(f) as [number, number]);
		shapes.set(fips, path(f) ?? '');
	}

	// Legend: nine steps with their bounds, readable at 12 px and up.
	const legendSvg = d3
		.select(root)
		.select('#legend')
		.append('svg')
		.attr('viewBox', '0 0 540 50')
		.attr('role', 'img')
		.attr(
			'aria-label',
			t('legend.aria', {
				steps: format.list(
					ramp.map((_, i) =>
						stepName(
							{
								under: max => t('step.under', { max }),
								over: min => t('step.over', { min }),
							},
							format,
							i,
						),
					),
				),
			}),
		);
	const cell = 60;
	const legend = legendSvg.append('g').attr('transform', 'translate(0, 2)');
	legend
		.selectAll('rect')
		.data(ramp)
		.enter()
		.append('rect')
		.attr('class', 'legend-cell')
		.attr('x', (_d, i) => i * cell)
		.attr('y', 0)
		.attr('width', cell)
		.attr('height', 16)
		.attr('fill', d => d);
	legend
		.append('rect')
		.attr('x', 0)
		.attr('y', 0)
		.attr('width', cell * ramp.length)
		.attr('height', 16)
		.attr('fill', 'none')
		.style('stroke', vars.ink)
		.attr('stroke-width', 2);
	legend
		.selectAll('text')
		.data(thresholds)
		.enter()
		.append('text')
		.attr('x', (_d, i) => (i + 1) * cell)
		.attr('y', 44)
		.attr('text-anchor', 'middle')
		.text(d => `${format.number(d)}%`);
	legend
		.selectAll('line')
		.data(thresholds)
		.enter()
		.append('line')
		.attr('x1', (_d, i) => (i + 1) * cell)
		.attr('x2', (_d, i) => (i + 1) * cell)
		.attr('y1', 16)
		.attr('y2', 22)
		.style('stroke', vars.ink)
		.attr('stroke-width', 2);

	const board = root.querySelector<HTMLElement>('#chart')!;
	const svg = d3
		.select(board)
		.append('svg')
		.attr('viewBox', `0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`)
		.attr('aria-hidden', 'true')
		.attr('focusable', 'false');

	const tooltip = d3.select(board).append('div').attr('class', 'tooltip').attr('id', 'tooltip').style('opacity', 0);

	svg
		.append('g')
		.attr('class', 'counties')
		.selectAll('path')
		.data(features)
		.enter()
		.append('path')
		.attr('class', 'county')
		.attr('data-fips', d => d.id as string | number)
		.attr('data-education', d => byFips.get(Number(d.id))?.bachelorsOrHigher ?? 0)
		.attr('fill', d => {
			const row = byFips.get(Number(d.id));
			return row ? color(row.bachelorsOrHigher) : noData;
		})
		.attr('d', d => shapes.get(Number(d.id)) ?? '')
		.on('mouseover', function (event: MouseEvent, d) {
			const row = byFips.get(Number(d.id));
			if (!row) return;
			const box = board.getBoundingClientRect();
			const x = event.clientX - box.left;
			const y = event.clientY - box.top;
			tooltip
				.style('display', 'block')
				.style('opacity', 1)
				.attr('data-education', row.bachelorsOrHigher)
				.html(
					`<strong>${row.area_name}, ${row.state}</strong><span>${t('tooltip', { value: pct(format, row.bachelorsOrHigher) })}</span>`,
				)
				.classed('tooltip--left', x > box.width * 0.6)
				.style('left', `${x}px`)
				.style('top', `${y}px`);
		})
		.on('mouseout', () => {
			tooltip.style('display', 'none').style('opacity', 0);
		})
		.on('click', (_event, d) => onPick(Number(d.id)));

	svg
		.append('path')
		.datum(topojson.mesh(us, us.objects.states, (a, b) => a !== b))
		.attr('class', 'states')
		.attr('d', path);
	svg.append('path').datum(topojson.mesh(us, us.objects.nation)).attr('class', 'nation').attr('d', path);

	// The chosen county's outline stays on top of every other line: paper halo, then ink.
	const selection = svg.append('g').attr('class', 'selection');
	const halo = selection.append('path').attr('class', 'selection__halo');
	const outline = selection.append('path').attr('class', 'selection__line');

	return {
		select(fips) {
			const d = fips === null ? '' : (shapes.get(fips) ?? '');
			halo.attr('d', d);
			outline.attr('d', d);
		},
		centroid(fips) {
			return centroids.get(fips) ?? null;
		},
		neighbor(fips, direction) {
			const from = (fips !== null && centroids.get(fips)) || [MAP_WIDTH / 2, MAP_HEIGHT / 2];
			if (fips === null) {
				let best: number | null = null;
				let bestD = Infinity;
				for (const [id, c] of centroids) {
					const dd = (c[0] - from[0]) ** 2 + (c[1] - from[1]) ** 2;
					if (dd < bestD && byFips.has(id)) [best, bestD] = [id, dd];
				}
				return best;
			}
			const [ux, uy] = {
				up: [0, -1],
				down: [0, 1],
				left: [-1, 0],
				right: [1, 0],
			}[direction];
			let best: number | null = null;
			let bestScore = Infinity;
			for (const [id, c] of centroids) {
				if (id === fips || !byFips.has(id)) continue;
				const dx = c[0] - from[0];
				const dy = c[1] - from[1];
				const along = dx * ux + dy * uy;
				if (along <= 0.5) continue;
				const across = Math.abs(dx * uy - dy * ux);
				// Prefer counties straight ahead; sideways drift costs double.
				const score = along + across * 2;
				if (score < bestScore) [best, bestScore] = [id, score];
			}
			return best;
		},
		destroy() {
			d3.select(root).selectAll('*').interrupt();
			d3.select(root).select('#legend').selectAll('*').remove();
			board.replaceChildren();
		},
	};
}
