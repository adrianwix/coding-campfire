import { useCallback, useEffect, useLayoutEffect, useRef, useState, ViewTransition, type CSSProperties, type KeyboardEvent } from 'react';
import { lines, nextStop, prevStop, stops, stopsOnLine, type Stop } from './catalog';
import { canPrefetchIdle, intentHandlers, preloadProject, whenIdle } from './prefetch';
import { setNavHint } from './navDirection';
import { useSound } from './sound';
import { Sprite } from './art/Sprite';
import { icons } from './art/icons';
import { arrowRight } from './art/ui';
import { Link, useT } from './i18n';
import { useNames } from './names';
import { siteMessages } from './site.i18n';
import './styles/project-nav.css';

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The scroll offset that puts `item` in the middle of `viewport`. */
function centredLeft(viewport: HTMLElement, item: HTMLElement): number {
	const vp = viewport.getBoundingClientRect();
	const it = item.getBoundingClientRect();
	return viewport.scrollLeft + (it.left - vp.left) - (vp.width - it.width) / 2;
}

/**
 * The project strip: all 26 projects in one scrolling row, grouped by line, the current one centred and
 * lit. One tab stop (a roving tabindex): arrow keys, Home and End move along it; the scroll buttons are
 * a pointer convenience, so they stay out of the tab order and the accessibility tree.
 */
export function ProjectStrip({ stop }: { stop: Stop }) {
	const { play } = useSound();
	const { t } = useT(siteMessages);
	const names = useNames();
	const viewportRef = useRef<HTMLDivElement>(null);
	const slug = stop.project.slug;
	const [active, setActive] = useState(slug);
	const [edges, setEdges] = useState({ start: true, end: true });
	const placed = useRef(false);

	const itemFor = (s: string) => viewportRef.current?.querySelector<HTMLElement>(`[data-slug="${CSS.escape(s)}"]`) ?? null;

	const measure = useCallback(() => {
		const vp = viewportRef.current;
		if (!vp) return;
		const max = vp.scrollWidth - vp.clientWidth;
		setEdges({ start: vp.scrollLeft <= 1, end: vp.scrollLeft >= max - 1 });
	}, []);

	// The current project sits in the middle: placed before the first paint, then glides on later changes.
	useLayoutEffect(() => {
		setActive(slug);
		const vp = viewportRef.current;
		const item = itemFor(slug);
		if (!vp || !item) return;
		const left = centredLeft(vp, item);
		const first = !placed.current;
		if (first || reducedMotion()) vp.scrollLeft = left;
		else vp.scrollTo({ left, behavior: 'smooth' });
		placed.current = true;
		measure();
		// The web fonts can land after the first placement and widen the names: place it again, unless
		// the visitor has already scrolled the strip.
		if (first) {
			const placedAt = vp.scrollLeft;
			document.fonts?.ready.then(() => {
				if (vp.scrollLeft === placedAt && item.isConnected) vp.scrollLeft = centredLeft(vp, item);
			});
		}
	}, [slug, measure]);

	useEffect(() => {
		const vp = viewportRef.current;
		if (!vp) return;
		let frame = 0;
		const onScroll = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(measure);
		};
		vp.addEventListener('scroll', onScroll, { passive: true });
		const ro = new ResizeObserver(onScroll);
		ro.observe(vp);
		return () => {
			cancelAnimationFrame(frame);
			vp.removeEventListener('scroll', onScroll);
			ro.disconnect();
		};
	}, [measure]);

	// Neighbours are the likeliest next stops: fetch their chunks when the browser is idle.
	useEffect(() => {
		if (!canPrefetchIdle()) return;
		return whenIdle(() => {
			preloadProject(nextStop(slug).project.slug, { data: false });
			preloadProject(prevStop(slug).project.slug, { data: false });
		});
	}, [slug]);

	const page = (direction: 1 | -1) => {
		const vp = viewportRef.current;
		if (!vp) return;
		vp.scrollBy({ left: direction * vp.clientWidth * 0.8, behavior: reducedMotion() ? 'auto' : 'smooth' });
	};

	const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
		const i = stops.findIndex(s => s.project.slug === active);
		const target =
			event.key === 'ArrowRight' ? stops[Math.min(i + 1, stops.length - 1)]
			: event.key === 'ArrowLeft' ? stops[Math.max(i - 1, 0)]
			: event.key === 'Home' ? stops[0]
			: event.key === 'End' ? stops[stops.length - 1]
			: null;
		if (!target) return;
		event.preventDefault();
		setActive(target.project.slug);
		const item = itemFor(target.project.slug);
		item?.focus({ preventScroll: true });
		// One step glides; Home and End jump.
		const glide = (event.key === 'ArrowRight' || event.key === 'ArrowLeft') && !reducedMotion();
		item?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: glide ? 'smooth' : 'auto' });
	};

	return (
		<nav className="ps-chrome ps-strip" aria-label={t('strip.label')}>
			<div className="ps-strip__inner">
				<button
					type="button"
					className="ps-strip__scroll ps-strip__scroll--prev"
					aria-hidden="true"
					tabIndex={-1}
					disabled={edges.start}
					onClick={() => page(-1)}
				>
					<Sprite art={arrowRight} scale={2} flip />
				</button>
				<div className="ps-strip__viewport" ref={viewportRef} onKeyDown={onKeyDown}>
					<ul className="ps-strip__lines">
						{lines.map(line => (
							<li
								key={line.id}
								className="ps-strip__line"
								style={{ '--line': line.color, '--line-text': line.text } as CSSProperties}
							>
								<span className="ps-strip__label" id={`strip-${line.id}`}>
									<span className="ps-strip__marker" aria-hidden="true" />
									{names.line(line.id)}
								</span>
								<ol className="ps-strip__items" aria-labelledby={`strip-${line.id}`}>
									{stopsOnLine(line.id).map(s => {
										const current = s.project.slug === slug;
										return (
											<li key={s.project.slug}>
												<Link
													to={`/${s.project.slug}`}
													className="ps-strip__item"
													data-slug={s.project.slug}
													aria-current={current ? 'page' : undefined}
													tabIndex={s.project.slug === active ? 0 : -1}
													onFocus={() => {
														setActive(s.project.slug);
														preloadProject(s.project.slug);
													}}
													onPointerEnter={intentHandlers(s.project.slug).onPointerEnter}
													onTouchStart={intentHandlers(s.project.slug).onTouchStart}
													onClick={() => {
														if (!current) play('open');
													}}
												>
													<Sprite art={icons[s.project.slug]} scale={2} className="ps-strip__icon" />
													<span className="ps-strip__text">
														<span className="ps-strip__num">{s.number}</span>
														<span className="ps-strip__name">{names.short(s.project.slug)}</span>
													</span>
													<span className="ps-strip__stub" aria-hidden="true" />
												</Link>
											</li>
										);
									})}
								</ol>
							</li>
						))}
					</ul>
				</div>
				<button
					type="button"
					className="ps-strip__scroll ps-strip__scroll--next"
					aria-hidden="true"
					tabIndex={-1}
					disabled={edges.end}
					onClick={() => page(1)}
				>
					<Sprite art={arrowRight} scale={2} />
				</button>
			</div>
		</nav>
	);
}

