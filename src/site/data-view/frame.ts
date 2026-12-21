/**
 * Coding Campfire data views: plain-DOM building blocks for the D3 charts (they mount through ChartHost,
 * outside React). Pair with `data-view.css` (inject it with the chart's own CSS) and, for the card
 * header, `DataViewFrame.tsx`.
 *
 * API
 * - `selectionStrip(parent)` → `{ el, show(parts) }`: the persistent readout under the header that names
 *   the selected datum. `parts` is a list of `{ text, strong?, swatch?, href? }`; it is a polite live
 *   region, so keyboard moves are announced.
 * - `chartTooltip(parent)` → `{ el, show(x, y, lines, attrs), hide() }`: the hover tooltip, `id="tooltip"`
 *   for freeCodeCamp's tests. `x`/`y` are relative to `parent` (which must be `position: relative`).
 * - `dataTable(parent, { summary, caption, head, rows })`: a collapsed <details> holding an accessible
 *   table; `rows()` runs only when it is first opened, so big datasets cost nothing until asked for.
 * - `loadState(parent)` → `{ loading(), failed(retry), clear() }`: loading and error messages in the plot.
 * - `watchWidth(el, onChange)`: calls `onChange(width)` now and after every width change (debounced to a
 *   frame); returns a disconnect function.
 * - `prefersReducedMotion()`.
 * - `chartText(catalog)`: a translator for the page's language (`t`, `format`), for text a chart draws
 *   outside React (axis labels, tooltips, table headings).
 */

import { getLocale, translator, type Catalog, type MessageTree, type Translator } from '../i18n';
import { dataViewMessages } from './i18n';

/** A translator for `catalog` in the current page's language, for charts mounted outside React. */
export function chartText<E extends MessageTree>(catalog: Catalog<E>): Translator<E> {
	return translator(catalog, getLocale());
}

export interface StripPart {
	text: string;
	strong?: boolean;
	/** A colour chip drawn before the text. */
	swatch?: string;
	href?: string;
}

export function selectionStrip(parent: HTMLElement): { el: HTMLElement; show: (parts: StripPart[]) => void } {
	const el = document.createElement('div');
	el.className = 'dv-strip';
	el.setAttribute('role', 'status');
	el.setAttribute('aria-live', 'polite');
	parent.append(el);
	return {
		el,
		show(parts) {
			el.replaceChildren(
				...parts.map(part => {
					const node = document.createElement(part.href ? 'a' : 'span');
					node.className = part.strong ? 'dv-strip__part dv-strip__part--strong' : 'dv-strip__part';
					if (part.href) {
						(node as HTMLAnchorElement).href = part.href;
						node.setAttribute('rel', 'noreferrer');
					}
					if (part.swatch) {
						const chip = document.createElement('i');
						chip.className = 'dv-swatch';
						chip.style.background = part.swatch;
						chip.setAttribute('aria-hidden', 'true');
						node.append(chip);
					}
					node.append(part.text);
					return node;
				}),
			);
		},
	};
}

export function chartTooltip(parent: HTMLElement) {
	const el = document.createElement('div');
	el.id = 'tooltip';
	el.className = 'dv-tooltip';
	el.setAttribute('aria-hidden', 'true');
	el.style.opacity = '0';
	parent.append(el);
	return {
		el,
		show(x: number, y: number, lines: string[], attrs: Record<string, string | number> = {}) {
			el.replaceChildren(
				...lines.map((line, i) => {
					const row = document.createElement(i === 0 ? 'strong' : 'span');
					row.textContent = line;
					return row;
				}),
			);
			for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, String(value));
			el.style.opacity = '1';
			el.style.visibility = 'visible';
			// Keep it inside the plot: flip to the left of the pointer near the right edge.
			const box = parent.clientWidth;
			const width = el.offsetWidth;
			const left = x + 16 + width > box ? Math.max(0, x - 16 - width) : x + 16;
			el.style.transform = `translate(${Math.round(left)}px, ${Math.round(Math.max(0, y - el.offsetHeight - 12))}px)`;
		},
		hide() {
			el.style.opacity = '0';
			el.style.visibility = 'hidden';
		},
	};
}

export function dataTable(
	parent: HTMLElement,
	options: { summary: string; caption: string; head: string[]; rows: () => (string | number)[][]; numeric?: boolean[] },
): HTMLDetailsElement {
	const details = document.createElement('details');
	details.className = 'dv-table';
	const summary = document.createElement('summary');
	summary.textContent = options.summary;
	details.append(summary);
	let built = false;
	details.addEventListener('toggle', () => {
		if (built || !details.open) return;
		built = true;
		const scroll = document.createElement('div');
		scroll.className = 'dv-table__scroll';
		scroll.tabIndex = 0;
		scroll.setAttribute('role', 'region');
		scroll.setAttribute('aria-label', options.caption);
		const table = document.createElement('table');
		const caption = table.createCaption();
		caption.textContent = options.caption;
		const headRow = table.createTHead().insertRow();
		options.head.forEach((label, i) => {
			const th = document.createElement('th');
			th.scope = 'col';
			th.textContent = label;
			if (options.numeric?.[i]) th.className = 'dv-num';
			headRow.append(th);
		});
		const body = table.createTBody();
		for (const row of options.rows()) {
			const tr = body.insertRow();
			row.forEach((value, i) => {
				const cell = document.createElement(i === 0 ? 'th' : 'td');
				if (i === 0) (cell as HTMLTableCellElement).scope = 'row';
				cell.textContent = String(value);
				if (options.numeric?.[i]) cell.className = 'dv-num';
				tr.append(cell);
			});
		}
		scroll.append(table);
		details.append(scroll);
	});
	parent.append(details);
	return details;
}

export function loadState(parent: HTMLElement) {
	const el = document.createElement('p');
	el.className = 'dv-state';
	return {
		loading(text = chartText(dataViewMessages).t('loading')) {
			el.replaceChildren(text);
			parent.append(el);
		},
		failed(retry: () => void) {
			// The message's <retry>…</retry> span becomes the button.
			const text = chartText(dataViewMessages).t('failed');
			const [, before = text, label = '', after = ''] = /^([\s\S]*?)<retry>([\s\S]*?)<\/retry>([\s\S]*)$/.exec(text) ?? [];
			const button = document.createElement('button');
			button.type = 'button';
			button.className = 'dv-button';
			button.textContent = label;
			button.addEventListener('click', retry);
			el.replaceChildren(before, button, after);
			parent.append(el);
		},
		clear() {
			el.remove();
		},
	};
}

export function watchWidth(el: HTMLElement, onChange: (width: number) => void): () => void {
	let last = -1;
	let frame = 0;
	const check = () => {
		frame = 0;
		const width = Math.floor(el.clientWidth);
		if (width > 0 && width !== last) {
			last = width;
			onChange(width);
		}
	};
	const ro = new ResizeObserver(() => {
		if (!frame) frame = requestAnimationFrame(check);
	});
	ro.observe(el);
	check();
	return () => {
		ro.disconnect();
		if (frame) cancelAnimationFrame(frame);
	};
}

export function prefersReducedMotion(): boolean {
	return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}
