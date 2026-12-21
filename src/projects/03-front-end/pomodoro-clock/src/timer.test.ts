import { describe, expect, it } from 'vitest';
import { clampLength, format, secondsLeft } from './timer';

describe('pomodoro timer', () => {
	it('formats mm:ss including a full hour', () => {
		expect(format(25 * 60)).toBe('25:00');
		expect(format(59)).toBe('00:59');
		expect(format(3600)).toBe('60:00');
		expect(format(-3)).toBe('00:00');
	});
	it('keeps lengths between 1 and 60 minutes', () => {
		expect(clampLength(0)).toBe(1);
		expect(clampLength(61)).toBe(60);
		expect(clampLength(25)).toBe(25);
	});
	it('counts whole seconds from a deadline', () => {
		expect(secondsLeft(10_000, 0)).toBe(10);
		expect(secondsLeft(10_000, 9_001)).toBe(1);
		expect(secondsLeft(10_000, 10_000)).toBe(0);
		expect(secondsLeft(10_000, 12_000)).toBe(0);
	});
});
