import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Field, PressButton, Select, SourceTag } from '../kit';
import { Sprite } from '../art/Sprite';
import { toPaths } from '../art/pixels';
import { arrowRight, pauseIcon, playIcon } from '../art/ui';
import { useReducedMotion } from '../art/useScenery';
import { useSound } from '../sound';
import { zoomInArt, zoomOutArt } from './art';
import { GRID, NODE_H, NODE_W, along, arrange, bounds, snap, track, type Coords, type Point } from './layout';
import { buildStops, isReturn, nodes, nodeText, serviceBySlug, serviceName, serviceNodes, services, type NodeId, type Stop } from './services';
import { useT } from '../i18n';
import { flowMessages } from './i18n';
import type { RequestFlowProps } from './types';
import './flow.css';

/** Ticks per hop while playing; each tick moves the parcel one step along the track. */
const TRAVEL = 6;
/** Tick length at 1× speed: slow enough to read each stage's text as the parcel travels. */
const TICK_MS = 170;
/** Below this board width the diagram stacks vertically and pan and zoom are off. */
const STACK_BELOW = 640;
/** Height of the wide board. */
const BOARD_H = 340;
const BAND_H = 54;
/** Board height kept clear for the caption and the tools. */
const TOP_STRIP = 60;

/** The speed slider: 0.5× to 2× in quarter steps. */
const SPEED_MIN = 0.5;
const SPEED_MAX = 2;
const SPEED_STEP = 0.25;
/** Matches the .rf-stage__more transition in flow.css. */
const STAGE_OPEN_MS = 260;

interface View {
	cx: number;
	cy: number;
	scale: number;
}

function NodeArt({ id }: { id: NodeId }) {
	const { w, paths } = toPaths(nodes[id].art);
	const scale = 3;
	return (
		<g transform={`translate(${-(w * scale) / 2} ${-NODE_H / 2 + 6}) scale(${scale})`} shapeRendering="crispEdges">
			{paths.map(p => (
				<path key={p.fill} fill={p.fill} d={p.d} />
			))}
		</g>
	);
}

/** Edges as [upstream, downstream] pairs: the chain, then one branch from the handler to each dependency. */
function edgesFor(ids: NodeId[]): [NodeId, NodeId][] {
	const chain: [NodeId, NodeId][] = [
		['browser', 'worker'],
		['worker', 'express'],
		['express', 'handler'],
	];
	return [...chain, ...ids.slice(4).map(dep => ['handler', dep] as [NodeId, NodeId])];
}

/**
 * The shared Request Flow: how one request travels from this page through the service worker, the
 * route table and the handler to each dependency and back. The diagram is draggable and zoomable on wide
 * screens and stacks on phones; the numbered stage list beside it is the accessible version and works on
 * its own.
 */
