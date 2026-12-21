import { describe, expect, it } from 'vitest';
import { translator } from '../../../../site/i18n';
import { expectCompleteCatalog } from '../../../../site/i18n/testing';
import { messages } from './i18n';

describe('random quote machine messages', () => {
	it('is complete in every language', () => {
		expectCompleteCatalog(messages);
	});
	it('translates the buttons', () => {
		expect(translator(messages, 'en').t('newQuote')).toBe('New quote');
		expect(translator(messages, 'es').t('newQuote')).toBe('Nueva frase');
		expect(translator(messages, 'de').t('newQuote')).toBe('Neues Zitat');
	});
});
