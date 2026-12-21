import { describe, expect, it } from 'vitest';
import { translator } from '../../../site/i18n';
import { expectCompleteCatalog } from '../../../site/i18n/testing';
import { messages } from './src/i18n';

describe('drum machine messages', () => {
	it('is complete in every language', () => expectCompleteCatalog(messages));
	it('names pads', () => {
		expect(translator(messages, 'es').t('pad', { name: 'Bombo', key: 'Q' })).toBe('Bombo, tecla Q');
		expect(translator(messages, 'de').t('piano', { note: 'C4' })).toBe('Klavier C4');
	});
});