export function RequestFlow({ service, request, title, level = 3 }: RequestFlowProps) {
	const uid = useId().replace(/:/g, '');
	const Heading = `h${level}` as const;
	const { play: playCue } = useSound();
	const reduced = useReducedMotion();
	const text = useT(flowMessages);
	const { t, format } = text;

	// --- which service and request
	const [current, setCurrent] = useState(service);
	useEffect(() => setCurrent(service), [service]);
	const def = serviceBySlug.get(current) ?? services[0];
	const own = current === service && request && !request.example ? request : undefined;
	const shownExample = current === service && request?.example ? request : undefined;
	const shown = own ?? shownExample ?? def.example;
	const stops = useMemo(() => buildStops(def, shown, text), [def, shown, text]);
	const last = stops.length - 1;
	const requestKey = `${def.slug}|${shown.method}|${shown.path}|${JSON.stringify(shown.body ?? {})}|${shown.status ?? ''}`;

	// --- playback
	const [pos, setPos] = useState({ k: 0, t: 0 });
	const [playing, setPlaying] = useState(false);
	const [speed, setSpeed] = useState(1);
	useEffect(() => {
		setPos({ k: 0, t: 0 });
		setPlaying(false);
	}, [requestKey]);

	useEffect(() => {
		if (!playing) return;
		const ms = (reduced ? TICK_MS * TRAVEL : TICK_MS) / speed;
		const id = window.setInterval(() => {
			setPos(p => {
				if (p.k >= last) return p;
				const t = p.t + 1;
				return reduced || t >= TRAVEL ? { k: p.k + 1, t: 0 } : { k: p.k, t };
			});
		}, ms);
		return () => window.clearInterval(id);
	}, [playing, speed, reduced, last]);

	// Keep the current stage in view inside the list itself, never by scrolling the page.
	const stagesRef = useRef<HTMLOListElement>(null);
	useEffect(() => {
		const follow = () => {
			const list = stagesRef.current;
			const item = list?.children[pos.k] as HTMLElement | undefined;
			if (!list || !item || list.scrollHeight <= list.clientHeight) return;
			// The list is position: relative, so offsetTop is already measured from its top.
			const top = item.offsetTop - (list.clientHeight - item.offsetHeight) / 2;
			list.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' });
		};
		if (reduced) return follow();
		// Wait for the stage text to finish opening, so the list scrolls to where the stage ends up.
		const id = window.setTimeout(follow, STAGE_OPEN_MS);
		return () => window.clearTimeout(id);
	}, [pos.k, reduced]);

	// One bell when the response reaches the browser.
	const prevK = useRef(0);
	useEffect(() => {
		if (pos.k === last && prevK.current !== last && pos.k > 0) {
			playCue('bell');
			setPlaying(false);
		}
		prevK.current = pos.k;
	}, [pos.k, last, playCue]);

	const go = (k: number) => {
		setPlaying(false);
		setPos({ k: Math.max(0, Math.min(last, k)), t: 0 });
	};
	const togglePlay = () => {
		if (playing) return setPlaying(false);
		if (pos.k >= last) setPos({ k: 0, t: 0 });
		setPlaying(true);
	};

	// --- layout
	const boardRef = useRef<HTMLDivElement>(null);
	const svgRef = useRef<SVGSVGElement>(null);
	const [width, setWidth] = useState(0);
	useEffect(() => {
		const el = boardRef.current;
		if (!el) return;
		const ro = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
		ro.observe(el);
		setWidth(el.clientWidth);
		return () => ro.disconnect();
	}, []);
	const vertical = width > 0 && width < STACK_BELOW;
	const ids = useMemo(() => serviceNodes(def), [def]);
	const [placed, setCoords] = useState<Coords>(() => arrange(ids, false));
	// Until the effect below arranges a newly chosen service, its stations take their default places.
	const coords = useMemo<Coords>(() => {
		if (ids.every(id => placed[id])) return placed;
		return { ...arrange(ids, vertical), ...Object.fromEntries(ids.filter(id => placed[id]).map(id => [id, placed[id]])) };
	}, [ids, placed, vertical]);
	const [view, setView] = useState<View>({ cx: 0, cy: 0, scale: 1 });

	const fitTo = useCallback(
		(c: Coords) => {
			const b = bounds(c);
			// The caption and tools take the top strip of the board, so the cards fit below it.
			const scale = Math.min((width || 900) / b.w, (BOARD_H - TOP_STRIP) / b.h, 1.2);
			setView({ cx: b.x + b.w / 2, cy: b.y + b.h / 2 - TOP_STRIP / 2 / scale, scale });
		},
		[width],
	);
	const doArrange = useCallback(() => {
		const c = arrange(ids, vertical);
		setCoords(c);
		fitTo(c);
	}, [ids, vertical, fitTo]);
	// Re-arrange when the service or the orientation changes; keep the visitor's layout otherwise.
	const arrangedFor = useRef('');
	useEffect(() => {
		if (!width) return;
		const key = `${def.slug}|${vertical}`;
		if (arrangedFor.current === key) {
			if (!vertical) setView(v => ({ ...v })); // width changed: the viewBox follows
			return;
		}
		arrangedFor.current = key;
		doArrange();
	}, [def.slug, vertical, width, doArrange]);

	const zoomBy = useCallback((m: number) => setView(v => ({ ...v, scale: Math.max(0.4, Math.min(3, v.scale * m)) })), []);

	// Ctrl/⌘ + wheel zooms the board (a native listener, so the page zoom can be prevented).
	useEffect(() => {
		const el = svgRef.current;
		if (!el || vertical) return;
		const onWheel = (e: WheelEvent) => {
			if (!e.ctrlKey && !e.metaKey) return;
			e.preventDefault();
			zoomBy(e.deltaY < 0 ? 1.12 : 1 / 1.12);
		};
		el.addEventListener('wheel', onWheel, { passive: false });
		return () => el.removeEventListener('wheel', onWheel);
	}, [vertical, zoomBy]);

	const box = bounds(coords);
	// Stacked: the cards fill the width, but never grow past 1.1× on a wide phone or a zoomed page.
	const stackedScale = Math.min(width / box.w, 1.1);
	const stackedW = width / (stackedScale || 1);
	const viewBox = vertical
		? [box.x - (stackedW - box.w) / 2, box.y, stackedW, box.h]
		: [view.cx - width / view.scale / 2, view.cy - BOARD_H / view.scale / 2, width / view.scale, BOARD_H / view.scale];
	const svgHeight = vertical ? Math.round(box.h * stackedScale) : BOARD_H;
	const scale = vertical ? stackedScale : view.scale;

	// --- dragging (wide boards only): a node moves, the background pans
	const drag = useRef<{ id: NodeId | null; pointer: number; x: number; y: number; start: Point; moved: boolean } | null>(null);
	const visit = (id: NodeId) => {
		const next = stops.findIndex((s, i) => i > pos.k && s.node === id);
		go(next >= 0 ? next : stops.findIndex(s => s.node === id));
	};
	const onPointerDown = (e: PointerEvent<SVGSVGElement>) => {
		if (vertical || drag.current || e.button !== 0) return;
		const nodeEl = (e.target as Element).closest<SVGGElement>('[data-node]');
		const id = (nodeEl?.dataset.node as NodeId | undefined) ?? null;
		drag.current = { id, pointer: e.pointerId, x: e.clientX, y: e.clientY, start: id ? coords[id]! : [view.cx, view.cy], moved: false };
		e.currentTarget.setPointerCapture(e.pointerId);
	};
	const onPointerMove = (e: PointerEvent<SVGSVGElement>) => {
		const d = drag.current;
		if (!d || d.pointer !== e.pointerId) return;
		const dx = e.clientX - d.x;
		const dy = e.clientY - d.y;
		if (!d.moved && Math.hypot(dx, dy) < 5) return;
		d.moved = true;
		if (d.id) {
			const id = d.id;
			setCoords(c => ({ ...c, [id]: [snap(d.start[0] + dx / scale), snap(d.start[1] + dy / scale)] }));
		} else {
			setView(v => ({ ...v, cx: d.start[0] - dx / v.scale, cy: d.start[1] - dy / v.scale }));
		}
	};
	const onPointerUp = (e: PointerEvent<SVGSVGElement>) => {
		const d = drag.current;
		if (!d || d.pointer !== e.pointerId) return;
		drag.current = null;
		if (!d.moved && d.id) visit(d.id);
	};

	const onNodeKey = (id: NodeId) => (e: KeyboardEvent<SVGGElement>) => {
		const move: Record<string, Point> = { ArrowUp: [0, -GRID], ArrowDown: [0, GRID], ArrowLeft: [-GRID, 0], ArrowRight: [GRID, 0] };
		const m = move[e.key];
		if (m && !vertical) {
			e.preventDefault();
			e.stopPropagation();
			setCoords(c => ({ ...c, [id]: [c[id]![0] + m[0], c[id]![1] + m[1]] }));
		} else if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			visit(id);
		}
	};
	const onBoardKey = (e: KeyboardEvent<HTMLDivElement>) => {
		if (vertical || e.altKey || e.ctrlKey || e.metaKey) return;
		if (e.key === '+' || e.key === '=') zoomBy(1.25);
		else if (e.key === '-' || e.key === '_') zoomBy(0.8);
		else if (e.key === '0') fitTo(coords);
		else return;
		e.preventDefault();
	};

	// --- what to draw
	const edges = edgesFor(ids);
	const from = stops[pos.k];
	const to = stops[pos.k + 1] as Stop | undefined;
	const hopEdge = to ? edges.find(([a, b]) => (a === from.node && b === to.node) || (b === from.node && a === to.node)) : undefined;
	const hopTrack = (() => {
		if (!hopEdge || !to) return undefined;
		const [a, b] = hopEdge;
		const pts = track(coords[a]!, coords[b]!, vertical);
		return a === from.node ? pts : [...pts].reverse();
	})();
	const hopReturn = to ? isReturn(to.phase) : false;
	const travelling = !reduced && !!hopTrack && (playing || pos.t > 0);
	const parcel = travelling && hopTrack ? along(hopTrack, (pos.t + 0.5) / TRAVEL) : undefined;
	const visited = new Set(stops.slice(0, pos.k).map(s => s.node));
	// The caption names the hop under way, or the stage the flow has reached.
	const caption = travelling && to ? to : from;
	const captionReturn = isReturn(caption.phase);

	const sent = shown.body ? Object.entries(shown.body).filter(([, v]) => v !== undefined && v !== '') : [];

	return (
		<div className="rf" role="group" aria-label={typeof title === 'string' ? title : t('ui.label')}>
			<div className="rf-head">
				<div className="rf-request">
					{title && (
						<Heading className="rf-title" id={`${uid}-title`}>
							{title}
						</Heading>
					)}
					<p className="rf-request__line">
						<span className={`ps-k-method ps-k-method--${shown.method.toLowerCase()}`}>{shown.method}</span>
						<code className="rf-request__path">{shown.path}</code>
						{own ? <SourceTag source="live">{t('ui.yourLast')}</SourceTag> : <SourceTag source="example" />}
					</p>
					{sent.length > 0 && (
						<dl className="rf-request__body">
							{sent.map(([k, v]) => (
								<div key={k}>
									<dt>{k}</dt>
									<dd>{String(v)}</dd>
								</div>
							))}
						</dl>
					)}
				</div>
				<Field label={t('ui.service')} className="rf-service">
					{p => (
						<Select {...p} value={current} onChange={e => setCurrent(e.target.value)}>
							{services.map(s => (
								<option key={s.slug} value={s.slug}>
									{serviceName(s, text)}
								</option>
							))}
						</Select>
					)}
				</Field>
			</div>

			<div
				className={`rf-board ${vertical ? 'is-stacked' : ''}`}
				ref={boardRef}
				onKeyDown={onBoardKey}
				role="group"
				aria-label={t('ui.diagram')}
				aria-describedby={`${uid}-hint`}
			>
				<p className={`rf-caption ${captionReturn ? 'is-return' : 'is-out'}`} aria-hidden="true">
					<Sprite art={arrowRight} scale={2} flip={captionReturn} className="rf-caption__arrow" />
					<span>
						{stops.indexOf(caption) + 1}/{stops.length} · {caption.title}
					</span>
				</p>
				{!vertical && (
					<div className="rf-tools">
						<button type="button" className="rf-tool" onClick={() => zoomBy(0.8)} aria-label={t('ui.zoomOut')}>
							<Sprite art={zoomOutArt} scale={2} />
						</button>
						<button type="button" className="rf-tool" onClick={() => zoomBy(1.25)} aria-label={t('ui.zoomIn')}>
							<Sprite art={zoomInArt} scale={2} />
						</button>
						<button type="button" className="rf-tool" onClick={() => fitTo(coords)}>
							{t('ui.fit')}
						</button>
						<button type="button" className="rf-tool" onClick={doArrange}>
							{t('ui.arrange')}
						</button>
					</div>
				)}
				{width > 0 && (
					<svg
						ref={svgRef}
						className="rf-svg"
						width={width}
						height={svgHeight}
						viewBox={viewBox.join(' ')}
						onPointerDown={onPointerDown}
						onPointerMove={onPointerMove}
						onPointerUp={onPointerUp}
						onPointerCancel={() => (drag.current = null)}
					>
						<defs>
							<pattern id={`${uid}-dots`} width={GRID * 3} height={GRID * 3} patternUnits="userSpaceOnUse">
								<rect width="2" height="2" className="rf-dot" />
							</pattern>
						</defs>
						<rect x={-5000} y={-5000} width={10000} height={10000} fill={`url(#${uid}-dots)`} />
						<g aria-hidden="true">
							{edges.map(([a, b]) => {
								const pts = track(coords[a]!, coords[b]!, vertical).map(p => p.join(',')).join(' ');
								return (
									<g key={`${a}-${b}`}>
										<polyline points={pts} className="rf-sleepers" />
										<polyline points={pts} className="rf-rail" />
									</g>
								);
							})}
							{hopTrack && (
								<g className={hopReturn ? 'rf-hop is-return' : 'rf-hop is-out'}>
									<polyline points={hopTrack.map(p => p.join(',')).join(' ')} className="rf-hop__edge" />
									<polyline points={hopTrack.map(p => p.join(',')).join(' ')} className="rf-hop__line" />
									<HopArrow pts={hopTrack} />
								</g>
							)}
						</g>
						{ids.map(id => {
							const [x, y] = coords[id]!;
							const node = nodeText(id, text);
							const active = from.node === id;
							return (
								<g
									key={id}
									data-node={id}
									className={`rf-node ${active ? 'is-active' : ''} ${vertical ? '' : 'is-draggable'}`}
									transform={`translate(${x} ${y})`}
									tabIndex={0}
									role="button"
									aria-label={t(active ? 'ui.nodeCurrent' : 'ui.node', { name: node.name, sub: node.sub })}
									onKeyDown={onNodeKey(id)}
								>
									<rect className="rf-node__shadow" x={-NODE_W / 2 + 4} y={-NODE_H / 2 + 4} width={NODE_W} height={NODE_H} />
									<rect className="rf-node__panel" x={-NODE_W / 2} y={-NODE_H / 2} width={NODE_W} height={NODE_H} />
									<rect x={-NODE_W / 2 + 1} y={-NODE_H / 2 + 1} width={NODE_W - 2} height={BAND_H} fill={node.band} />
									<line className="rf-node__rule" x1={-NODE_W / 2} x2={NODE_W / 2} y1={-NODE_H / 2 + BAND_H + 1} y2={-NODE_H / 2 + BAND_H + 1} />
									<NodeArt id={id} />
									<rect
										className={`rf-node__lamp ${active ? 'is-on' : visited.has(id) ? 'is-done' : ''}`}
										x={NODE_W / 2 - 18}
										y={-NODE_H / 2 + 6}
										width={12}
										height={12}
									/>
									<text className="rf-node__name" y={NODE_H / 2 - 32} textAnchor="middle">
										{node.name}
									</text>
									<text className="rf-node__sub" y={NODE_H / 2 - 12} textAnchor="middle">
										{node.sub}
									</text>
									<rect className="rf-node__focus" x={-NODE_W / 2 - 6} y={-NODE_H / 2 - 6} width={NODE_W + 12} height={NODE_H + 12} />
								</g>
							);
						})}
						{parcel && (
							<g className={`rf-parcel ${hopReturn ? 'is-return' : 'is-out'}`} transform={`translate(${parcel.at[0]} ${parcel.at[1]})`} aria-hidden="true">
								<rect x={-14} y={-10} width={28} height={20} className="rf-parcel__box" />
								<path d="M-13 -8L0 2L13 -8" className="rf-parcel__flap" />
								<path
									className="rf-parcel__arrow"
									d={
										parcel.dir[0] > 0
											? 'M18 -6L26 0L18 6Z'
											: parcel.dir[0] < 0
												? 'M-18 -6L-26 0L-18 6Z'
												: parcel.dir[1] > 0
													? 'M-6 14L0 22L6 14Z'
													: 'M-6 -14L0 -22L6 -14Z'
									}
								/>
							</g>
						)}
					</svg>
				)}
			</div>
			<p className="rf-hint" id={`${uid}-hint`}>
				{vertical ? t('ui.hintStacked') : t('ui.hint')}
			</p>

			<div className="rf-controls">
				{/* Phones only: the stage in play, riding in the sticky control bar (the live region announces it). */}
				<p className="rf-now" aria-hidden="true">
					<span className="rf-now__num">
						{stops.indexOf(caption) + 1}/{stops.length}
					</span>
					<span className="rf-now__title">{caption.title}</span>
				</p>
				<PressButton variant="primary" onClick={togglePlay} icon={<Sprite art={playing ? pauseIcon : playIcon} scale={2} />}>
					{playing ? t('ui.pause') : pos.k >= last ? t('ui.replay') : t('ui.play')}
				</PressButton>
				<PressButton onClick={() => go(pos.k - 1)} disabled={pos.k === 0}>
					{t('ui.back')}
				</PressButton>
				<PressButton onClick={() => go(pos.k + 1)} disabled={pos.k >= last}>
					{t('ui.step')}
				</PressButton>
				<PressButton variant="quiet" onClick={() => go(0)}>
					{t('ui.reset')}
				</PressButton>
				<div className="rf-speed">
					<label className="rf-speed__label" htmlFor={`${uid}-speed`}>
						{t('ui.speed')} <output htmlFor={`${uid}-speed`}>{t('ui.speedValue', { speed: format.number(speed) })}</output>
					</label>
					<input
						id={`${uid}-speed`}
						className="rf-speed__range"
						type="range"
						min={SPEED_MIN}
						max={SPEED_MAX}
						step={SPEED_STEP}
						value={speed}
						aria-valuetext={t('ui.speedText', { count: speed, speed: format.number(speed) })}
						onChange={e => setSpeed(Number(e.target.value))}
					/>
				</div>
			</div>

			<p className="ps-visually-hidden" aria-live="polite" aria-atomic="true">
				{playing ? '' : t('ui.now', { n: pos.k + 1, total: stops.length, title: from.title, desc: from.desc })}
			</p>
			<ol className="rf-stages" aria-label={t('ui.stages')} ref={stagesRef}>
				{stops.map((s, i) => (
					<li key={i} className={`rf-stage ${i === pos.k ? 'is-current' : i < pos.k ? 'is-done' : ''} ${isReturn(s.phase) ? 'is-return' : 'is-out'}`} aria-current={i === pos.k ? 'step' : undefined}>
						<button type="button" className="rf-stage__button" onClick={() => go(i)}>
							<span className="rf-stage__num">{String(i + 1).padStart(2, '0')}</span>
							<span className="rf-stage__title">{s.title}</span>
						</button>
						{/* Every stage carries its text; only the current one is open, and it slides rather than snaps. */}
						<div className="rf-stage__more" aria-hidden={i !== pos.k}>
							<div className="rf-stage__clip">
								<p className="rf-stage__desc">{s.desc}</p>
							</div>
						</div>
					</li>
				))}
			</ol>
		</div>
	);
}

/** An arrowhead at the end of the hop's track, pointing the way the parcel goes. */
function HopArrow({ pts }: { pts: Point[] }) {
	const [x, y] = pts[pts.length - 1];
	const [px, py] = pts[pts.length - 2];
	const dx = Math.sign(x - px);
	const dy = Math.sign(y - py);
	const s = 9;
	const d =
		dx !== 0
			? `M${x} ${y}L${x - dx * s} ${y - s}L${x - dx * s} ${y + s}Z`
			: `M${x} ${y}L${x - s} ${y - dy * s}L${x + s} ${y - dy * s}Z`;
	return <path className="rf-hop__head" d={d} />;
}
