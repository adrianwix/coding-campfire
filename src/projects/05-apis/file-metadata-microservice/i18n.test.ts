import { describe, expect, it } from 'vitest';
import { translator } from '../../../site/i18n';
import { expectCompleteCatalog } from '../../../site/i18n/testing';
import { messages } from './i18n';

describe('file metadata microservice messages', () => {
	it('is complete in every language', () => {
		expectCompleteCatalog(messages);
	});
	it('counts bytes with the plural rules', () => {
		expect(translator(messages, 'en').t('bytes', { count: 11 })).toBe('11 bytes');
		expect(translator(messages, 'es').t('bytes', { count: 1 })).toBe('1 byte');
		expect(translator(messages, 'de').t('bytes', { count: 1234 })).toBe('1.234 Bytes');
	});
});
