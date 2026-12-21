import { describe, expect, it } from 'vitest';
import { translator } from '../../../site/i18n';
import { expectCompleteCatalog } from '../../../site/i18n/testing';
import { messages } from './i18n';

describe('heat map messages', () => {
	it('is complete in every language', () => {
		expectCompleteCatalog(messages);
	});
	it('fills in the base temperature with the language number format', () => {
		const es = translator(messages, 'es');
		expect(es.t('strip.from', { base: es.format.number(8.66) })).toBe('respecto a la base de 8,66 °C');
		expect(translator(messages, 'de').t('window.later')).toBe('Später');
	});
});
