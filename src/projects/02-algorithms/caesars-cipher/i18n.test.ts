import { describe, expect, it } from 'vitest';
import { translator } from '../../../site/i18n';
import { expectCompleteCatalog } from '../../../site/i18n/testing';
import { messages } from './i18n';

describe('caesars cipher messages', () => {
	it('is complete in every language', () => {
		expectCompleteCatalog(messages);
	});
	it('translates the labels', () => {
		expect(translator(messages, 'es').t('swap')).toBe('Intercambiar');
		expect(translator(messages, 'de').t('field.label')).toBe('Nachricht');
	});
});
