import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useSearchParams } from 'react-router';
import { Sprite } from '../../../../site/art/Sprite';
import { tigerSmall } from '../../../../site/art/tiger';
import { useSound } from '../../../../site/sound';
import {
	color,
	formatPct,
	loadDataset,
	MAP_HEIGHT,
	MAP_WIDTH,
	ramp,
	rampText,
	SOURCE_URL,
	states,
	stepLabel,
	stepOf,
	thresholds,
	type Dataset,
	type Education,
} from './data';
import { mount, type Direction, type MapController } from './main';
import { pin } from './pin';

const nf = new Intl.NumberFormat('en-US');
const arrows: Record<string, Direction> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
const SCALE_MAX = 80;

function rankOf(data: Dataset, row: Education): number {
	return data.ranked.findIndex(r => r.bachelorsOrHigher === row.bachelorsOrHigher) + 1;
}

function CountySearch({ data, onPick }: { data: Dataset; onPick: (fips: number) => void }) {
	const [query, setQuery] = useState('');
	const [open, setOpen] = useState(false);
	const [active, setActive] = useState(0);
	const id = useId();
	const matches = useMemo(() => {
		const q = query.trim().toLowerCase();
		if (q.length < 2) return [];
		// Every word has to match: "franklin wa", "Franklin, WA" and "franklin washington" all work.
		const words = q.split(/[\s,]+/).filter(Boolean);
		const scored: [number, Education][] = [];
		for (const row of data.education) {
			const name = row.area_name.toLowerCase();
			const haystack = `${name} ${row.state.toLowerCase()} ${states[row.state]?.toLowerCase() ?? ''}`;
			const tokens = haystack.split(/[\s,]+/);
			if (!words.every(w => tokens.some(t => t.startsWith(w)))) continue;
			scored.push([name.startsWith(words[0]) ? 0 : 1, row]);
		}
		return scored
			.sort((a, b) => a[0] - b[0] || a[1].area_name.localeCompare(b[1].area_name))
			.slice(0, 8)
			.map(([, row]) => row);
	}, [query, data]);

	const choose = (row: Education) => {
		onPick(row.fips);
		setQuery(`${row.area_name}, ${row.state}`);
		setOpen(false);
	};

	const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
		if (e.key === 'ArrowDown' && matches.length) {
			e.preventDefault();
			setOpen(true);
			setActive(a => (a + 1) % matches.length);
		} else if (e.key === 'ArrowUp' && matches.length) {
			e.preventDefault();
			setActive(a => (a - 1 + matches.length) % matches.length);
		} else if (e.key === 'Enter' && open && matches[active]) {
			e.preventDefault();
			choose(matches[active]);
		} else if (e.key === 'Escape') {
			setOpen(false);
		}
	};

	const expanded = open && matches.length > 0;
	return (
		<div className="cm-search">
			<label htmlFor={`${id}-input`}>Find a county</label>
			<div className="cm-search__box">
				<input
					id={`${id}-input`}
					type="search"
					role="combobox"
					autoComplete="off"
					spellCheck={false}
					placeholder="e.g. Franklin, WA"
					aria-expanded={expanded}
					aria-controls={`${id}-list`}
					aria-autocomplete="list"
					aria-activedescendant={expanded ? `${id}-opt-${active}` : undefined}
					value={query}
					onChange={e => {
						setQuery(e.target.value);
						setActive(0);
						setOpen(true);
					}}
					onKeyDown={onKey}
					onBlur={() => window.setTimeout(() => setOpen(false), 120)}
				/>
				<ul id={`${id}-list`} role="listbox" className="cm-search__list" hidden={!expanded} aria-label="Matching counties">
					{matches.map((row, i) => (
						<li
							key={row.fips}
							id={`${id}-opt-${i}`}
							role="option"
							aria-selected={i === active}
							onMouseDown={e => e.preventDefault()}
							onClick={() => choose(row)}
						>
							<span>
								{row.area_name}, {row.state}
							</span>
							<span className="cm-search__value">{formatPct(row.bachelorsOrHigher)}</span>
						</li>
					))}
				</ul>
			</div>
			{query.trim().length >= 2 && matches.length === 0 && <p className="cm-search__none">No county matches “{query.trim()}”.</p>}
		</div>
	);
}

