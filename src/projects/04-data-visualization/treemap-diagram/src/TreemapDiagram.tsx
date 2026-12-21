import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Sprite } from '../../../../site/art/Sprite';
import { tigerSmall } from '../../../../site/art/tiger';
import { useSound } from '../../../../site/sound';
import { formatSales, loadDataset, makers, platformOf, platforms, VIDEO_GAMES_SOURCE, type Dataset, type Game } from './data';
import { mount, type TreemapController } from './main';

function Swatch({ fill }: { fill: string }) {
	return (
		<svg className="tm-swatch" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
			<rect className="legend-item" width="16" height="16" fill={fill} />
		</svg>
	);
}

function Legend({
	data,
	shown,
	onToggle,
	onAll,
}: {
	data: Dataset;
	shown: ReadonlySet<string>;
	onToggle: (id: string) => void;
	onAll: () => void;
}) {
	const counts = useMemo(() => {
		const map = new Map<string, number>();
		for (const g of data.games) map.set(g.platform, (map.get(g.platform) ?? 0) + 1);
		return map;
	}, [data]);
	const [open, setOpen] = useState(false);
	const summary = shown.size === 0 ? 'all platforms' : [...shown].map((id) => platformOf(id).name).join(', ');
	return (
		<div id="legend" className="tm-legend" data-open={open || undefined}>
			{/* Phones fold the 18 chips away so the tiles come first. */}
			<button
				type="button"
				className="tm-legend__toggle"
				aria-expanded={open}
				aria-controls="tm-legend-body"
				onClick={() => setOpen((o) => !o)}
			>
				<span>Platforms and colors</span>
				<span className="tm-legend__summary">Showing {summary}</span>
			</button>
			<div className="tm-legend__body" id="tm-legend-body" role="group" aria-label="Show platforms">
				<button type="button" className="tm-chip tm-chip--all" aria-pressed={shown.size === 0} onClick={onAll}>
					All platforms
				</button>
				{makers.map((maker) => {
					const own = platforms.filter((p) => p.maker === maker && counts.has(p.id));
					if (!own.length) return null;
					return (
						<div className="tm-legend__maker" key={maker}>
							<span className="tm-legend__maker-name">{maker}</span>
							{own.map((p) => (
								<button
									key={p.id}
									type="button"
									className="tm-chip"
									aria-pressed={shown.has(p.id)}
									onClick={() => onToggle(p.id)}
								>
									<Swatch fill={p.fill} />
									<span>{p.name}</span>
									<span className="tm-chip__count" aria-label={`${counts.get(p.id)} games`}>
										{counts.get(p.id)}
									</span>
								</button>
							))}
						</div>
					);
				})}
			</div>
		</div>
	);
}

function Detail({ game, onClear }: { game: Game | null; onClear: () => void }) {
	if (!game) {
		return (
			<div className="tm-detail tm-detail--empty" aria-live="polite">
				<Sprite art={tigerSmall} scale={4} className="tm-detail__tiger" />
				<p>Pick a tile, or a game in the ranked list, to pin its details here.</p>
			</div>
		);
	}
	const platform = platformOf(game.platform);
	return (
		<div className="tm-detail" aria-live="polite">
			<p className="tm-detail__platform">
				<Swatch fill={platform.fill} /> {platform.name}
			</p>
			<h3 className="tm-detail__name">{game.name}</h3>
			<p className="tm-detail__sales">
				<span className="tm-detail__value">{formatSales(game.sales)}</span>
				<span className="tm-detail__unit">million copies</span>
			</p>
			<dl className="tm-detail__facts">
				<div>
					<dt>Overall rank</dt>
					<dd>
						{game.rank} <span>of 100</span>
					</dd>
				</div>
				<div>
					<dt>On {platform.name}</dt>
					<dd>No. {game.platformRank}</dd>
				</div>
				<div>
					<dt>Share of {platform.name} sales in the top 100</dt>
					<dd>{Math.round((game.sales / game.platformTotal) * 100)}%</dd>
				</div>
			</dl>
			<button type="button" className="tm-button" onClick={onClear}>
				Unpin
			</button>
		</div>
	);
}

function Ranked({
	games,
	selected,
	onPick,
}: {
	games: Game[];
	selected: string | null;
	onPick: (key: string) => void;
}) {
	return (
		<section className="tm-ranked" aria-labelledby="tm-ranked-title">
			<h3 id="tm-ranked-title">Ranked list</h3>
			<div className="tm-ranked__scroll" tabIndex={0} role="region" aria-labelledby="tm-ranked-title">
				<table>
					<caption className="ps-visually-hidden">
						Best-selling games, highest first, with platform and sales in millions
					</caption>
					<thead>
						<tr>
							<th scope="col" className="num">
								#
							</th>
							<th scope="col">Game</th>
							<th scope="col" className="num">
								Sales (M)
							</th>
						</tr>
					</thead>
					<tbody>
						{games.map((g) => {
							const platform = platformOf(g.platform);
							return (
								<tr key={g.key} aria-selected={selected === g.key || undefined}>
									<td className="num">{g.rank}</td>
									<th scope="row">
										<button type="button" aria-pressed={selected === g.key} onClick={() => onPick(g.key)}>
											<span className="tm-ranked__name">{g.name}</span>
											<span className="tm-ranked__platform">
												<Swatch fill={platform.fill} />
												{platform.name}
											</span>
										</button>
									</th>
									<td className="num">{formatSales(g.sales)}</td>
								</tr>
							);
						})}
					</tbody>
				</table>
			</div>
		</section>
	);
}

