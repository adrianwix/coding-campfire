import { useEffect, useLayoutEffect, useRef, ViewTransition, type CSSProperties } from 'react';
import { useLocation, useNavigationType, useSearchParams } from 'react-router';
import { isFilter, lines, stops, stopsOnLine, type Line, type Stop } from './catalog';
import { readIndexMemory, routesShown, writeIndexMemory } from './indexMemory';
import { useSound } from './sound';
import { canPrefetchIdle, intentHandlers, preloadProject, whenIdle } from './prefetch';
import { useDocumentTitle } from './useDocumentTitle';
import { RailwayScene } from './art/RailwayScene';
import { Sprite } from './art/Sprite';
import { icons } from './art/icons';
import { arrowRight, campfire } from './art/ui';
import { Link, useT } from './i18n';
import { useNames } from './names';
import { siteMessages } from './site.i18n';
import './styles/index.css';

function Ticket({ stop }: { stop: Stop }) {
	const { play } = useSound();
	const names = useNames();
	const style = { '--line': stop.line.color, '--line-text': stop.line.text } as CSSProperties;
	return (
		<li className="ps-ticket-slot">
			<Link
				to={`/${stop.project.slug}`}
				className="ps-ticket"
				data-slug={stop.project.slug}
				style={style}
				{...intentHandlers(stop.project.slug)}
				onClick={() => {
					writeIndexMemory({ slug: stop.project.slug });
					play('open');
				}}
			>
				<span className="ps-ticket__main">
					<span className="ps-ticket__num">{stop.number}</span>
					<span className="ps-ticket__icon">
						{/* Shared with the project's sign: opening the ticket carries its icon up there. */}
						<ViewTransition name={`ps-icon-${stop.project.slug}`} default="none" share="ps-vt-morph">
							<Sprite art={icons[stop.project.slug]} scale={4} />
						</ViewTransition>
					</span>
					<span className="ps-ticket__name">{names.short(stop.project.slug)}</span>
				</span>
				<span className="ps-ticket__stub" aria-hidden="true">
					<span>{names.line(stop.line.id)}</span>
				</span>
			</Link>
		</li>
	);
}

function LineRow({ line }: { line: Line }) {
	const stops = stopsOnLine(line.id);
	const first = stops[0].number;
	const last = stops[stops.length - 1].number;
	const style = { '--line': line.color, '--line-text': line.text } as CSSProperties;
	const { t } = useT(siteMessages);
	const names = useNames();
	return (
		<section className="ps-line" aria-labelledby={`line-${line.id}`} style={style}>
			<div className="ps-line__head">
				<span className="ps-line__marker" aria-hidden="true" />
				<h3 className="ps-line__name" id={`line-${line.id}`}>
					{names.line(line.id)}
				</h3>
				<span className="ps-line__range">
					<span className="ps-visually-hidden">{t('index.tickets')} </span>
					{first === last ? first : `${first}–${last}`}
				</span>
				<span className="ps-line__track" aria-hidden="true" />
			</div>
			<ol className="ps-line__tickets">
				{stops.map(stop => (
					<Ticket key={stop.project.slug} stop={stop} />
				))}
			</ol>
		</section>
	);
}

const filters = ['all', ...lines.map(l => l.id)];

