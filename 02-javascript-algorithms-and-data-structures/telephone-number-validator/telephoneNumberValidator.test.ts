import { test } from 'node:test';
import assert from 'node:assert/strict';
import { telephoneCheck } from './telephoneNumberValidator.ts';

test('returns a boolean', () => {
	assert.equal(typeof telephoneCheck('555-555-5555'), 'boolean');
});

const cases: [string, boolean][] = [
	["1 555-555-5555", true],
	["1 (555) 555-5555", true],
	["5555555555", true],
	["555-555-5555", true],
	["(555)555-5555", true],
	["1(555)555-5555", true],
	["555-5555", false],
	["5555555", false],
	["1 555)555-5555", false],
	["1 555 555 5555", true],
	["1 456 789 4444", true],
	["123**&!!asdf#", false],
	["55555555", false],
	["(6054756961)", false],
	["2 (757) 622-7382", false],
	["0 (757) 622-7382", false],
	["-1 (757) 622-7382", false],
	["2 757 622-7382", false],
	["10 (757) 622-7382", false],
	["27576227382", false],
	["(275)76227382", false],
	["2(757)6227382", false],
	["2(757)622-7382", false],
	["555)-555-5555", false],
	["(555-555-5555", false],
	["(555)5(55?)-5555", false],
	["(555) 555-5555", true],
	["555 555 5555", true],
];

for (const [input, expected] of cases) {
	test(`telephoneCheck(${JSON.stringify(input)}) returns ${expected}`, () => {
		assert.equal(telephoneCheck(input), expected);
	});
}