export default function TreemapDiagram() {
	const [params, setParams] = useSearchParams();
	const { play } = useSound();
	const [data, setData] = useState<Dataset | null>(null);
	const [error, setError] = useState(false);
	const [attempt, setAttempt] = useState(0);
	const [width, setWidth] = useState(0);
	const [shown, setShown] = useState<ReadonlySet<string>>(
		() => new Set((params.get('platforms') ?? '').split(',').filter(Boolean)),
	);
	const root = useRef<HTMLDivElement>(null);
	const box = useRef<HTMLDivElement>(null);
	const controller = useRef<TreemapController | null>(null);
	const requested = params.get('game');
	const selected = data && requested && data.byKey.has(requested) ? requested : null;
	const game = selected && data ? data.byKey.get(selected)! : null;

	useEffect(() => {
		let live = true;
		setError(false);
		loadDataset().then(
			(d) => live && setData(d),
			() => live && setError(true),
		);
		return () => {
			live = false;
		};
	}, [attempt]);

	useLayoutEffect(() => {
		const el = box.current;
		if (!el) return;
		const update = () => setWidth(Math.floor(el.clientWidth));
		update();
		const ro = new ResizeObserver(update);
		ro.observe(el);
		return () => ro.disconnect();
	}, []);

	const writeParams = (next: { game?: string | null; platforms?: ReadonlySet<string> }) => {
		const g = next.game !== undefined ? next.game : selected;
		const p = next.platforms ?? shown;
		const out: Record<string, string> = {};
		if (g) out.game = g;
		if (p.size) out.platforms = [...p].join(',');
		setParams(out, { replace: true, preventScrollReset: true });
	};
	const pick = (key: string | null) => writeParams({ game: key });
	const pickRef = useRef(pick);
	pickRef.current = pick;

	useEffect(() => {
		if (!data || !root.current || width < 100) return;
		controller.current = mount(root.current, data.root, width, (key) => pickRef.current(key));
		return () => {
			controller.current?.destroy();
			controller.current = null;
		};
	}, [data, width]);

	useEffect(() => {
		controller.current?.select(selected);
	}, [selected, data, width]);
	useEffect(() => {
		controller.current?.filter(shown);
	}, [shown, data, width]);

	const setFilter = (next: Set<string>) => {
		setShown(next);
		writeParams({ platforms: next });
		play('cartridge');
	};
	const toggle = (id: string) => {
		const next = new Set(shown);
		if (next.has(id)) next.delete(id);
		else next.add(id);
		setFilter(next);
	};

	const listed = data ? data.games.filter((g) => shown.size === 0 || shown.has(g.platform)) : [];

	return (
		<main className="tm" onKeyDown={(e) => e.key === 'Escape' && selected && pick(null)}>
			<div className="tm-head">
				<h2 id="title">Video Game Sales</h2>
				<p id="description">
					The 100 best-selling video games, grouped by platform. Each tile’s area is the game’s sales; its color is the
					platform.
				</p>
			</div>

			{data && <Legend data={data} shown={shown} onToggle={toggle} onAll={() => setFilter(new Set())} />}

			<div className="tm-grid" ref={root}>
				<figure className="tm-board">
					<div className="tm-map" ref={box}>
						<div id="chart" />
						{!data && !error && <p className="tm-status">Loading the sales data…</p>}
						{error && (
							<div className="tm-status" role="alert">
								<p>The sales data didn’t load. Check your connection, then try again.</p>
								<button type="button" className="tm-button" onClick={() => setAttempt((a) => a + 1)}>
									Try again
								</button>
							</div>
						)}
					</div>
					<figcaption className="tm-board__source">
						Sales are in millions of copies, as given in the source. Labels appear on tiles large enough to read them.
						Source:{' '}
						<a id="source" href={VIDEO_GAMES_SOURCE}>
							freeCodeCamp’s video game sales dataset
						</a>
						.
					</figcaption>
				</figure>
				<aside className="tm-side" aria-label="Pinned game and ranked list">
					{data && <Detail game={game} onClear={() => pick(null)} />}
					{data && <Ranked games={listed} selected={selected} onPick={(key) => pick(key)} />}
				</aside>
			</div>
		</main>
	);
}
