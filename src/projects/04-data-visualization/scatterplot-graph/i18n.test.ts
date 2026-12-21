import { describe, expect, it } from 'vitest';
import { translator } from '../../../site/i18n';
import { expectCompleteCatalog } from '../../../site/i18n/testing';
import { messages } from './i18n';

describe('scatterplot graph messages', () => {
	it('is complete in every language', () => {
		expectCompleteCatalog(messages);
	});
	it('fills the table summary', () => {
		expect(translator(messages, 'es').t('table.summary', { count: 35 })).toBe('Mostrar los datos como tabla (35 subidas)');
		expect(translator(messages, 'de').t('table.summary', { count: 35 })).toBe('Daten als Tabelle anzeigen (35 Auffahrten)');
	});
});
