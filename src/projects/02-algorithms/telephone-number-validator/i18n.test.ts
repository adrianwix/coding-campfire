import { describe, expect, it } from 'vitest';
import { translator } from '../../../site/i18n';
import { expectCompleteCatalog } from '../../../site/i18n/testing';
import { messages } from './i18n';

describe('telephone number validator messages', () => {
	it('is complete in every language', () => {
		expectCompleteCatalog(messages);
	});
	it('names the rules in each language', () => {
		expect(translator(messages, 'en').t('rule.code')).toBe('The country code must be 1');
		expect(translator(messages, 'es').t('rule.code')).toBe('El código de país debe ser 1');
		expect(translator(messages, 'de').t('rule.code')).toBe('Die Landesvorwahl muss 1 sein');
	});
});
