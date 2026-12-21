import { describe, expect, it } from 'vitest';
import { translator } from '../../../site/i18n';
import { expectCompleteCatalog } from '../../../site/i18n/testing';
import { messages } from './i18n';

describe('request header parser messages', () => {
	it('is complete in every language', () => {
		expectCompleteCatalog(messages);
	});
	it('translates the tag', () => {
		expect(translator(messages, 'es').t('tag.ip')).toBe('Dirección IP');
		expect(translator(messages, 'de').t('ask')).toBe('Wer bin ich?');
	});
});
