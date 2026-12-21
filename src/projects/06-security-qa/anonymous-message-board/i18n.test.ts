import { describe, expect, it } from 'vitest';
import { translator } from '../../../site/i18n';
import { expectCompleteCatalog } from '../../../site/i18n/testing';
import { messages } from './i18n';

describe('anonymous message board messages', () => {
	it('is complete in every language', () => {
		expectCompleteCatalog(messages);
	});
	it('counts replies with the plural rules', () => {
		expect(translator(messages, 'en').t('replies.full', { count: 1 })).toBe('1 reply, newest first');
		expect(translator(messages, 'es').t('replies.shown', { count: 3 })).toBe('3 respuestas');
		expect(translator(messages, 'de').t('replies.someShown', { count: 5, shown: 3 })).toBe('5 Antworten, die 3 neuesten werden gezeigt');
	});
});
