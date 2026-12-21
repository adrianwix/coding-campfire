// @vitest-environment jsdom
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('./art', async importOriginal => ({
	...(await importOriginal<typeof import('./art')>()),
	paintCarriage: () => ({ mugX: 0, mugY: 0 }),
}));
vi.mock('../media/bell.wav?url', () => ({ default: 'bell.wav' }));

import { createElement } from 'react';
import Pomodoro from './Pomodoro';

const el = (id: string) => document.getElementById(id)!;
const click = (id: string) => act(() => void fireEvent.click(el(id)));
const advance = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

let plays = 0;

beforeEach(() => {
	vi.useFakeTimers();
	plays = 0;
	window.matchMedia = ((query: string) => ({
		matches: false,
		media: query,
		addEventListener: () => {},
		removeEventListener: () => {},
	})) as unknown as typeof window.matchMedia;
	HTMLMediaElement.prototype.play = function () {
		plays++;
		return Promise.resolve();
	};
	HTMLMediaElement.prototype.pause = () => {};
	HTMLCanvasElement.prototype.getContext = (() => null) as never;
	vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
	render(createElement(Pomodoro));
});

afterEach(() => {
	cleanup();
	vi.useRealTimers();
});

/** Sets session and break to 1 minute, starts, and runs the clock to 00:00. */
function runToZero() {
	for (let i = 0; i < 24; i++) click('session-decrement');
	for (let i = 0; i < 4; i++) click('break-decrement');
	click('start_stop');
	advance(60_000);
}

describe('pomodoro clock', () => {
	it('beeps at 00:00 and starts the break from its full length', () => {
		runToZero();
		expect(el('time-left').textContent).toBe('00:00');
		expect(plays).toBe(1);
		advance(1000);
		expect(el('timer-label').textContent).toBe('Break');
		expect(el('time-left').textContent).toBe('01:00');
	});

	it('rings once and counts one session when paused and resumed during the bell', () => {
		runToZero();
		expect(plays).toBe(1);
		click('start_stop'); // pause within the second
		advance(300);
		click('start_stop'); // resume
		advance(5000);
		expect(plays).toBe(1);
		expect(document.querySelector('.pm-tomatoes')!.getAttribute('aria-label')).toBe('1 focus session completed');
		expect(el('timer-label').textContent).toBe('Break');
	});

	it('reset rewinds to 25:00', () => {
		runToZero();
		click('reset');
		expect(el('time-left').textContent).toBe('25:00');
		expect(el('timer-label').textContent).toBe('Focus');
	});
});
