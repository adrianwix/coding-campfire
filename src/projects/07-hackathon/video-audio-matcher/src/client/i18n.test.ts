import { describe, expect, it } from 'vitest';
import { translator } from '../../../../../site/i18n';
import { expectCompleteCatalog } from '../../../../../site/i18n/testing';
import { messages } from './i18n';

describe('video-audio-matcher messages', () => {
	it('is complete in every language', () => {
		expectCompleteCatalog(messages);
	});
	it('counts frames with the plural rules', () => {
		expect(translator(messages, 'en').t('strip.label', { count: 1 })).toBe('1 frame sent to Claude');
		expect(translator(messages, 'es').t('strip.label', { count: 6 })).toBe('6 fotogramas enviados a Claude');
		expect(translator(messages, 'de').t('strip.label', { count: 6 })).toBe('6 Einzelbilder an Claude gesendet');
	});
});
