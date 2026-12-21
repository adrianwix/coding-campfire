import { describe, expect, it } from 'vitest';
import { translator } from '../../../site/i18n';
import { expectCompleteCatalog } from '../../../site/i18n/testing';
import { messages } from './i18n';

describe('pomodoro clock messages', () => {
	it('is complete in every language', () => {
		expectCompleteCatalog(messages);
	});
	it('counts completed sessions with the plural rules', () => {
		expect(translator(messages, 'en').t('completed', { count: 1 })).toBe('1 focus session completed');
		expect(translator(messages, 'es').t('completed', { count: 3 })).toBe('3 sesiones de enfoque completadas');
		expect(translator(messages, 'de').t('completed', { count: 1 })).toBe('1 Fokus-Sitzung abgeschlossen');
	});
});
