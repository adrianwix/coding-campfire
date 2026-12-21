/** Pure helpers for the Pomodoro: lengths, formatting and deadline arithmetic. */

export const DEFAULT_FOCUS = 25;
export const DEFAULT_BREAK = 5;
export const MIN_LENGTH = 1;
export const MAX_LENGTH = 60;

export type Phase = 'focus' | 'break';

export function clampLength(minutes: number): number {
	return Math.min(MAX_LENGTH, Math.max(MIN_LENGTH, minutes));
}

/** mm:ss, with 60:00 for an hour (freeCodeCamp's format). */
export function format(seconds: number): string {
	const s = Math.max(0, Math.round(seconds));
	return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

/**
 * Whole seconds left before `deadline` (ms since epoch). Counting from a deadline rather than
 * decrementing on every tick keeps the clock right when the tab is throttled in the background.
 */
export function secondsLeft(deadline: number, now: number): number {
	return Math.max(0, Math.ceil((deadline - now) / 1000));
}