/**
 * The project's sign: its icon, number and title, with Previous and Next. The icon shares a
 * view-transition name with the index ticket, so opening a ticket carries it up into this sign.
 */
export function ProjectHead({ stop }: { stop: Stop }) {
	const slug = stop.project.slug;
	const prev = prevStop(slug);
	const next = nextStop(slug);
	const { t } = useT(siteMessages);
	const names = useNames();
	return (
		<div className="ps-chrome ps-head">
			<div className="ps-head__inner">
				<div className="ps-head__sign">
					<ViewTransition name={`ps-icon-${slug}`} default="none" share="ps-vt-morph">
						<span className="ps-head__icon">
							<Sprite art={icons[slug]} scale={3} />
						</span>
					</ViewTransition>
					<h1 className="ps-head__title" id="ps-project-title" tabIndex={-1}>
						<span className="ps-head__num">{stop.number}</span>{' '}
						{names.title(slug)}
					</h1>
				</div>
				<nav className="ps-head__steps" aria-label={t('head.steps')}>
					<Link
						to={`/${prev.project.slug}`}
						className="ps-step ps-step--prev"
						onClick={() => setNavHint('back')}
						{...intentHandlers(prev.project.slug)}
					>
						<Sprite art={arrowRight} scale={2} flip className="ps-step__arrow" />
						<span>
							{t('head.previous')}
							<span className="ps-visually-hidden">
								: {prev.number} {names.title(prev.project.slug)}
							</span>
						</span>
					</Link>
					<Link
						to={`/${next.project.slug}`}
						className="ps-step ps-step--next"
						onClick={() => setNavHint('forward')}
						{...intentHandlers(next.project.slug)}
					>
						<span>
							{t('head.next')}
							<span className="ps-visually-hidden">
								: {next.number} {names.title(next.project.slug)}
							</span>
						</span>
						<Sprite art={arrowRight} scale={2} className="ps-step__arrow" />
					</Link>
				</nav>
			</div>
		</div>
	);
}
