import { describe, expect, it } from 'vitest';
import { translator } from '../../../site/i18n';
import { expectCompleteCatalog } from '../../../site/i18n/testing';
import { messages } from './i18n';

describe('stock price checker messages', () => {
	it('is complete in every language', () => {
		expectCompleteCatalog(messages);
	});
	it('fills placeholders', () => {
		expect(translator(messages, 'de').t('board.source', { time: '12:00' })).toContain('12:00');
		expect(translator(messages, 'es').t('feed.live')).toBe('Fuente de precios activa');
	});
});
