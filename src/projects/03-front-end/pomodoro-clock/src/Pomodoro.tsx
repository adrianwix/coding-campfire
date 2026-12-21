import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Sprite } from '../../../../site/art/Sprite';
import { SceneryToggle } from '../../../../site/art/SceneryToggle';
import { tigerAwake, tigerSleep } from '../../../../site/art/tiger';
import { icons } from '../../../../site/art/icons';
import { pauseIcon, playIcon } from '../../../../site/art/ui';
import { useFrames, useScenery } from '../../../../site/art/useScenery';
import type { PixelArt } from '../../../../site/art/palette';
import { carriageLayout, hollow, NEAR, paintCarriage, steamFrames } from './art';
import { clampLength, DEFAULT_BREAK, DEFAULT_FOCUS, format, secondsLeft, type Phase } from './timer';
import bellUrl from '../media/bell.wav?url';

const tomato = icons['pomodoro-clock'];
const emptyTomato = hollow(tomato);
const minus: PixelArt = { rows: ['........', '........', '........', 'kkkkkkkk', 'kkkkkkkk', '........', '........', '........'] };
const plus: PixelArt = { rows: ['...kk...', '...kk...', '...kk...', 'kkkkkkkk', 'kkkkkkkk', '...kk...', '...kk...', '...kk...'] };
const SEGMENTS = 20;
const names: Record<Phase, string> = { focus: 'Focus', break: 'Break' };

function useMedia(query: string): boolean {
	return useSyncExternalStore(
		cb => {
			const mq = window.matchMedia(query);
			mq.addEventListener('change', cb);
			return () => mq.removeEventListener('change', cb);
		},
		() => window.matchMedia(query).matches,
		() => false,
	);
}

