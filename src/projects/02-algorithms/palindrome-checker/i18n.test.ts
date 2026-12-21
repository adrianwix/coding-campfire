import { describe, expect, it } from 'vitest';
import { translator } from '../../../site/i18n';
import { expectCompleteCatalog } from '../../../site/i18n/testing';
import { messages } from './i18n';

describe('palindrome checker messages', () => {
	it('is complete in every language', () => {
		expectCompleteCatalog(messages);
	});
	it('counts characters with the plural rules', () => {
		expect(translator(messages, 'en').t('board.same', { count: 1 })).toBe('All 1 character reads the same both ways');
		expect(translator(messages, 'es').t('board.same', { count: 7 })).toBe('Los 7 caracteres se leen igual en ambos sentidos');
		expect(translator(messages, 'de').t('board.differ', { position: 3, forward: 'a', reversed: 'b' })).toBe('Stelle 3: a ≠ b');
	});
});
