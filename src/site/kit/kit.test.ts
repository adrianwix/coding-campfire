import { describe, expect, it } from 'vitest';
import { tokenizeJson } from './JsonView';

describe('tokenizeJson', () => {
	it('tags keys, strings, numbers and literals and keeps every character', () => {
		const json = JSON.stringify({ unix: 1451001600000, utc: 'Fri, 25 Dec 2015', ok: true, note: null, n: -1.5e3 }, null, 2);
		const tokens = tokenizeJson(json);
		expect(tokens.map(t => t.text).join('')).toBe(json);
		expect(tokens.find(t => t.text === '"unix"')?.kind).toBe('key');
		expect(tokens.find(t => t.text === '"Fri, 25 Dec 2015"')?.kind).toBe('string');
		expect(tokens.find(t => t.text === '1451001600000')?.kind).toBe('number');
		expect(tokens.find(t => t.text === '-1500')?.kind).toBe('number');
		expect(tokens.filter(t => t.kind === 'literal').map(t => t.text)).toEqual(['true', 'null']);
	});
});
