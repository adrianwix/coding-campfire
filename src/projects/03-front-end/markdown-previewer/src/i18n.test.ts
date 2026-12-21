import { describe, expect, it } from 'vitest';
import { translator } from '../../../../site/i18n';
import { expectCompleteCatalog } from '../../../../site/i18n/testing';
import { messages } from './i18n';

describe('markdown previewer messages', () => {
	it('is complete in every language', () => {
		expectCompleteCatalog(messages);
	});
	it('fills in placeholders', () => {
		expect(translator(messages, 'es').t('broken.alt', { alt: 'tren' })).toBe('No se pudo cargar la imagen: tren');
		expect(translator(messages, 'de').t('binding.value', { percent: 50 })).toBe('Markdown-Seite 50% breit');
	});
});
