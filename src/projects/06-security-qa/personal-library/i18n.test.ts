import { describe, expect, it } from 'vitest';
import { translator } from '../../../site/i18n';
import { expectCompleteCatalog } from '../../../site/i18n/testing';
import { messages } from './i18n';

describe('personal library messages', () => {
	it('is complete in every language', () => {
		expectCompleteCatalog(messages);
	});
	it('picks plurals', () => {
		expect(translator(messages, 'en').t('shelf.confirm', { count: 3 })).toBe('Delete all 3 books? This can’t be undone.');
		expect(translator(messages, 'es').t('shelf.confirm', { count: 3 })).toBe('¿Borrar los 3 libros? No se puede deshacer.');
		expect(translator(messages, 'de').t('shelf.comments', { count: 1 })).toBe('Kommentar');
	});
});
