import { describe, expect, it } from 'vitest';
import { translator } from '../../../site/i18n';
import { expectCompleteCatalog } from '../../../site/i18n/testing';
import { messages } from './i18n';

describe('bar chart messages', () => {
	it('is complete in every language', () => {
		expectCompleteCatalog(messages);
	});
	it('names quarters and amounts', () => {
		expect(translator(messages, 'en').t('quarter', { quarter: 1, year: '1997' })).toBe('Q1 1997');
		expect(translator(messages, 'es').t('quarter', { quarter: 2, year: '1997' })).toBe('T2 1997');
		expect(translator(messages, 'de').t('billion', { amount: '1.234,5' })).toBe('1.234,5 Mrd. $');
	});
});
