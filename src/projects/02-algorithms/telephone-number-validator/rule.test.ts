import { describe, expect, it } from 'vitest';
import { lcd, rule } from './rule';
import { telephoneCheck } from './telephoneNumberValidator';

const invalid: [string, RegExp][] = [
	['555-5555', /10 digits/],
	['1 555)555-5555', /balanced/],
	['123**&!!asdf#', /10 digits/],
	['(6054756961)', /3-digit area code/],
	['2 (757) 622-7382', /country code must be 1/],
	['-1 (757) 622-7382', /right after the country code/],
	['10 (757) 622-7382', /10 digits after the country code/],
	['(555-555-5555', /balanced/],
	['(555)5(55?)-5555', /Question marks/],
	['2(757)622-7382', /country code must be 1/],
];

describe('rule', () => {
	it.each(invalid)('names a specific reason for %s', (input, reason) => {
		expect(telephoneCheck(input)).toBe(false);
		expect(rule(input, false)).toMatch(reason);
	});
	it('describes valid numbers', () => {
		expect(rule('1 (555) 555-5555', telephoneCheck('1 (555) 555-5555'))).toBe('Country code 1, then 10 digits');
		expect(rule('555-555-5555', telephoneCheck('555-555-5555'))).toBe('10 digits, no country code');
	});
	it('groups digits for the display', () => {
		expect(lcd('')).toBe('--- --- ----');
		expect(lcd('1 (555) 555-5555')).toBe('1 555 555 5555');
		expect(lcd('555-5555')).toBe('555 555 5');
	});
});
