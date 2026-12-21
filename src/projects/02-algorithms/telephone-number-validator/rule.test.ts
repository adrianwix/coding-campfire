import { describe, expect, it } from 'vitest';
import { lcd, rule } from './rule';
import { telephoneCheck } from './telephoneNumberValidator';

const invalid: [string, string][] = [
	['555-5555', 'length'],
	['1 555)555-5555', 'balanced'],
	['123**&!!asdf#', 'length'],
	['(6054756961)', 'areaDigits'],
	['2 (757) 622-7382', 'code'],
	['-1 (757) 622-7382', 'areaAfterCode'],
	['10 (757) 622-7382', 'length'],
	['(555-555-5555', 'balanced'],
	['(555)5(55?)-5555', 'question'],
	['2(757)622-7382', 'code'],
];

describe('rule', () => {
	it.each(invalid)('names a specific reason for %s', (input, reason) => {
		expect(telephoneCheck(input)).toBe(false);
		expect(rule(input, false)).toBe(reason);
	});
	it('describes valid numbers', () => {
		expect(rule('1 (555) 555-5555', telephoneCheck('1 (555) 555-5555'))).toBe('withCode');
		expect(rule('555-555-5555', telephoneCheck('555-555-5555'))).toBe('noCode');
	});
	it('groups digits for the display', () => {
		expect(lcd('')).toBe('--- --- ----');
		expect(lcd('1 (555) 555-5555')).toBe('1 555 555 5555');
		expect(lcd('555-5555')).toBe('555 555 5');
	});
});
