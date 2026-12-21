import { describe, expect, it } from 'vitest';
import { translator } from '../../../../site/i18n';
import { expectCompleteCatalog } from '../../../../site/i18n/testing';
import { messages } from './i18n';

describe('javascript calculator messages', () => {
	it('is complete in every language', () => {
		expectCompleteCatalog(messages);
	});
	it('translates the divide-by-zero message', () => {
		expect(translator(messages, 'en').t('error.divideByZero')).toBe('Can’t divide by zero');
		expect(translator(messages, 'de').t('error.divideByZero')).toBe('Division durch null ist nicht möglich');
	});
});
