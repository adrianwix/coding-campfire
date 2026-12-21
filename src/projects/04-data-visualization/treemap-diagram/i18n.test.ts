import { describe, expect, it } from 'vitest';
import { translator } from '../../../site/i18n';
import { expectCompleteCatalog } from '../../../site/i18n/testing';
import { messages } from './i18n';

describe('treemap diagram messages', () => {
	it('is complete in every language', () => {
		expectCompleteCatalog(messages);
	});
	it('counts games with the plural rules', () => {
		expect(translator(messages, 'es').t('legend.games', { count: 1 })).toBe('1 juego');
		expect(translator(messages, 'de').t('legend.games', { count: 7 })).toBe('7 Spiele');
	});
});
