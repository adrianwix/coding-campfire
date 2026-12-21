import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rot13 } from './caesarsCipher.ts';

const cases: [string, string][] = [
	['SERR PBQR PNZC', 'FREE CODE CAMP'],
	['SERR CVMMN!', 'FREE PIZZA!'],
	['SERR YBIR?', 'FREE LOVE?'],
	['GUR DHVPX OEBJA SBK WHZCF BIRE GUR YNML QBT.', 'THE QUICK BROWN FOX JUMPS OVER THE LAZY DOG.'],
];

for (const [input, expected] of cases) {
	test(`rot13(${JSON.stringify(input)}) decodes to ${expected}`, () => {
		assert.equal(rot13(input), expected);
	});
}