function ScaleBar({ value, median }: { value: number; median: number }) {
	const at = (v: number) => `${Math.min(100, (v / SCALE_MAX) * 100)}%`;
	const stops = [0, ...thresholds, SCALE_MAX];
	return (
		<div className="cm-scale" aria-hidden="true">
			<div className="cm-scale__bar">
				{ramp.map((c, i) => (
					<span key={c} style={{ left: at(stops[i]), width: `calc(${at(stops[i + 1])} - ${at(stops[i])})`, background: c }} />
				))}
				<i className="cm-scale__median" style={{ left: at(median) }} />
				<b className="cm-scale__mark" style={{ left: at(value) }} />
			</div>
			<div className="cm-scale__ticks">
				<span style={{ left: '0%' }}>0%</span>
				<span style={{ left: at(20) }}>20%</span>
				<span style={{ left: at(40) }}>40%</span>
				<span style={{ left: at(60) }}>60%</span>
				<span style={{ left: '100%' }}>80%</span>
			</div>
		</div>
	);
}

function Detail({ data, row, onClear }: { data: Dataset; row: Education | null; onClear: () => void }) {
	if (!row) {
		return (
			<div className="cm-detail cm-detail--empty" aria-live="polite">
				<Sprite art={tigerSmall} scale={4} className="cm-detail__tiger" />
				<p>
					Pick a county on the map, or find one by name. With a keyboard, focus the map and travel with the arrow keys.
				</p>
			</div>
		);
	}
	const step = stepOf(row.bachelorsOrHigher);
	const stateRows = data.education.filter(r => r.state === row.state);
	const stateMedian = stateRows.map(r => r.bachelorsOrHigher).sort((a, b) => a - b)[Math.floor((stateRows.length - 1) / 2)];
	return (
		<div className="cm-detail" aria-live="polite">
			<p className="cm-detail__where">{states[row.state] ?? row.state}</p>
			<h3 className="cm-detail__name">{row.area_name}</h3>
			<p className="cm-detail__value">
				<span className="cm-detail__chip" style={{ background: color(row.bachelorsOrHigher), color: rampText[step] }}>
					{formatPct(row.bachelorsOrHigher)}
				</span>
			</p>
			<p className="cm-detail__what">of adults aged 25 and over hold a bachelor’s degree or higher (2010–2014).</p>
			<ScaleBar value={row.bachelorsOrHigher} median={data.median} />
			<dl className="cm-detail__facts">
				<div>
					<dt>Rank</dt>
					<dd>
						{nf.format(rankOf(data, row))} <span>of {nf.format(data.education.length)}</span>
					</dd>
				</div>
				<div>
					<dt>Median county</dt>
					<dd>{formatPct(data.median)}</dd>
				</div>
				<div>
					<dt>{row.state} median</dt>
					<dd>{formatPct(stateMedian)}</dd>
				</div>
				<div>
					<dt>Color step</dt>
					<dd>{stepLabel(step)}</dd>
				</div>
			</dl>
			<button type="button" className="cm-button" onClick={onClear}>
				Clear selection
			</button>
		</div>
	);
}