/** The carriage window: the valley outside, the tiger asleep on the sill (awake on a break), steam from the mug. */
function Carriage({ awake, compact, split }: { awake: boolean; compact: boolean; split: boolean }) {
	const box = useRef<HTMLDivElement>(null);
	const canvas = useRef<HTMLCanvasElement>(null);
	const [width, setWidth] = useState(0);
	const [height, setHeight] = useState(0);
	const [mugAt, setMugAt] = useState({ mugX: 0, mugY: 0 });
	const { moving, paused, reduced, togglePaused } = useScenery();
	const frame = useFrames(steamFrames.length, 260, moving);
	const L = carriageLayout(width || 640, compact, split ? height : 0);

	useLayoutEffect(() => {
		const el = box.current!;
		const measure = () => {
			setWidth(el.clientWidth);
			setHeight(el.clientHeight);
		};
		measure();
		const ro = new ResizeObserver(measure);
		ro.observe(el);
		return () => ro.disconnect();
	}, []);

	useLayoutEffect(() => {
		const c = canvas.current;
		if (!c || !width) return;
		c.width = L.w;
		c.height = L.h;
		setMugAt(paintCarriage(c.getContext('2d')!, L));
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [width, L.w, L.h, L.scale, compact]);

	const s = L.scale;
	const tiger = awake ? tigerAwake : tigerSleep;
	return (
		<div ref={box} className="pm-window" style={split ? undefined : { height: L.h * s }}>
			<div
				className="pm-window__art"
				role="img"
				aria-label={
					awake
						? 'Through a train window, a golden-hour valley. The young tiger on the sill is awake for the break.'
						: 'Through a train window, a golden-hour valley. The young tiger sleeps on the sill beside a steaming mug.'
				}
			>
				<canvas ref={canvas} className="pm-window__layer ps-pixelated" style={{ width: L.w * s, height: L.h * s }} />
				<Sprite
					art={tiger}
					scale={s * NEAR}
					className="pm-window__sprite"
					style={{ left: (L.winX0 + 4) * s, top: (L.sillY - tiger.rows.length * NEAR + 1) * s }}
				/>
				<Sprite
					art={steamFrames[reduced ? 0 : frame]}
					scale={s * NEAR}
					className="pm-window__sprite"
					style={{ left: (mugAt.mugX + NEAR) * s, top: (mugAt.mugY - 10 * NEAR) * s }}
				/>
			</div>
			<SceneryToggle paused={paused} reduced={reduced} onToggle={togglePaused} className="pm-window__toggle" />
		</div>
	);
}

/**
 * Focus and break timer. Keeps freeCodeCamp's 25 + 5 contract: #session-length, #break-length,
 * their -increment/-decrement buttons, #timer-label, #time-left, #start_stop, #reset and #beep.
 */
export default function Pomodoro() {
	const compact = useMedia('(max-width: 640px)');
	const split = useMedia('(min-width: 901px)');
	const [focusLen, setFocusLen] = useState(DEFAULT_FOCUS);
	const [breakLen, setBreakLen] = useState(DEFAULT_BREAK);
	const [phase, setPhase] = useState<Phase>('focus');
	const [running, setRunning] = useState(false);
	const [deadline, setDeadline] = useState(0);
	const [remaining, setRemaining] = useState(DEFAULT_FOCUS * 60);
	const [now, setNow] = useState(() => Date.now());
	const [completed, setCompleted] = useState(0);
	const [ringing, setRinging] = useState(false);
	const [announce, setAnnounce] = useState('');
	const beep = useRef<HTMLAudioElement>(null);
	const switchTimer = useRef<number | undefined>(undefined);
	const lengths = useRef({ focusLen, breakLen });
	lengths.current = { focusLen, breakLen };

	const timeLeft = running ? secondsLeft(deadline, now) : remaining;
	const total = (phase === 'focus' ? focusLen : breakLen) * 60;
	const filled = Math.min(SEGMENTS, Math.floor(((total - timeLeft) / total) * SEGMENTS));

	useEffect(() => {
		if (!running) return;
		const id = window.setInterval(() => setNow(Date.now()), 250);
		return () => window.clearInterval(id);
	}, [running]);

	// At 00:00: ring, hold the zero for a second, then start the other phase from its full length.
	useEffect(() => {
		if (!running || timeLeft > 0 || switchTimer.current !== undefined) return;
		// The bell is the clock's own sound, like a drum pad: it rings whatever the header's Sound switch says
		// (that switch covers interface sounds only).
		if (beep.current) {
			beep.current.currentTime = 0;
			void beep.current.play().catch(() => {});
		}
		const ended = phase;
		if (ended === 'focus') setCompleted(n => n + 1);
		setRinging(true);
		switchTimer.current = window.setTimeout(() => {
			switchTimer.current = undefined;
			const next: Phase = ended === 'focus' ? 'break' : 'focus';
			const minutes = next === 'focus' ? lengths.current.focusLen : lengths.current.breakLen;
			const at = Date.now();
			setPhase(next);
			setRinging(false);
			setNow(at);
			setDeadline(at + minutes * 60_000);
			setAnnounce(ended === 'focus' ? `Focus finished. ${minutes} minute break started.` : `Break over. ${minutes} minute focus started.`);
		}, 1000);
	}, [running, timeLeft, phase]);

	useEffect(() => () => window.clearTimeout(switchTimer.current), []);

	const startStop = () => {
		if (running) {
			window.clearTimeout(switchTimer.current);
			switchTimer.current = undefined;
			if (timeLeft === 0) {
				// Paused during the bell: the session already rang and counted, so hand over to the next phase now.
				// Otherwise resuming would run the 00:00 effect again (second beep, second tomato).
				const next: Phase = phase === 'focus' ? 'break' : 'focus';
				setPhase(next);
				setRemaining((next === 'focus' ? focusLen : breakLen) * 60);
			} else setRemaining(timeLeft);
			setRunning(false);
			setRinging(false);
			setAnnounce('Paused.');
		} else {
			const at = Date.now();
			setNow(at);
			setDeadline(at + remaining * 1000);
			setRunning(true);
			setAnnounce(`${names[phase]} running.`);
		}
	};

	const reset = useCallback(() => {
		window.clearTimeout(switchTimer.current);
		switchTimer.current = undefined;
		setRunning(false);
		setPhase('focus');
		setFocusLen(DEFAULT_FOCUS);
		setBreakLen(DEFAULT_BREAK);
		setRemaining(DEFAULT_FOCUS * 60);
		setCompleted(0);
		setRinging(false);
		setAnnounce('Reset to 25 minutes focus, 5 minutes break.');
		if (beep.current) {
			beep.current.pause();
			beep.current.currentTime = 0;
		}
	}, []);

	const adjust = (which: Phase, delta: number) => {
		if (running) return;
		const next = clampLength((which === 'focus' ? focusLen : breakLen) + delta);
		if (which === 'focus') setFocusLen(next);
		else setBreakLen(next);
		if (which === phase) setRemaining(next * 60);
	};

	const awake = phase === 'break' || ringing;
	const started = running || remaining !== total;
	const tomatoes = completed === 0 ? 0 : completed % 4 || 4;

	const lengthRow = (which: Phase, value: number) => {
		const id = which === 'focus' ? 'session' : 'break';
		return (
			<div className="pm-length">
				<span id={`${id}-label`} className="pm-length__name">
					{names[which]}
				</span>
				<button
					type="button"
					id={`${id}-decrement`}
					className="pm-step"
					onClick={() => adjust(which, -1)}
					aria-disabled={running || value <= 1}
					aria-label={`Shorter ${names[which].toLowerCase()}`}
				>
					<Sprite art={minus} scale={2} />
				</button>
				<span className="pm-length__value">
					<span id={`${id}-length`}>{value}</span> min
				</span>
				<button
					type="button"
					id={`${id}-increment`}
					className="pm-step"
					onClick={() => adjust(which, 1)}
					aria-disabled={running || value >= 60}
					aria-label={`Longer ${names[which].toLowerCase()}`}
				>
					<Sprite art={plus} scale={2} />
				</button>
			</div>
		);
	};

	return (
		<main className="pm" data-phase={phase}>
			<div className="pm-panel">
				<Carriage awake={awake} compact={compact} split={split} />
				<section className="pm-timer" aria-labelledby="timer-label">
					<div className="pm-phase">
						<Sprite art={tomato} scale={2} className="pm-phase__icon" />
						<h2 id="timer-label" className="pm-phase__name">
							{names[phase]}
						</h2>
					</div>
					<div id="time-left" className="pm-time" role="timer" data-ringing={ringing || undefined}>
						{format(timeLeft)}
					</div>
					<div className="pm-progress" aria-hidden="true">
						{Array.from({ length: SEGMENTS }, (_, i) => (
							<span key={i} data-on={i < filled || undefined} />
						))}
					</div>
					<div className="pm-actions">
						<button type="button" id="start_stop" className="pm-start" onClick={startStop}>
							<Sprite art={running ? pauseIcon : playIcon} scale={3} className="pm-start__icon" />
							{running ? 'Pause' : started ? 'Resume' : 'Start'}
						</button>
						<button type="button" id="reset" className="pm-reset" onClick={reset}>
							Reset
						</button>
					</div>
					{lengthRow('focus', focusLen)}
					{lengthRow('break', breakLen)}
					<p className="pm-note">{running ? 'Lengths lock while the timer runs.' : 'Set the lengths, then start.'}</p>
				</section>
			</div>
			<div className="pm-sessions">
				<span className="pm-sessions__label">Session {String(completed + 1).padStart(2, '0')}</span>
				<ol className="pm-tomatoes" aria-label={`${completed} focus ${completed === 1 ? 'session' : 'sessions'} completed`}>
					{Array.from({ length: 4 }, (_, i) => (
						<li key={i}>
							<Sprite art={i < tomatoes ? tomato : emptyTomato} scale={2} />
						</li>
					))}
				</ol>
				<span className="pm-sessions__hint">A two-note bell rings at 00:00, even with Sound off.</span>
			</div>
			<p className="ps-visually-hidden" role="status">
				{announce}
			</p>
			<audio id="beep" ref={beep} src={bellUrl} preload="auto" />
		</main>
	);
}
