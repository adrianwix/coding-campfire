import { describe, expect, it } from 'vitest';
import { translator } from '../../../site/i18n';
import { expectCompleteCatalog } from '../../../site/i18n/testing';
import { messages } from './i18n';

describe('cash register messages', () => {
	it('is complete in every language', () => {
		expectCompleteCatalog(messages);
	});
	it('counts coins and notes with the plural rules', () => {
		expect(translator(messages, 'en').t('drawer.coins', { count: 1 })).toBe('1 coin');
		expect(translator(messages, 'es').t('drawer.notes', { count: 3 })).toBe('3 billetes');
		expect(translator(messages, 'de').t('drawer.notes', { count: 1 })).toBe('1 Schein');
	});
});