function CountyTable({ data, initialState }: { data: Dataset; initialState: string | null }) {
	const [choice, setChoice] = useState<string>(initialState ?? 'top');
	useEffect(() => {
		if (initialState) setChoice(initialState);
	}, [initialState]);
	const rows = choice === 'top' ? data.ranked.slice(0, 25) : data.ranked.filter(r => r.state === choice);
	const codes = Object.keys(states).filter(code => data.byFips.size && data.education.some(r => r.state === code));
	return (
		<section className="cm-table" aria-labelledby="cm-table-title">
			<div className="cm-table__head">
				<h3 id="cm-table-title">Counties as a table</h3>
				<label>
					<span>Show</span>
					<select value={choice} onChange={e => setChoice(e.target.value)}>
						<option value="top">The 25 highest counties</option>
						{codes.map(code => (
							<option key={code} value={code}>
								{states[code]}
							</option>
						))}
					</select>
				</label>
			</div>
			<div className="cm-table__scroll" tabIndex={0} role="region" aria-labelledby="cm-table-title">
				<table>
					<caption className="ps-visually-hidden">
						Adults 25+ with a bachelor’s degree or higher, 2010–2014:{' '}
						{choice === 'top' ? 'the 25 highest counties' : `counties in ${states[choice]}`}, highest first
					</caption>
					<thead>
						<tr>
							<th scope="col">County</th>
							<th scope="col">State</th>
							<th scope="col" className="num">
								Share
							</th>
							<th scope="col" className="num">
								National rank
							</th>
						</tr>
					</thead>
					<tbody>
						{rows.map(row => (
							<tr key={row.fips}>
								<th scope="row">{row.area_name}</th>
								<td>{row.state}</td>
								<td className="num">{formatPct(row.bachelorsOrHigher)}</td>
								<td className="num">{nf.format(rankOf(data, row))}</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</section>
	);
}

export default function ChoroplethMap() {
	const [params, setParams] = useSearchParams();
	const { play } = useSound();
	const [data, setData] = useState<Dataset | null>(null);
	const [error, setError] = useState(false);
	const [attempt, setAttempt] = useState(0);
	const [drop, setDrop] = useState(0);
	const [mapped, setMapped] = useState(false);
	const root = useRef<HTMLDivElement>(null);
	const controller = useRef<MapController | null>(null);
	const requested = Number(params.get('county'));
	const selected = data && data.byFips.has(requested) ? requested : null;
	const row = selected !== null && data ? data.byFips.get(selected)! : null;

	useEffect(() => {
		let live = true;
		setError(false);
		loadDataset().then(
			d => live && setData(d),
			() => live && setError(true),
		);
		return () => {
			live = false;
		};
	}, [attempt]);

	const pick = (fips: number | null, explicit = true) => {
		setParams(fips === null ? {} : { county: String(fips) }, { replace: true, preventScrollReset: true });
		if (fips !== null && explicit) {
			setDrop(n => n + 1);
			play('pin');
		}
	};
	const pickRef = useRef(pick);
	pickRef.current = pick;

	useEffect(() => {
		if (!data || !root.current) return;
		controller.current = mount(root.current, data, fips => pickRef.current(fips));
		setMapped(true);
		return () => {
			controller.current?.destroy();
			controller.current = null;
			setMapped(false);
		};
	}, [data]);

	useEffect(() => {
		controller.current?.select(selected);
	}, [selected, data]);

	const onMapKey = (e: KeyboardEvent<HTMLDivElement>) => {
		const direction = arrows[e.key];
		if (e.key === 'Escape' && selected !== null) pick(null);
		if (!direction || !controller.current) return;
		e.preventDefault();
		const next = controller.current.neighbor(selected, direction);
		if (next !== null) pick(next);
	};

	const centre = mapped && selected !== null ? controller.current?.centroid(selected) : null;

	return (
		<main className="cm">
			<div className="cm-head">
				<h2 id="title">United States Educational Attainment</h2>
				<p id="description">
					Share of adults aged 25 and over with a bachelor’s degree or higher, by county, 2010–2014.
				</p>
			</div>

			<div className="cm-grid" ref={root}>
				<figure className="cm-board">
					<div className="cm-board__key">
						<div id="legend" className="cm-legend" />
						<p className="cm-board__unit">Percent of adults 25+</p>
					</div>
					<div
						className="cm-map"
						tabIndex={data ? 0 : -1}
						role="application"
						aria-roledescription="county map"
						aria-label={`Map of US counties. ${row ? `Selected: ${row.area_name}, ${row.state}, ${formatPct(row.bachelorsOrHigher)}.` : 'No county selected.'} Arrow keys move between counties, Escape clears.`}
						onKeyDown={onMapKey}
						style={{ aspectRatio: `${MAP_WIDTH} / ${MAP_HEIGHT}` }}
					>
						<div id="chart" />
						{!data && !error && <p className="cm-map__status">Unfolding the county map…</p>}
						{error && (
							<div className="cm-map__status" role="alert">
								<p>The county data didn’t load. Check your connection, then try again.</p>
								<button type="button" className="cm-button" onClick={() => setAttempt(a => a + 1)}>
									Try again
								</button>
							</div>
						)}
						{centre && (
							<span
								key={drop}
								className={`cm-pin${drop ? ' cm-pin--drop' : ''}`}
								style={{ left: `${(centre[0] / MAP_WIDTH) * 100}%`, top: `${(centre[1] / MAP_HEIGHT) * 100}%` }}
								aria-hidden="true"
							>
								<Sprite art={pin} scale={3} />
							</span>
						)}
					</div>
					<figcaption className="cm-board__source">
						Source:{' '}
						<a id="source" href={SOURCE_URL}>
							USDA Economic Research Service, county-level data sets
						</a>
						. County shapes from the US Census Bureau, as packaged by freeCodeCamp; Alaska and Hawaii are shown as insets.
					</figcaption>
				</figure>

				<div className="cm-side-search">{data && <CountySearch data={data} onPick={fips => pick(fips)} />}</div>
				<aside className="cm-side-detail" aria-label="Selected county">
					{data && <Detail data={data} row={row} onClear={() => pick(null)} />}
				</aside>
			</div>

			{data && <CountyTable data={data} initialState={row?.state ?? null} />}
		</main>
	);
}
