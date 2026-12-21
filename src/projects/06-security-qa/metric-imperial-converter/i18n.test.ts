import { describe, expect, it } from 'vitest';
import { translator } from '../../../site/i18n';
import { expectCompleteCatalog } from '../../../site/i18n/testing';
import { messages } from './i18n';

describe('metric-imperial converter messages', () => {
	it('is complete in every language', () => {
		expectCompleteCatalog(messages);
	});
	it('fills the dial reading', () => {
		expect(translator(messages, 'es').t('dial.reads', { value: '2,5', unit: 'gal' })).toBe('La báscula marca 2,5 gal');
		expect(translator(messages, 'de').t('dial.reads', { value: '2,5', unit: 'gal' })).toBe('Die Waage zeigt 2,5 gal');
	});
});
