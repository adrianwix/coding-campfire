import { describe, expect, it } from 'vitest';
import { translator } from '../../../site/i18n';
import { expectCompleteCatalog } from '../../../site/i18n/testing';
import { messages } from './i18n';

describe('exercise tracker messages', () => {
	it('is complete in every language', () => {
		expectCompleteCatalog(messages);
	});
	it('counts trips with the plural rules', () => {
		expect(translator(messages, 'en').t('table.count', { name: 'alice', count: 1 })).toBe('alice: 1 trip');
		expect(translator(messages, 'es').t('table.count', { name: 'alice', count: 3 })).toBe('alice: 3 viajes');
		expect(translator(messages, 'de').t('table.count', { name: 'alice', count: 1 })).toBe('alice: 1 Fahrt');
	});
});
