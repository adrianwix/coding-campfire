import { useCallback, useEffect, useState } from 'react';

const KEY = 'pixel-station:scenery';

function query(): MediaQueryList | null {
	return typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
}

/** True when the visitor asked the system for less motion. */
export function useReducedMotion(): boolean {
	const [reduced, setReduced] = useState(() => query()?.matches ?? false);
	useEffect(() => {
		const mq = query();
		if (!mq) return;
		const onChange = () => setReduced(mq.matches);
		mq.addEventListener('change', onChange);
		return () => mq.removeEventListener('change', onChange);
	}, []);
	return reduced;
}

/**
 * Whether looping scenery may move: never with reduced motion, and not after the visitor paused it
 * (remembered across pages and visits).
 */
export function useScenery(): { moving: boolean; paused: boolean; reduced: boolean; togglePaused: () => void } {
	const reduced = useReducedMotion();
	const [paused, setPaused] = useState(() => {
		try {
			return localStorage.getItem(KEY) === 'paused';
		} catch {
			return false;
		}
	});
	const togglePaused = useCallback(() => {
		setPaused(p => {
			try {
				localStorage.setItem(KEY, p ? 'moving' : 'paused');
			} catch {
				/* remembered for this page only */
			}
			return !p;
		});
	}, []);
	return { moving: !reduced && !paused, paused, reduced, togglePaused };
}

/** Steps through `count` frames every `ms` while `active`; returns the current frame. */
export function useFrames(count: number, ms: number, active: boolean): number {
	const [frame, setFrame] = useState(0);
	useEffect(() => {
		if (!active) {
			setFrame(0);
			return;
		}
		const id = window.setInterval(() => setFrame(f => (f + 1) % count), ms);
		return () => window.clearInterval(id);
	}, [count, ms, active]);
	return frame;
}
