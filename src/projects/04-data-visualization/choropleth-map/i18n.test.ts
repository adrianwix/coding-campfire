import { describe, expect, it } from 'vitest';
import { translator } from '../../../site/i18n';
import { expectCompleteCatalog } from '../../../site/i18n/testing';
import { messages } from './i18n';

describe('choropleth map messages', () => {
	it('is complete in every language', () => {
		expectCompleteCatalog(messages);
	});
	it('fills placeholders', () => {
		expect(translator(messages, 'es').t('detail.rankOf', { total: 3142 })).toBe('de 3142');
		expect(translator(messages, 'de').t('detail.stateMedian', { state: 'Texas' })).toBe('Median Texas');
	});
});
