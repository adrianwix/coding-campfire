import { describe, expect, it } from 'vitest';
import { translator } from '../../../site/i18n';
import { expectCompleteCatalog } from '../../../site/i18n/testing';
import { messages } from './i18n';

describe('issue tracker messages', () => {
	it('is complete in every language', () => {
		expectCompleteCatalog(messages);
	});
	it('fills placeholders', () => {
		expect(translator(messages, 'es').t('board.title', { project: 'apitest' })).toBe('Tablero de apitest');
		expect(translator(messages, 'de').t('status', { text: 'x' })).toBe('Status: x');
	});
});
