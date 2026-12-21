import { describe, expect, it } from 'vitest';
import { translator } from '../../../site/i18n';
import { expectCompleteCatalog } from '../../../site/i18n/testing';
import { messages } from './i18n';

describe('roman numeral converter messages', () => {
	it('is complete in every language', () => {
		expectCompleteCatalog(messages);
	});
	it('fills in the numbers', () => {
		expect(translator(messages, 'en').t('stone.label', { num: 4 })).toBe('4 in Roman numerals');
		expect(translator(messages, 'es').t('error.large', { num: 4000 })).toContain('demasiado grande');
		expect(translator(messages, 'de').t('error.small', { num: 0 })).toContain('zu klein');
	});
});