export function Index() {
	const { t } = useT(siteMessages);
	const names = useNames();
	useDocumentTitle(t('meta.title'));
	const [params, setParams] = useSearchParams();
	const location = useLocation();
	const navType = useNavigationType();
	const { play } = useSound();
	const listRef = useRef<HTMLDivElement>(null);
	const requested = params.get('line');
	const filter = isFilter(requested) ? requested : 'all';

	useEffect(() => writeIndexMemory({ filter }), [filter]);

	// At idle time, fetch the route chunks of tickets in view (not their datasets: those wait for intent).
	// Skipped when the visitor saves data or is on a 2G-slow connection.
	useEffect(() => {
		const list = listRef.current;
		if (!list || !canPrefetchIdle() || !('IntersectionObserver' in window)) return;
		const queue: string[] = [];
		let cancelIdle: (() => void) | null = null;
		const drain = () => {
			cancelIdle = null;
			const slug = queue.shift();
			if (slug) preloadProject(slug, { data: false });
			if (queue.length) cancelIdle = whenIdle(drain);
		};
		const io = new IntersectionObserver(entries => {
			for (const entry of entries) {
				if (!entry.isIntersecting) continue;
				io.unobserve(entry.target);
				queue.push((entry.target as HTMLElement).dataset.slug!);
			}
			if (queue.length && !cancelIdle) cancelIdle = whenIdle(drain);
		});
		list.querySelectorAll('[data-slug]').forEach(el => io.observe(el));
		return () => {
			io.disconnect();
			cancelIdle?.();
		};
	}, [filter]);

	// Remember where the index was when the visitor leaves it (a link, or Back and Forward): the clicked
	// ticket, or else the first ticket in view, and how far it sat from the top of the viewport.
	useEffect(() => {
		const save = (clicked?: Element | null) => {
			const tickets = [...(listRef.current?.querySelectorAll<HTMLElement>('[data-slug]') ?? [])];
			const anchor = (clicked?.closest('[data-slug]') as HTMLElement | null) ?? tickets.find(t => t.getBoundingClientRect().bottom > 0);
			writeIndexMemory({
				scroll: {
					y: Math.round(window.scrollY),
					anchor: anchor?.dataset.slug ?? null,
					top: Math.round(anchor?.getBoundingClientRect().top ?? 0),
				},
			});
		};
		const onClick = (event: MouseEvent) => {
			const link = (event.target as Element | null)?.closest?.('a[href]');
			if (link) save(link);
		};
		const onPop = () => save();
		document.addEventListener('click', onClick, true);
		window.addEventListener('popstate', onPop);
		return () => {
			document.removeEventListener('click', onClick, true);
			window.removeEventListener('popstate', onPop);
		};
	}, []);

	// Coming back from a project (header link or Back): the index opens where the visitor left it, with
	// focus on the ticket they came from, brought into view if it is out of sight (they moved on to
	// another project). A layout effect, so the view transition captures the restored position; placed
	// again on the next frame, after the hero has measured itself.
	useLayoutEffect(() => {
		const state = location.state as { focus?: string } | null;
		const returning = Boolean(state?.focus) || (navType === 'POP' && routesShown() > 0);
		const memory = readIndexMemory();
		const find = (slug: string | null) =>
			slug ? listRef.current?.querySelector<HTMLElement>(`[data-slug="${CSS.escape(slug)}"]`) ?? null : null;
		// The last project shown, which is the one just left, even when Back lands on an older entry.
		const ticket = returning ? find(memory.slug ?? state?.focus ?? null) : null;
		const place = () => {
			const anchor = find(memory.scroll.anchor);
			if (anchor) window.scrollBy(0, anchor.getBoundingClientRect().top - memory.scroll.top);
			else window.scrollTo(0, memory.scroll.y);
			if (!ticket) return;
			const box = ticket.getBoundingClientRect();
			if (box.bottom < 0 || box.top > window.innerHeight) ticket.scrollIntoView({ block: 'center' });
		};
		if (returning) {
			place();
			ticket?.focus({ preventScroll: true });
			const frame = requestAnimationFrame(place);
			return () => cancelAnimationFrame(frame);
		}
		if (location.hash === '#projects') document.getElementById('projects')?.scrollIntoView();
		// Only on arrival.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [location.key]);

	const choose = (id: string) => {
		play('tap');
		setParams(id === 'all' ? {} : { line: id }, { replace: true, preventScrollReset: true });
	};

	return (
		<main className="ps-index-page">
			<section className="ps-hero" aria-labelledby="ps-hero-title">
				<div className="ps-hero__copy">
					<h1 className="ps-hero__title" id="ps-hero-title">
						{t('index.hero')}
					</h1>
				</div>
				<RailwayScene className="ps-hero__scene" />
			</section>

			<aside className="ps-why" aria-labelledby="ps-why-title">
				<div className="ps-why__inner">
					<Sprite art={campfire} scale={3} className="ps-why__icon" />
					<div className="ps-why__body">
						<h2 className="ps-why__title" id="ps-why-title">
							{t('index.whyTitle')}
						</h2>
						<p className="ps-why__text">
							{t('index.whyText')}
						</p>
					</div>
					<Link to="/thank-you" className="ps-why__link" {...intentHandlers('thank-you')}>
						{t('index.readNote')}
						<Sprite art={arrowRight} scale={2} />
					</Link>
				</div>
			</aside>

			<section className="ps-index" id="projects" aria-labelledby="ps-index-title">
				<div className="ps-index__head">
					<h2 className="ps-index__title" id="ps-index-title">
						{t('index.title')}
					</h2>
					<div className="ps-filters" role="group" aria-label={t('index.filters')}>
						{filters.map(id => (
							<button
								key={id}
								type="button"
								className="ps-filter"
								aria-pressed={filter === id}
								onClick={() => choose(id)}
							>
								{id === 'all' ? t('index.all') : names.line(id)}
							</button>
						))}
					</div>
				</div>
				<p className="ps-visually-hidden" role="status">
					{filter === 'all'
						? t('index.showingAll', { count: stops.length })
						: t('index.showingLine', { line: names.line(filter), count: stopsOnLine(filter).length })}
				</p>
				<div ref={listRef} className="ps-index__lines">
					{lines
						.filter(line => filter === 'all' || filter === line.id)
						.map(line => (
							<LineRow key={line.id} line={line} />
						))}
				</div>
			</section>
		</main>
	);
}
