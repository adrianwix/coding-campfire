import { describe, expect, it } from 'vitest';
import { translator } from '../../../site/i18n';
import { expectCompleteCatalog } from '../../../site/i18n/testing';
import { messages } from './i18n';

describe('timestamp microservice messages', () => {
	it('is complete in every language', () => {
		expectCompleteCatalog(messages);
	});
	it('translates the board', () => {
		expect(translator(messages, 'es').t('board.title')).toBe('Reloj del andén');
		expect(translator(messages, 'de').t('submit')).toBe('Zeitstempel abrufen');
	});
});
