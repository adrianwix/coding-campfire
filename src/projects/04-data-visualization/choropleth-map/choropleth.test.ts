import { describe, expect, it } from 'vitest';
import { color, ramp, stepLabel, stepOf } from './src/data';

describe('choropleth colour steps', () => {
	it('puts Franklin County, WA (15.4 %) in the 15–20 % step', () => {
		expect(stepOf(15.4)).toBe(2);
		expect(stepLabel(2)).toBe('15–20%');
		expect(color(15.4)).toBe(ramp[2]);
	});
	it('gives the extremes of the data a colour', () => {
		expect(color(2.6)).toBe(ramp[0]);
		expect(color(75.1)).toBe(ramp[8]);
	});
});
