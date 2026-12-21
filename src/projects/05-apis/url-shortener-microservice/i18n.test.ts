import { describe, expect, it } from 'vitest';
import { translator } from '../../../site/i18n';
import { expectCompleteCatalog } from '../../../site/i18n/testing';
import { messages } from './i18n';

describe('url shortener messages', () => {
	it('is complete in every language', () => {
		expectCompleteCatalog(messages);
	});
	it('translates the plate', () => {
		expect(translator(messages, 'es').t('plate.word')).toBe('Andén');
		expect(translator(messages, 'de').t('plate.word')).toBe('Gleis');
	});
});
