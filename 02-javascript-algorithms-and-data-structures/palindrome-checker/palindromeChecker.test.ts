import { test } from 'node:test';
import assert from 'node:assert/strict';
import { palindrome } from './palindromeChecker.ts';

test('returns a boolean', () => {
	assert.equal(typeof palindrome('eye'), 'boolean');
});

test("palindrome(\"eye\") returns true", () => {
	assert.equal(palindrome("eye"), true);
});

test("palindrome(\"_eye\") returns true", () => {
	assert.equal(palindrome("_eye"), true);
});

test("palindrome(\"race car\") returns true", () => {
	assert.equal(palindrome("race car"), true);
});

test("palindrome(\"not a palindrome\") returns false", () => {
	assert.equal(palindrome("not a palindrome"), false);
});

test("palindrome(\"A man, a plan, a canal. Panama\") returns true", () => {
	assert.equal(palindrome("A man, a plan, a canal. Panama"), true);
});

test("palindrome(\"never odd or even\") returns true", () => {
	assert.equal(palindrome("never odd or even"), true);
});

test("palindrome(\"nope\") returns false", () => {
	assert.equal(palindrome("nope"), false);
});

test("palindrome(\"almostomla\") returns false", () => {
	assert.equal(palindrome("almostomla"), false);
});

test("palindrome(\"My age is 0, 0 si ega ym.\") returns true", () => {
	assert.equal(palindrome("My age is 0, 0 si ega ym."), true);
});

test("palindrome(\"1 eye for of 1 eye.\") returns false", () => {
	assert.equal(palindrome("1 eye for of 1 eye."), false);
});

test("palindrome(\"0_0 (: /-\\\\ :) 0-0\") returns true", () => {
	assert.equal(palindrome("0_0 (: /-\\ :) 0-0"), true);
});

test("palindrome(\"five|\\\\_/|four\") returns false", () => {
	assert.equal(palindrome("five|\\_/|four"), false);
});
