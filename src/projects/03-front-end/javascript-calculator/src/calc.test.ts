import { describe, expect, it } from 'vitest';
import { expression, initial, press, shown, type Key } from './calc';

const run = (keys: string) => keys.split(' ').reduce((s, k) => press(s, k as Key), initial);
const show = (keys: string) => shown(run(keys));

describe('calculator (freeCodeCamp stories)', () => {
	it('starts at 0 and AC clears', () => {
		expect(shown(initial)).toBe('0');
		expect(show('5 + 3 AC')).toBe('0');
	});
	it('chains operations, applying each in order', () => {
		expect(show('3 + 5 * 6 - 2 / 4 =')).toBe('11.5');
		expect(show('1 2 + 3 =')).toBe('15');
	});
	it('drops leading zeros and extra decimal points', () => {
		expect(show('0 0 0')).toBe('0');
		expect(show('5 . . 0 . 1')).toBe('5.01');
		expect(show('. 5 + . 5 =')).toBe('1');
	});
	it('uses the last operator, minus after an operator is a sign', () => {
		expect(show('5 * - 5 =')).toBe('-25');
		expect(show('5 * - + 5 =')).toBe('10');
		expect(show('5 - - 5 =')).toBe('10');
	});
	it('continues from the result after =', () => {
		expect(show('5 - 2 = / 2 =')).toBe('1.5');
		expect(show('5 - 2 = 7')).toBe('7');
	});
	it('keeps precision without float noise', () => {
		expect(show('2 / 7 =')).toBe('0.285714285714');
		expect(show('0 . 1 + 0 . 2 =')).toBe('0.3');
	});
	it('reports dividing by zero and recovers on the next key', () => {
		const err = run('8 / 0 =');
		expect(shown(err)).toBe('Can’t divide by zero');
		expect(shown(press(err, '4'))).toBe('4');
	});
	it('CE clears only the entry', () => {
		expect(show('8 + 5 CE 2 =')).toBe('10');
	});
	it('prints the finished calculation for the receipt', () => {
		const s = run('1 2 * - 3 =');
		expect(s.printed).toEqual({ expression: '12 × −3', result: '-36' });
		expect(expression(s)).toBe('12 × −3 =');
	});
});
